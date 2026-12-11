-- RecallForge クラウド同期の設定（v39〜：同期キー方式）
--
-- ■ 使い方（1回だけ）
--   1. Supabase の管理画面 → SQL Editor を開き、このファイルの中身を全部貼り付けて「Run」を押す。
--   2. 結果欄に出る「同期キー」（40文字の英数字）をコピーする。
--   3. 各端末の RecallForge → 設定 → クラウド同期 に貼り付けて「この端末を接続」を押す。
--   同期キーは合言葉です。リポジトリ・SNS・人目に触れるチャットなどには貼らないでください。
--
-- ■ 守り方
--   ・データの表は、公開キー（anon）から直接は読めず、書けません。
--   ・読み書きは下の関数（RPC）経由だけです。関数は同期キーを照合してから動きます。
--   ・同期キーそのものはDBに保存しません（SHA-256 の値だけを保存）。
--   ・「カードIDが1枚でも消える書き込み」と「他の端末と同時の上書き（版番号の食い違い）」は、DB側でも拒否します。
--
-- ■ 何度実行しても大丈夫です（2回目以降は、保存済みのデータとキーはそのまま残ります）。
--
-- ■ キーが漏れた・分からなくなったとき：SQL Editor で次の1行を実行すると新しいキーが出ます。
--     select public.recallforge_rotate_key();
--   データはそのままです。新しいキーを全端末に貼り直してください（古いキーは使えなくなります）。

-- ---------------------------------------------------------------------------
-- 表（同期データ本体と画像）
-- ---------------------------------------------------------------------------

create table if not exists public.recallforge_vault (
  key_hash   text primary key,               -- 同期キーの SHA-256（キーそのものは保存しない）
  state      jsonb not null default '{}'::jsonb,  -- カード・学習履歴・設定（画像の本体は含めない）
  revision   bigint not null default 1,       -- 書き込みごとに 1 ずつ増える版番号
  card_count integer not null default 0,
  device_id  text,
  updated_at timestamptz not null default now()
);

create table if not exists public.recallforge_vault_assets (
  key_hash   text not null references public.recallforge_vault (key_hash) on update cascade,
  asset_id   text not null,
  data_url   text not null,
  mime_type  text,
  byte_size  integer,
  created_at timestamptz not null default now(),
  primary key (key_hash, asset_id)
);

-- 公開キー（anon）やログイン利用者からは、表を直接さわれないようにする。
alter table public.recallforge_vault enable row level security;
alter table public.recallforge_vault_assets enable row level security;
revoke all on table public.recallforge_vault from public, anon, authenticated;
revoke all on table public.recallforge_vault_assets from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 内部用の関数（外からは呼べない）
-- ---------------------------------------------------------------------------

