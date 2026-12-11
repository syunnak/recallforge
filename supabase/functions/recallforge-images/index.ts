// RecallForge 解説画像の置き場（Supabase Storage）への出入口（v42〜）。
//
// ■ 守り方
//   ・画像は非公開のバケット recallforge-images に置く。公開キー（anon）からは直接読めず、書けない。
//   ・この関数は、同期キーを照合してから動く（recallforge_image_folder がキーを確かめ、画像フォルダ名を返す）。
//   ・読み出しは、10分だけ使える署名付きURLを返す。
//
// ■ 呼び方（POST・JSON）
//   { action: "list",   key }                              → { ids: [...] }          置いてある画像のid一覧
//   { action: "put",    key, id, mimeType, data(base64) }  → { ok: true }            画像を1枚置く（同じidがあれば何もしない）
//   { action: "urls",   key, ids: [...] }                  → { urls: { id: url } }   読み出し用URL（ない画像は含めない）
//   { action: "delete", key, ids: [...] }                  → { deleted: n }          画像を消す
//
// 公開キー（sb_publishable_...）は JWT ではないので、この関数は verify_jwt = false で動かす。
import { createClient } from "npm:@supabase/supabase-js@2";

const BUCKET = "recallforge-images";
const ID_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;
const MIME_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_IDS = 100;
const URL_SECONDS = 600;
const LIST_PAGE = 1000;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400"
};

function getSecretKey(): string {
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
    if (typeof keys?.default === "string" && keys.default) return keys.default;
  } catch {
    // 新しい形式の鍵がなければ、従来の service_role キーを使う。
  }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
}

const admin = createClient(Deno.env.get("SUPABASE_URL") ?? "", getSecretKey(), {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
});

function reply(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

function normalizeIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((id) => String(id)))].filter((id) => ID_PATTERN.test(id)).slice(0, MAX_IDS);
}

function decodeBase64(value: string): Uint8Array | null {
  try {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return bytes;
  } catch {
    return null;
  }
}

async function listIds(folder: string): Promise<string[]> {
  const ids: string[] = [];
  for (let offset = 0; ; offset += LIST_PAGE) {
    const { data, error } = await admin.storage
      .from(BUCKET)
      .list(folder, { limit: LIST_PAGE, offset, sortBy: { column: "name", order: "asc" } });
    if (error) throw error;
    (data ?? []).forEach((item) => {
      if (item?.name && ID_PATTERN.test(item.name)) ids.push(item.name);
    });
    if (!data || data.length < LIST_PAGE) break;
  }
  return ids;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "RF_BAD_REQUEST" }, 405);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return reply({ error: "RF_BAD_REQUEST" }, 400);
  }

  const { data: folder, error: keyError } = await admin.rpc("recallforge_image_folder", {
    p_key: String(body?.key ?? "")
  });
  if (keyError || typeof folder !== "string" || !folder) return reply({ error: "RF_BAD_KEY" }, 403);

  try {
    switch (body?.action) {
      case "list":
        return reply({ ids: await listIds(folder) });

      case "put": {
        const id = String(body.id ?? "");
        const mimeType = String(body.mimeType ?? "").toLowerCase();
        if (!ID_PATTERN.test(id) || !MIME_TYPES.has(mimeType) || typeof body.data !== "string") {
          return reply({ error: "RF_BAD_ASSETS" }, 400);
        }
        const bytes = decodeBase64(body.data);
        if (!bytes || bytes.length === 0 || bytes.length > MAX_BYTES) return reply({ error: "RF_BAD_ASSETS" }, 400);
        const { error } = await admin.storage
          .from(BUCKET)
          .upload(`${folder}/${id}`, bytes, { contentType: mimeType, upsert: false, cacheControl: "31536000" });
        // 同じidの画像はすでにある（中身は同じ）ので、成功として扱う。
        if (error && !/exist|duplicate/i.test(`${error.message} ${(error as { statusCode?: string }).statusCode ?? ""}`)) {
          throw error;
        }
        return reply({ ok: true, existed: Boolean(error) });
      }

      case "urls": {
        const ids = normalizeIds(body.ids);
        if (ids.length === 0) return reply({ urls: {} });
        const { data, error } = await admin.storage
          .from(BUCKET)
          .createSignedUrls(ids.map((id) => `${folder}/${id}`), URL_SECONDS);
        if (error) throw error;
        const urls: Record<string, string> = {};
        (data ?? []).forEach((item) => {
          const id = String(item?.path ?? "").split("/").pop() ?? "";
          if (!item?.error && item?.signedUrl && ID_PATTERN.test(id)) urls[id] = item.signedUrl;
        });
        return reply({ urls });
      }

      case "delete": {
        const ids = normalizeIds(body.ids);
        if (ids.length === 0) return reply({ deleted: 0 });
        const { data, error } = await admin.storage.from(BUCKET).remove(ids.map((id) => `${folder}/${id}`));
        if (error) throw error;
        return reply({ deleted: (data ?? []).length });
      }

      default:
        return reply({ error: "RF_BAD_REQUEST" }, 400);
    }
  } catch (error) {
    console.error("recallforge-images failed", body?.action, error instanceof Error ? error.message : error);
    return reply({ error: "RF_IMAGE_FAILED" }, 500);
  }
});