-- 同期キーを正規化（英数字だけ・小文字）して SHA-256 にする。短すぎるキーは受け付けない。
create or replace function public.recallforge_key_hash(p_key text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_key text := lower(regexp_replace(coalesce(p_key, ''), '[^0-9A-Za-z]', '', 'g'));
begin
  if length(v_key) < 32 or length(v_key) > 128 then
    raise exception 'RF_BAD_KEY';
  end if;
  return encode(sha256(convert_to(v_key, 'UTF8')), 'hex');
end;
$$;

-- 古い配列にあって新しい配列にない id の数（カードが消える書き込みの検出用）。
create or replace function public.recallforge_missing_ids(p_old jsonb, p_new jsonb)
returns integer
language sql
immutable
set search_path = ''
as $$
  select count(*)::integer
  from (
    select e ->> 'id'
    from jsonb_array_elements(case when jsonb_typeof(p_old) = 'array' then p_old else '[]'::jsonb end) as e
    where e ->> 'id' is not null
    except
    select e ->> 'id'
    from jsonb_array_elements(case when jsonb_typeof(p_new) = 'array' then p_new else '[]'::jsonb end) as e
  ) as missing;
$$;

-- 新しい同期キーを作る（40文字の英数字）。
create or replace function public.recallforge_new_key()
returns text
language sql
volatile
set search_path = ''
as $$
  select substr(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 1, 40);
$$;

-- ---------------------------------------------------------------------------
-- アプリから呼ぶ関数（同期キーが必要）
-- ---------------------------------------------------------------------------

-- 版番号だけを返す（30秒ごとの確認用。とても小さい通信）。
create or replace function public.recallforge_head(p_key text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_row record;
begin
  select revision, card_count, updated_at
    into v_row
    from public.recallforge_vault
   where key_hash = public.recallforge_key_hash(p_key);
  if not found then
    raise exception 'RF_BAD_KEY';
  end if;
  return jsonb_build_object('revision', v_row.revision, 'cardCount', v_row.card_count, 'updatedAt', v_row.updated_at);
end;
$$;

-- 同期データ本体を返す。
create or replace function public.recallforge_pull(p_key text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_row record;
begin
  select revision, state
    into v_row
    from public.recallforge_vault
   where key_hash = public.recallforge_key_hash(p_key);
  if not found then
    raise exception 'RF_BAD_KEY';
  end if;
  return jsonb_build_object('revision', v_row.revision, 'state', v_row.state);
end;
$$;

-- 同期データ本体を書き込む。
--   p_base_revision: 読んだときの版番号。いまの版番号と違えば（他の端末が先に書いた）拒否する。
--   カード・学習履歴の id が1件でも消える書き込みは拒否する（削除は status: "deleted" で行う）。
create or replace function public.recallforge_push(
  p_key text,
  p_state jsonb,
  p_base_revision bigint,
  p_device_id text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_hash text := public.recallforge_key_hash(p_key);
  v_row public.recallforge_vault%rowtype;
  v_count integer;
begin
  if p_state is null or jsonb_typeof(p_state) <> 'object' or jsonb_typeof(p_state -> 'cards') is distinct from 'array' then
    raise exception 'RF_BAD_STATE';
  end if;

  select * into v_row from public.recallforge_vault where key_hash = v_hash for update;
  if not found then
    raise exception 'RF_BAD_KEY';
  end if;

  if p_base_revision is distinct from v_row.revision then
    raise exception 'RF_CONFLICT';
  end if;

  if public.recallforge_missing_ids(v_row.state -> 'cards', p_state -> 'cards') > 0 then
    raise exception 'RF_CARD_LOSS';
  end if;

  if public.recallforge_missing_ids(v_row.state -> 'reviews', p_state -> 'reviews') > 0 then
    raise exception 'RF_REVIEW_LOSS';
  end if;

  v_count := jsonb_array_length(p_state -> 'cards');

  update public.recallforge_vault
     set state = p_state - 'assets',
         revision = v_row.revision + 1,
         card_count = v_count,
         device_id = left(coalesce(p_device_id, ''), 100),
         updated_at = now()
   where key_hash = v_hash;

  return jsonb_build_object('revision', v_row.revision + 1, 'cardCount', v_count);
end;
$$;

-- クラウドにある画像の id 一覧。
create or replace function public.recallforge_asset_ids(p_key text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_hash text := public.recallforge_key_hash(p_key);
begin
  if not exists (select 1 from public.recallforge_vault where key_hash = v_hash) then
    raise exception 'RF_BAD_KEY';
  end if;
  return coalesce(
    (select jsonb_agg(asset_id order by asset_id) from public.recallforge_vault_assets where key_hash = v_hash),
    '[]'::jsonb
  );
end;
$$;

-- 画像を追加する（同じ id がすでにあれば何もしない。画像は消さない・上書きしない）。
create or replace function public.recallforge_put_assets(p_key text, p_assets jsonb)
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_hash text := public.recallforge_key_hash(p_key);
  v_inserted integer;
begin
  if not exists (select 1 from public.recallforge_vault where key_hash = v_hash) then
    raise exception 'RF_BAD_KEY';
  end if;
  if jsonb_typeof(p_assets) is distinct from 'array' or jsonb_array_length(p_assets) > 50 then
    raise exception 'RF_BAD_ASSETS';
  end if;

  insert into public.recallforge_vault_assets (key_hash, asset_id, data_url, mime_type, byte_size, created_at)
  select v_hash,
         a ->> 'id',
         a ->> 'dataUrl',
         nullif(left(a ->> 'mimeType', 50), ''),
         case when a ->> 'byteSize' ~ '^[0-9]{1,9}$' then (a ->> 'byteSize')::integer end,
         case when a ->> 'createdAt' ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$'
              then (a ->> 'createdAt')::timestamptz else now() end
    from jsonb_array_elements(p_assets) as a
   where a ->> 'id' ~ '^[A-Za-z0-9_-]{1,100}$'
     and a ->> 'dataUrl' ~ '^data:image/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$'
     and length(a ->> 'dataUrl') <= 8000000
  on conflict (key_hash, asset_id) do nothing;

  get diagnostics v_inserted = row_count;
  return v_inserted;
end;
$$;

-- 指定した id の画像を返す（1回につき50件まで）。
create or replace function public.recallforge_get_assets(p_key text, p_ids jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_hash text := public.recallforge_key_hash(p_key);
begin
  if not exists (select 1 from public.recallforge_vault where key_hash = v_hash) then
    raise exception 'RF_BAD_KEY';
  end if;
  if jsonb_typeof(p_ids) is distinct from 'array' or jsonb_array_length(p_ids) > 50 then
    raise exception 'RF_BAD_ASSETS';
  end if;
  return coalesce(
    (select jsonb_agg(jsonb_build_object(
              'id', asset_id,
              'dataUrl', data_url,
              'mimeType', mime_type,
              'byteSize', byte_size,
              'createdAt', created_at))
       from public.recallforge_vault_assets
      where key_hash = v_hash
        and asset_id in (select jsonb_array_elements_text(p_ids))),
    '[]'::jsonb
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- 管理用の関数（SQL Editor からだけ実行する。アプリからは呼べない）
-- ---------------------------------------------------------------------------

-- 同期データを1件作り、同期キーを発行する。旧方式（recallforge_space）のデータがあれば移す。
-- すでに作成済みなら、何も変えずに案内文を返す。
create or replace function public.recallforge_issue_key(p_old_space_id text default null)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_key text;
  v_hash text;
  v_state jsonb;
begin
  if exists (select 1 from public.recallforge_vault) then
    return 'すでに発行済みです（データとキーはそのまま）。キーが分からないときは select public.recallforge_rotate_key(); を実行してください。';
  end if;

  -- 旧方式の共有行を読む（表がなければ空から始める）。
  if to_regclass('public.recallforge_space') is not null then
    execute 'select state from public.recallforge_space where space_id = $1' into v_state using p_old_space_id;
    if v_state is null then
      execute 'select state from public.recallforge_space where (select count(*) from public.recallforge_space) = 1' into v_state;
    end if;
  end if;
  if v_state is null or jsonb_typeof(v_state) <> 'object' then
    v_state := '{}'::jsonb;
  end if;

  v_key := public.recallforge_new_key();
  v_hash := public.recallforge_key_hash(v_key);

  insert into public.recallforge_vault (key_hash, state, revision, card_count)
  values (
    v_hash,
    v_state - 'assets',
    1,
    case when jsonb_typeof(v_state -> 'cards') = 'array' then jsonb_array_length(v_state -> 'cards') else 0 end
  );

  -- 旧データの中にあった画像を、画像用の表へ移す。
  if jsonb_typeof(v_state -> 'assets') = 'object' then
    insert into public.recallforge_vault_assets (key_hash, asset_id, data_url, mime_type, byte_size)
    select v_hash,
           coalesce(nullif(a.value ->> 'id', ''), a.key),
           a.value ->> 'dataUrl',
           nullif(left(a.value ->> 'mimeType', 50), ''),
           case when a.value ->> 'byteSize' ~ '^[0-9]{1,9}$' then (a.value ->> 'byteSize')::integer end
      from jsonb_each(v_state -> 'assets') as a
     where jsonb_typeof(a.value) = 'object'
       and coalesce(nullif(a.value ->> 'id', ''), a.key) ~ '^[A-Za-z0-9_-]{1,100}$'
       and a.value ->> 'dataUrl' ~ '^data:image/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$'
    on conflict (key_hash, asset_id) do nothing;
  end if;

  return v_key;
end;
$$;

-- 同期キーを作り直す（データはそのまま）。
create or replace function public.recallforge_rotate_key()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_count integer;
  v_key text;
begin
  select count(*) into v_count from public.recallforge_vault;
  if v_count <> 1 then
    raise exception '同期データが1件ではありません（%件）。', v_count;
  end if;
  v_key := public.recallforge_new_key();
  update public.recallforge_vault set key_hash = public.recallforge_key_hash(v_key), updated_at = now();
  return v_key;
end;
$$;

-- ---------------------------------------------------------------------------
-- 関数を呼べる人の設定
-- ---------------------------------------------------------------------------

revoke all on function public.recallforge_key_hash(text) from public, anon, authenticated;
revoke all on function public.recallforge_missing_ids(jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.recallforge_new_key() from public, anon, authenticated;
revoke all on function public.recallforge_issue_key(text) from public, anon, authenticated;
revoke all on function public.recallforge_rotate_key() from public, anon, authenticated;

revoke all on function public.recallforge_head(text) from public;
revoke all on function public.recallforge_pull(text) from public;
revoke all on function public.recallforge_push(text, jsonb, bigint, text) from public;
revoke all on function public.recallforge_asset_ids(text) from public;
revoke all on function public.recallforge_put_assets(text, jsonb) from public;
revoke all on function public.recallforge_get_assets(text, jsonb) from public;

grant execute on function public.recallforge_head(text) to anon, authenticated;
grant execute on function public.recallforge_pull(text) to anon, authenticated;
grant execute on function public.recallforge_push(text, jsonb, bigint, text) to anon, authenticated;
grant execute on function public.recallforge_asset_ids(text) to anon, authenticated;
grant execute on function public.recallforge_put_assets(text, jsonb) to anon, authenticated;
grant execute on function public.recallforge_get_assets(text, jsonb) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- v42〜：解説画像の置き場（Supabase Storage）
--   画像の本体は非公開バケット recallforge-images に「画像フォルダ名/画像id」で置く。
--   データベースの容量（無料枠500MB）とは別枠（無料枠1GB）で、base64にしないぶん小さい。
--   アプリは Edge Function「recallforge-images」を通してだけ画像を出し入れする（同期キーを照合する）。
--   画像フォルダ名は同期キーとは別の固定値なので、キーを作り直しても画像はそのまま使える。
--   v41までの画像用の表（recallforge_vault_assets）は残してあり、v42は足りない画像をそこからも読む。
-- ---------------------------------------------------------------------------

alter table public.recallforge_vault add column if not exists image_folder text;
update public.recallforge_vault
   set image_folder = replace(gen_random_uuid()::text, '-', '')
 where image_folder is null;
alter table public.recallforge_vault alter column image_folder set default replace(gen_random_uuid()::text, '-', '');
alter table public.recallforge_vault alter column image_folder set not null;
create unique index if not exists recallforge_vault_image_folder_key on public.recallforge_vault (image_folder);

-- 同期キーを確かめ、画像フォルダ名を返す（Edge Function 専用。アプリからは直接呼べない）。
create or replace function public.recallforge_image_folder(p_key text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_folder text;
begin
  select image_folder
    into v_folder
    from public.recallforge_vault
   where key_hash = public.recallforge_key_hash(p_key);
  if not found or v_folder is null then
    raise exception 'RF_BAD_KEY';
  end if;
  return v_folder;
end;
$$;

revoke all on function public.recallforge_image_folder(text) from public, anon, authenticated;
grant execute on function public.recallforge_image_folder(text) to service_role;

-- 非公開バケット。1枚5MBまで、画像の形式だけ。公開キー向けの読み書きの許可（ポリシー）は作らない。
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recallforge-images', 'recallforge-images', false, 5242880,
        array['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------------
-- 旧方式（誰でも読み書きできた共有行）を閉じる。データは消さずに残す。
-- ---------------------------------------------------------------------------

do $$
begin
  if to_regclass('public.recallforge_space') is not null then
    execute 'drop policy if exists "recallforge_space_read" on public.recallforge_space';
    execute 'drop policy if exists "recallforge_space_insert" on public.recallforge_space';
    execute 'drop policy if exists "recallforge_space_update" on public.recallforge_space';
    execute 'alter table public.recallforge_space enable row level security';
    execute 'revoke all on table public.recallforge_space from public, anon, authenticated';
  end if;
end;
$$;

-- アプリ側（Supabase の API）に新しい関数を知らせる。
notify pgrst, 'reload schema';

-- ---------------------------------------------------------------------------
-- 同期キーの発行（結果欄に表示されます）
--   括弧内は、以前 cloud-config.js に書いてあった spaceId（旧データの場所）です。
-- ---------------------------------------------------------------------------

select public.recallforge_issue_key('dcabceb5-2f7e-4770-b9c0-78310372f5ba') as "同期キー";
