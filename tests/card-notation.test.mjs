// 裏面の記法（折りたたみ・意味付き強調・関連カード。v47で公開）の動作テスト。
// 使い方: node tests/card-notation.test.mjs [前の版のフォルダ]
//   ・Playwright（Chromium）が必要。PLAYWRIGHT_MODULE で読み込み先を変えられる。
//   ・前の版のフォルダ（例：git archive backup/v46-before-v47 を展開したもの）を渡すと、
//     前の版で新しいデータを開く互換テストと、前の版→今の版 の更新（PWA）テストも行う。
//   ・クラウド同期は Supabase のまね（このファイルの fakeRpc）を相手にする。本番には接続しない。
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const previousRoot = process.argv[2] ? path.resolve(process.argv[2]) : "";
const versionOf = (root) => (fs.readFileSync(path.join(root, "index.html"), "utf8").match(/main\.js\?v=(\d+)/) || [])[1];
const currentVersion = versionOf(repoRoot);
const shotDir = process.env.SCREENSHOT_DIR || "";

// ---------- テスト用データ ----------
const ID = {
  A: "11111111-1111-4111-8111-111111111111",
  B: "22222222-2222-4222-8222-222222222222",
  C1: "33333333-3333-4333-8333-333333333331",
  C2: "33333333-3333-4333-8333-333333333332",
  D: "44444444-4444-4444-8444-444444444444",
  E: "55555555-5555-4555-8555-555555555555",
  X: "66666666-6666-4666-8666-666666666666",
  P: "77777777-7777-4777-8777-777777777777",
  N: "88888888-8888-4888-8888-888888888888"
};
const PNG_RED = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==";

const BACK_A = `## 結論・全体像
**直接回答。** 排尿反射の中枢は:key[橋（橋排尿中枢）]で、仙髄が反射弓を担う。

![外の画像](recallforge-image:img-outside)

:::toggle 正常生理
通常の説明。

| 神経 | 受容体 | 作用 |
|---|---|---|
| 骨盤神経（副交感） | :key[M3] | 排尿筋を収縮させて排尿を起こす |
| 下腹神経（交感） | β3・α1 | 排尿筋を弛緩させ内尿道括約筋を締める |

![中の画像](recallforge-image:img-inside)

[根拠](https://example.com/evidence)
:::toggle 分子機序
**重要点**を説明する。
:::endtoggle
:::endtoggle

:::toggle 臨床上の注意
:warn[抗コリン薬は閉塞隅角緑内障で禁忌] :note[高齢者では認知機能に注意]
:::endtoggle

## 詳細な医学ノート
[詳細ノート](https://www.notion.so/example)

## 関連する問題
- [[card:排尿・蓄尿に関与する神経と受容体は？]]
- [[card:同名カード]]
- [[card:まだない問題]]`;

const BACK_D = `## 関連する問題
- [[card-id:${ID.B}|蓄尿の神経（ID）]]
- [[card-id:${ID.E}|削除済みのカード]]
- [[card-id:99999999-9999-4999-8999-999999999999|同期前のカード]]
- [[card:排尿 ・蓄尿に関与する神経と受容体は?]]
- [[card-id:bad id|壊れた記法]]`;

const BACK_X = `:::toggle <img src=x onerror="window.__xss=1"> 見出し
<script>window.__xss=2</script>
[x](javascript:window.__xss=3)
:key[<img src=x onerror=window.__xss=4>]
[[card:"><img src=x onerror=window.__xss=5>]]
[[card-id:"><svg onload=window.__xss=6>|x]]
:::endtoggle
:::endtoggle
:::toggle 閉じていない
中身
\`\`\`
:::toggle コード内
\`\`\`
:warn[閉じていない`;

const BACK_P = `### 既存の書き方
| 項目 | 内容 |
|---|---|
| 表 | **太字** |

![図](https://example.com/figure.png)

[出典][1]

[1]: https://example.com/source "出典"`;

function card(id, front, back, extra = {}) {
  return {
    id,
    type: "basic",
    deck: "医療",
    front,
    back,
    tags: ["医療"],
    source: "manual",
    sourceLine: "",
    status: "active",
    ease: 2.5,
    intervalMinutes: 1440,
    dueAt: "2030-01-01T00:00:00.000Z",
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    ...extra
  };
}

function fixtureState() {
  return {
    cards: [
      card(ID.A, "排尿反射の中枢は？", BACK_A, { dueAt: "2026-01-01T00:00:00.000Z" }),
      card(ID.B, "排尿・蓄尿に関与する神経と受容体は？", "骨盤神経・下腹神経・陰部神経。"),
      card(ID.C1, "同名カード", "1枚目"),
      card(ID.C2, "同名カード", "2枚目"),
      card(ID.D, "IDリンクのカード", BACK_D),
      card(ID.E, "削除済みのカード", "消した", { status: "deleted" }),
      card(ID.X, "安全確認のカード", BACK_X),
      card(ID.P, "従来の書き方のカード", BACK_P),
      card(ID.N, "深い入れ子のカード", Array.from({ length: 8 }, (_, i) => `:::toggle 階層${i + 1}`).join("\n") + "\n最深部\n" + Array.from({ length: 8 }, () => ":::endtoggle").join("\n"))
    ],
    reviews: [],
    editHistory: [],
    deletedGenerated: [],
    assets: {
      "img-outside": { id: "img-outside", createdAt: "2026-12-01T00:00:00.000Z", mimeType: "image/png", byteSize: 70 },
      "img-inside": { id: "img-inside", createdAt: "2026-12-01T00:00:00.000Z", mimeType: "image/png", byteSize: 70 }
    },
    settings: { decks: ["医療"], presetsVersion: 2, shuffle: false }
  };
}

// ---------- 小さな道具 ----------
const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail && !ok ? `  — ${detail}` : ""}`);
}

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".json": "application/json" };
function startServer(rootRef) {
  const server = http.createServer((req, res) => {
    let pathname = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (pathname.endsWith("/")) pathname += "index.html";
    const file = path.join(rootRef.root, pathname);
    if (!file.startsWith(rootRef.root)) {
      res.writeHead(403);
      res.end();
      return;
    }
    fs.readFile(file, (error, buffer) => {
      if (error) {
        res.writeHead(404);
        res.end();
        return;
      }
      res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
      res.end(buffer);
    });
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

const FAKE_SUPABASE = `window.supabase = { createClient() { return { rpc: async (name, params) => {
  try { return { data: await window.__fakeRpc(name, params), error: null }; }
  catch (error) { return { data: null, error: { message: String((error && error.message) || error) } }; }
} }; } };`;

function createRemote(initialState) {
  const remote = { state: JSON.parse(JSON.stringify(initialState)), revision: 1, pushes: [] };
  remote.rpc = (name, params) => {
    if (name === "recallforge_head") return { revision: remote.revision, cardCount: remote.state.cards.length };
    if (name === "recallforge_pull") return { state: remote.state, revision: remote.revision };
    if (name === "recallforge_push") {
      if (Number(params.p_base_revision) !== remote.revision) throw new Error("RF_CONFLICT");
      remote.state = params.p_state;
      remote.revision += 1;
      remote.pushes.push(params.p_state);
      return { revision: remote.revision };
    }
    if (name === "recallforge_get_assets") return [];
    throw new Error(`unknown rpc ${name}`);
  };
  return remote;
}

async function newApp(browser, baseUrl, { state = fixtureState(), viewport = { width: 390, height: 844 }, colorScheme = "light", remote = null, hash = "", isMobile = true } = {}) {
  const context = await browser.newContext({ viewport, colorScheme, serviceWorkers: "block", isMobile, hasTouch: isMobile, deviceScaleFactor: 2, acceptDownloads: true, timezoneId: "Asia/Tokyo", locale: "ja-JP" });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: baseUrl });
  await context.addInitScript(({ seed, withKey }) => {
    if (!sessionStorage.getItem("seeded")) {
      localStorage.clear();
      localStorage.setItem("recallforge-state-v1", seed);
      localStorage.setItem("recallforge-backup-last-auto-v1", String(Date.now()));
      if (withKey) localStorage.setItem("recallforge-sync-key-v1", "testsynckey0123456789abcdefghijklmnopqrstuv");
      sessionStorage.setItem("seeded", "1");
    }
  }, { seed: JSON.stringify(state), withKey: Boolean(remote) });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("dialog", (dialog) => dialog.accept());
  if (remote) {
    await page.exposeFunction("__fakeRpc", (name, params) => remote.rpc(name, params));
    await page.route("**/vendor/supabase.min.js", (route) => route.fulfill({ contentType: "text/javascript", body: FAKE_SUPABASE }));
    await page.route("**/functions/v1/recallforge-images", async (route) => {
      const body = JSON.parse(route.request().postData() || "{}");
      const json = body.action === "list" ? { ids: [] } : body.action === "urls" ? { urls: {} } : { ok: true };
      await route.fulfill({ json });
    });
  } else {
    await page.route("**/vendor/supabase.min.js", (route) => route.fulfill({ contentType: "text/javascript", body: "" }));
  }
  await page.goto(`${baseUrl}/index.html${hash}`);
  await page.waitForFunction(() => document.querySelector("#totalCount")?.textContent !== "0");
  // 「中の画像」「外の画像」は端末の保存箱（IndexedDB）にだけ置く（v42以降の通常の状態）
  await page.evaluate(async (png) => {
    await saveAssetToIndexedDb({ id: "img-outside", dataUrl: png });
    await saveAssetToIndexedDb({ id: "img-inside", dataUrl: png });
  }, PNG_RED);
  return { context, page, errors };
}

async function closeMessage(page) {
  const dialog = page.locator("#messageDialog");
  if (await dialog.evaluate((el) => el.open)) await dialog.locator("button").click();
}
async function messageText(page) {
  return page.evaluate(() => (document.querySelector("#messageDialog").open ? `${document.querySelector("#dialogTitle").textContent}｜${document.querySelector("#dialogMessage").textContent}` : ""));
}
async function showCard(page, id, answer = false) {
  await page.evaluate(({ id, answer }) => {
    studyLinkHistory = [];
    currentStudyCardId = id;
    answerVisible = answer;
    setRoute("study");
    renderStudy();
  }, { id, answer });
}
const openStates = (page, root = "#studyCard .answer-text") =>
  page.$$eval(`${root} details.rich-toggle`, (list) => list.map((d) => `${d.querySelector(":scope > summary").textContent.trim()}=${d.open ? "開" : "閉"}`).join(" / "));
async function summary(page, title, root = "#studyCard") {
  return page.locator(`${root} details.rich-toggle > summary`, { hasText: title }).first();
}
async function cardSnapshot(page, id) {
  return page.evaluate((id) => {
    const c = state.cards.find((x) => x.id === id);
    return { dueAt: c.dueAt, updatedAt: c.updatedAt, front: c.front, back: c.back, reviews: state.reviews.filter((r) => r.cardId === id).length, totalReviews: state.reviews.length };
  }, id);
}
async function shot(page, name) {
  if (!shotDir) return;
  fs.mkdirSync(shotDir, { recursive: true });
  await page.screenshot({ path: path.join(shotDir, `${name}.png`), fullPage: true });
}

// ---------- 本体 ----------
const rootRef = { root: repoRoot };
const server = await startServer(rootRef);
const baseUrl = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();

try {
  // === 1. 記法の解釈（描画関数） ===
  {
    const { context, page, errors } = await newApp(browser, baseUrl);
    const parsed = await page.evaluate((backs) => {
      const tpl = document.createElement("template");
      const count = (html, selector) => {
        tpl.innerHTML = html;
        return tpl.content.querySelectorAll(selector).length;
      };
      const text = (html) => {
        tpl.innerHTML = html;
        return tpl.content.textContent;
      };
      const a = renderRichText(backs.A);
      const n = renderRichText(backs.N);
      tpl.innerHTML = a;
      const firstToggle = tpl.content.querySelector("details.rich-toggle");
      return {
        aDetails: count(a, "details.rich-toggle"),
        aNested: count(a, "details.rich-toggle details.rich-toggle"),
        aAllClosed: count(a, "details[open]") === 0,
        tableInToggle: !!firstToggle.querySelector(".answer-table-wrap table"),
        imageInToggle: !!firstToggle.querySelector('img[data-image-id="img-inside"]'),
        imageOutside: !tpl.content.querySelector('img[data-image-id="img-outside"]').closest("details"),
        linkInToggle: firstToggle.querySelector('a.reference-link[href="https://example.com/evidence"]') !== null,
        keyInTable: !!firstToggle.querySelector("td strong.rich-mark--key"),
        warn: count(a, "strong.rich-mark--warn"),
        note: count(a, "span.rich-mark--note"),
        warnHasLabel: a.includes('<span class="rich-sr-only">注意：</span>'),
        notionLink: tpl.content.querySelector('a[href="https://www.notion.so/example"][target="_blank"][rel="noopener noreferrer"]') !== null,
        cardLinks: [...tpl.content.querySelectorAll(".card-link")].map((b) => `${b.className.replace("card-link card-link--", "")}:${b.textContent}`),
        deepToggles: count(n, "details.rich-toggle"),
        deepLiteral: text(n).includes(":::toggle 階層7") && text(n).includes(":::endtoggle"),
        emptyTitle: renderRichText(":::toggle\n中身\n:::endtoggle").includes('<span class="rich-toggle-title">詳細</span>'),
        unclosed: renderRichText(":::toggle 見出し\n本文").includes(":::toggle 見出し") && !renderRichText(":::toggle 見出し\n本文").includes("<details"),
        strayClose: renderRichText("本文\n:::endtoggle").includes(":::endtoggle"),
        fence: (() => {
          const h = renderRichText("```\n:::toggle コード内\n:::endtoggle\n```");
          return !h.includes("<details") && h.includes(":::toggle コード内");
        })(),
        markUnclosed: renderRichText(":key[閉じていない").includes(":key[閉じていない"),
        markNestedLink: renderRichText(":note[詳しくは[ノート](https://example.com/n)を参照]").includes('<a class="reference-link" href="https://example.com/n"'),
        markInHeading: renderRichText("## :key[見出しの強調]").includes('<h2 class="rich-h rich-h2"><strong class="rich-mark rich-mark--key">'),
        titleNoLink: (() => {
          const h = renderRichText(":::toggle [リンク](https://example.com) と [[card:同名カード]]\n本文\n:::endtoggle");
          tpl.innerHTML = h;
          return !tpl.content.querySelector("summary a, summary button") && tpl.content.querySelector("summary").textContent.includes("リンク と 同名カード");
        })(),
        markInsideToggleTitle: renderRichText(":::toggle :warn[禁忌]の一覧\n本文\n:::endtoggle").includes('<summary class="rich-toggle-summary"><span class="rich-toggle-title"><strong class="rich-mark rich-mark--warn">'),
        crlf: count(renderRichText(":::toggle 改行CRLF\r\n本文\r\n:::endtoggle\r\n"), "details") === 1,
        indented: count(renderRichText("  :::toggle 字下げ\n  本文\n  :::endtoggle"), "details") === 1,
        tableCardId: (() => {
          const rows = (link) => `| 関連 | 大事さ |\n|---|---|\n| ${link} | 重要 |`;
          return [rows(`[[card-id:${backs.idB}|蓄尿の神経]]`), rows(`[[card-id:${backs.idB}\\|蓄尿の神経]]`)].map((t) => {
            tpl.innerHTML = renderRichText(t);
            const cells = [...tpl.content.querySelectorAll("tbody td")];
            return `${cells.length}:${cells[0]?.querySelector(".card-link--resolved")?.textContent || "-"}:${cells[1]?.textContent}`;
          });
        })(),
        preview: getBackPreview(backs.A).slice(0, 80),
        tags: generateAutoTags("排尿反射の中枢は？", backs.A),
        hasPreview: [hasBackPreviewContent(":::toggle a\nb\n:::endtoggle"), hasBackPreviewContent(":warn[x]"), hasBackPreviewContent("[[card:x]]"), hasBackPreviewContent("ふつうの文")]
      };
    }, { A: BACK_A, N: fixtureState().cards.find((c) => c.id === ID.N).back, idB: ID.B });
    check("1-1 折りたたみ3つ（うち入れ子1つ）を作り、最初はすべて閉じている", parsed.aDetails === 3 && parsed.aNested === 1 && parsed.aAllClosed, JSON.stringify(parsed));
    check("1-2 折りたたみの中に表・画像・出典リンク・表の中の強調が入る（画像が外へ出ない）", parsed.tableInToggle && parsed.imageInToggle && parsed.imageOutside && parsed.linkInToggle && parsed.keyInTable);
    check("1-3 :warn / :note は記号と読み上げ用の言葉つきで表示", parsed.warn === 1 && parsed.note === 1 && parsed.warnHasLabel);
    check("1-4 Notionなどの https リンクは新しいタブで開く通常リンク", parsed.notionLink);
    check("1-5 関連カード：1件一致・同名複数・未作成を見分ける", JSON.stringify(parsed.cardLinks) === JSON.stringify(["resolved:↪︎排尿・蓄尿に関与する神経と受容体は？", "ambiguous:↪︎同名カード（候補2件）", "missing:↪︎まだない問題（未作成）"]), JSON.stringify(parsed.cardLinks));
    check("1-6 入れ子は6段まで。7段目以降は記法を文字のまま表示", parsed.deepToggles === 6 && parsed.deepLiteral, `${parsed.deepToggles}`);
    check("1-7 見出しのない :::toggle は「詳細」", parsed.emptyTitle);
    check("1-8 閉じていない :::toggle・対応のない :::endtoggle は文字のまま", parsed.unclosed && parsed.strayClose);
    check("1-9 コードブロックの中の記法は折りたたみにしない", parsed.fence);
    check("1-10 閉じていない :key[ は文字のまま／強調の中のリンク・見出しの中の強調", parsed.markUnclosed && parsed.markNestedLink && parsed.markInHeading);
    check("1-11 折りたたみの見出しではリンクを作らず文字だけ。強調は使える", parsed.titleNoLink && parsed.markInsideToggleTitle);
    check("1-12 Windows改行（CRLF）・字下げした記法も読める", parsed.crlf && parsed.indented);
    check("1-12b 表の中の [[card-id:ID|表示名]] は「|」で区切られず、マスがずれない（\\| と書いた形も同じ）", JSON.stringify(parsed.tableCardId) === JSON.stringify(["2:↪︎蓄尿の神経:重要", "2:↪︎蓄尿の神経:重要"]), JSON.stringify(parsed.tableCardId));
    check("1-13 一覧の要約に記法が残らない", !/:::|\[\[|:key\[|:warn\[/.test(parsed.preview), parsed.preview);
    check("1-14 自動タグに関連カードの問題文や記法の言葉が混ざらない", !parsed.tags.some((t) => /toggle|蓄尿|受容体|同名|まだない/.test(t)), parsed.tags.join(","));
    check("1-15 新しい記法だけの解説でも編集プレビューを出す", JSON.stringify(parsed.hasPreview) === "[true,true,true,false]");
    check("1-16 コンソールエラーなし（描画）", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  // === 2. 学習画面の折りたたみ（iPhone幅） ===
  {
    const { context, page, errors } = await newApp(browser, baseUrl);
    check("2-1 最初に期限切れのカードAが出る", (await page.textContent("#studyCard .prompt-text")) === "排尿反射の中枢は？");
    await page.click("#showAnswerButton");
    await page.waitForFunction(() => document.querySelector('img[data-image-id="img-outside"]')?.src?.startsWith("data:"));
    const insideBefore = await page.$eval('img[data-image-id="img-inside"]', (img) => img.hasAttribute("src"));
    check("2-2 答えを開くと外の画像は読み込み、閉じた折りたたみの中の画像はまだ読まない", !insideBefore);
    const initialStates = await openStates(page);
    check("2-3 折りたたみは閉じた状態で始まる（中身は見えない）", initialStates === "正常生理=閉 / 分子機序=閉 / 臨床上の注意=閉" && !(await page.isVisible("#studyCard .answer-table")), initialStates);
    await shot(page, "iphone-1-answer-closed");
    await (await summary(page, "正常生理")).click();
    await page.waitForFunction(() => document.querySelector('img[data-image-id="img-inside"]')?.src?.startsWith("data:"));
    check("2-4 見出しを押すとその折りたたみだけ開き、中の画像を読み込む", (await page.isVisible("#studyCard .answer-table")) && !(await page.isVisible("text=重要点を説明する")));
    const layout = await page.evaluate(() => {
      const wrap = document.querySelector("#studyCard .answer-table-wrap");
      const sum = document.querySelector("#studyCard details.rich-toggle > summary").getBoundingClientRect();
      const link = document.querySelector("#studyCard .card-link").getBoundingClientRect();
      const tool = document.querySelector("#studyCard .toggle-tool").getBoundingClientRect();
      return {
        tableScrolls: wrap.scrollWidth > wrap.clientWidth,
        pageOverflow: Math.max(document.documentElement.scrollWidth, window.innerWidth) - 390,
        summaryH: sum.height,
        linkH: link.height,
        toolH: tool.height,
        lineHeight: getComputedStyle(document.querySelector("#studyCard .rich-toggle-body .rich-p")).lineHeight
      };
    });
    check("2-5 iPhone幅：表は折りたたみの中で横スクロール、画面全体ははみ出さない", layout.tableScrolls && layout.pageOverflow <= 0, JSON.stringify(layout));
    check("2-6 タップ領域：見出し44px以上、関連カード・全開閉ボタン40px以上", layout.summaryH >= 44 && layout.linkH >= 40 && layout.toolH >= 40, JSON.stringify(layout));
    await shot(page, "iphone-2-toggle-open");
    await page.evaluate(() => renderAll());
    check("2-7 再描画しても開いた折りたたみと答えの表示を保つ", (await page.isVisible("#studyCard .answer-table")) && (await page.isVisible("#studyCard .answer-box.is-visible")));
    const raced = await page.evaluate(() => {
      const target = [...document.querySelectorAll("#studyCard details.rich-toggle > summary")].find((s) => s.textContent.includes("臨床上の注意"));
      target.click(); // 押した直後（toggle イベントが届く前）に同期の描き直しが来た場合
      renderAll();
      const again = [...document.querySelectorAll("#studyCard details.rich-toggle")].find((d) => d.dataset.toggleKey.includes("臨床上の注意"));
      return again.open;
    });
    check("2-7b 押した直後に同期で描き直されても、押した結果を失わない", raced);
    await (await summary(page, "臨床上の注意")).click();
    await page.reload();
    await page.waitForSelector("#studyCard .answer-box.is-visible");
    check("2-8 ページが読み込み直されても（iOSの再読み込み）開閉状態を戻す", await page.isVisible("#studyCard .answer-table"));
    await page.click("#studyCard [data-toggle-all=open]");
    await page.waitForFunction(() => [...document.querySelectorAll("#studyCard details.rich-toggle")].every((d) => d.open));
    check("2-9 「すべて開く」で入れ子も含めて開く", (await page.$$eval("#studyCard details[open]", (l) => l.length)) === 3);
    await shot(page, "iphone-3-all-open");
    await page.click("#studyCard [data-toggle-all=close]");
    check("2-10 「すべて閉じる」で全部閉じる", (await page.$$eval("#studyCard details[open]", (l) => l.length)) === 0);
    await (await summary(page, "臨床上の注意")).click();
    const before = await cardSnapshot(page, ID.A);
    const beforeB = await cardSnapshot(page, ID.B);
    await page.click('#studyCard .card-link--resolved');
    check("2-11 関連カード（問題文が1件一致）を押すとそのカードを開く。答えは閉じた状態", (await page.textContent("#studyCard .prompt-text")) === "排尿・蓄尿に関与する神経と受容体は？" && !(await page.isVisible("#studyCard .answer-box.is-visible")));
    check("2-12 関連カード表示中は「戻る」が出る", (await page.textContent("#studyCard .link-back-button")).includes("排尿反射の中枢は？"));
    await shot(page, "iphone-4-linked-card");
    const afterA = await cardSnapshot(page, ID.A);
    const afterB = await cardSnapshot(page, ID.B);
    check("2-13 移動しただけでは復習記録・次回日時・更新日時が変わらない", JSON.stringify(before) === JSON.stringify(afterA) && JSON.stringify(beforeB) === JSON.stringify(afterB));
    await page.click("#studyCard [data-link-back]");
    check("2-14 戻ると元のカードの答え表示と折りたたみの状態がそのまま", (await page.textContent("#studyCard .prompt-text")) === "排尿反射の中枢は？" && (await page.isVisible("#studyCard .answer-box.is-visible")) && (await openStates(page)).includes("臨床上の注意=開") && !(await page.isVisible("#studyCard .answer-table")));
    await page.click('#studyCard .card-link--ambiguous');
    await page.waitForSelector("#cardLinkDialog[open]");
    const candidates = await page.$$eval("#cardLinkCandidates li", (l) => l.map((x) => x.textContent));
    check("2-15 同名が複数なら候補一覧を出し、自動では決めない", candidates.length === 2 && (await page.textContent("#studyCard .prompt-text")) === "排尿反射の中枢は？", candidates.join(" / "));
    await shot(page, "iphone-5-candidates");
    await page.locator("#cardLinkCandidates li").nth(1).locator("button").click();
    check("2-16 候補から選んだカードを開く", (await page.evaluate(() => currentStudyCardId)) === ID.C2);
    await page.click("#studyCard [data-link-back]");
    const countBefore = await page.evaluate(() => state.cards.length);
    await page.click('#studyCard .card-link--missing');
    await page.waitForSelector("#cardLinkDialog[open]");
    check("2-17 未作成なら「未作成」と明記", (await page.textContent("#cardLinkDialogTitle")).includes("未作成"));
    await page.click("#cardLinkDialogActions button");
    const draft = await page.evaluate(() => ({ route: currentRoute, front: els.cardFront.value, back: els.cardBack.value, id: els.cardId.value, cards: state.cards.length }));
    check("2-18 「作成画面に下書きする」で問題文だけ入る。保存はしない", draft.route === "create" && draft.front === "まだない問題" && draft.back === "" && draft.id === "" && draft.cards === countBefore, JSON.stringify(draft));
    check("2-19 コンソールエラーなし（学習画面）", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  // === 3. IDで固定したリンク・改名・削除・リンク先での復習 ===
  {
    const { context, page, errors } = await newApp(browser, baseUrl);
    await showCard(page, ID.D, true);
    const links = await page.$$eval("#studyCard .card-link", (l) => l.map((b) => `${b.className.replace("card-link card-link--", "")}:${b.textContent}`));
    check("3-1 IDリンク：あるカード・削除済み・同期前・正規化した問題文・壊れた記法", JSON.stringify(links) === JSON.stringify(["resolved:↪︎蓄尿の神経（ID）", "unresolved:↪︎削除済みのカード（この端末にありません）", "unresolved:↪︎同期前のカード（この端末にありません）", "resolved:↪︎排尿 ・蓄尿に関与する神経と受容体は?"]) && (await page.textContent("#studyCard .answer-text")).includes("[[card-id:bad id|壊れた記法]]"), JSON.stringify(links));
    await page.locator("#studyCard .card-link--unresolved").first().click();
    check("3-2 見つからないIDリンクを押すと理由を表示し、移動しない", (await messageText(page)).includes("見つかりません") && (await page.evaluate(() => currentStudyCardId)) === ID.D);
    await closeMessage(page);
    // 問題文を変える（編集画面で保存）
    await page.evaluate((id) => {
      fillCardForm(getCard(id));
      setRoute("create");
    }, ID.B);
    await page.fill("#cardFront", "蓄尿と排尿の神経支配は？（改名）");
    await page.click("#cardForm button[type=submit]");
    await closeMessage(page);
    await showCard(page, ID.D, true);
    check("3-3 問題文を変えても card-id のリンクは切れない", (await page.locator("#studyCard .card-link").first().getAttribute("class")).includes("resolved"));
    await page.locator("#studyCard .card-link").first().click();
    check("3-4 card-id のリンクで改名後のカードを開く", (await page.evaluate(() => currentStudyCardId)) === ID.B);
    await showCard(page, ID.A, true);
    check("3-5 問題文で書いたリンクは、改名後は「未作成」になる（誤ったカードには飛ばない）", (await page.locator("#studyCard .card-link").first().getAttribute("class")).includes("missing"));
    // リンク先で復習したとき
    await page.evaluate((id) => {
      getCard(id).front = "排尿・蓄尿に関与する神経と受容体は？";
      saveState();
      renderAll();
    }, ID.B);
    await showCard(page, ID.A, true);
    await (await summary(page, "正常生理")).click();
    const aBefore = await cardSnapshot(page, ID.A);
    await page.click("#studyCard .card-link--resolved");
    await page.click("#intervalButtons button:has-text('1日')");
    const aAfter = await cardSnapshot(page, ID.A);
    const bAfter = await cardSnapshot(page, ID.B);
    check("3-6 リンク先で間隔ボタンを押すと、そのカードだけ復習を記録して元のカードへ戻る", bAfter.reviews === 1 && new Date(bAfter.dueAt) - Date.now() > 23 * 3600e3 && JSON.stringify(aBefore.dueAt) === JSON.stringify(aAfter.dueAt) && aAfter.reviews === 0 && (await page.evaluate(() => currentStudyCardId)) === ID.A && (await page.isVisible("#studyCard .answer-table")));
    // リンク先を表示中に削除
    await page.click("#studyCard .card-link--resolved");
    await page.click("#deleteCurrentCard");
    check("3-7 リンク先を削除すると元のカードに戻る", (await page.evaluate(() => currentStudyCardId)) === ID.A);
    await showCard(page, ID.D, true);
    check("3-8 削除したカードへの card-id リンクは「この端末にありません」", (await page.locator("#studyCard .card-link").first().getAttribute("class")).includes("unresolved"));
    check("3-9 コンソールエラーなし（IDリンク）", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  // === 4. 編集プレビュー・IDで固定 ===
  {
    const { context, page, errors } = await newApp(browser, baseUrl, { viewport: { width: 1280, height: 900 }, isMobile: false });
    await page.evaluate(() => {
      answerVisible = true;
      renderStudy();
    });
    await page.click("#editCurrentCard");
    await page.waitForSelector("#cardBackPreview details.rich-toggle");
    const structure = (root) => page.$eval(root, (el) => ({
      toggles: [...el.querySelectorAll("details > summary")].map((s) => s.textContent).join("|"),
      tables: el.querySelectorAll("table").length,
      images: el.querySelectorAll("img.answer-image").length,
      marks: [...el.querySelectorAll(".rich-mark")].map((m) => m.className).join("|"),
      links: [...el.querySelectorAll("a.reference-link, .card-link")].map((a) => a.textContent).join("|")
    }));
    const previewStructure = await structure("#cardBackPreview");
    const studyStructure = await structure("#studyCard .answer-text");
    check("4-1 編集プレビューと学習画面の描画が一致（折りたたみ・表・画像・強調・リンク）", JSON.stringify(previewStructure) === JSON.stringify(studyStructure), JSON.stringify([previewStructure, studyStructure]));
    check("4-2 プレビューにも「すべて開く／閉じる」が出る", await page.isVisible("#previewToggleTools"));
    await (await summary(page, "正常生理", "#cardBackPreview")).click();
    await page.focus("#cardBack");
    await page.keyboard.press("End");
    await page.keyboard.type("追記");
    check("4-3 入力してプレビューが描き直されても、開いた折りたたみは開いたまま", (await openStates(page, "#cardBackPreview")).startsWith("正常生理") && (await page.isVisible("#cardBackPreview .answer-table")));
    await shot(page, "pc-1-editor-preview");
    await page.click("#cardBackPreviewPanel [data-toggle-all=open]");
    check("4-4 プレビューの「すべて開く」", (await page.$$eval("#cardBackPreview details[open]", (l) => l.length)) === 3);
    check("4-5 [[card:]] があると「IDで固定」、既存カードの編集中は「リンク記法をコピー」が出る", (await page.isVisible("#fixCardLinksButton")) && (await page.isVisible("#copyCardLinkButton")));
    const savedBack = (await cardSnapshot(page, ID.A)).back;
    await page.click("#fixCardLinksButton");
    const fixedText = await page.inputValue("#cardBack");
    check("4-6 1件に決まるリンクだけIDに置き換える（同名・未作成はそのまま）", fixedText.includes(`[[card-id:${ID.B}|排尿・蓄尿に関与する神経と受容体は？]]`) && fixedText.includes("[[card:同名カード]]") && fixedText.includes("[[card:まだない問題]]"));
    check("4-7 「保存」を押すまでカードは変わらない", (await cardSnapshot(page, ID.A)).back === savedBack && (await messageText(page)).includes("保存"));
    await closeMessage(page);
    await page.click("#cardBackPreview .card-link--ambiguous");
    await page.waitForSelector("#cardLinkDialog[open]");
    await page.locator("#cardLinkCandidates li").nth(0).locator("button").click();
    check("4-8 プレビューで同名リンクを押し、候補を選ぶとそのIDで固定", (await page.inputValue("#cardBack")).includes(`[[card-id:${ID.C1}|同名カード]]`));
    await page.click("#copyCardLinkButton");
    const copied = await page.evaluate(() => navigator.clipboard.readText().catch(() => ""));
    check("4-9 このカードへのリンク記法をコピー", copied === `[[card-id:${ID.A}|排尿反射の中枢は？]]`, copied);
    await closeMessage(page);
    await page.click("#cardForm button[type=submit]");
    await closeMessage(page);
    const saved = await cardSnapshot(page, ID.A);
    check("4-10 保存するとIDつきの記法でカードに入る", saved.back.includes(`[[card-id:${ID.B}|`) && saved.back.includes(`[[card-id:${ID.C1}|`));
    // Codex の指摘（PR #7）：表の中のリンクをIDで固定すると、マスがずれていた
    await page.evaluate(() => {
      fillCardForm(getCard("77777777-7777-4777-8777-777777777777"));
      setRoute("create");
    });
    await page.fill("#cardBack", "| 関連 | 大事さ |\n|---|---|\n| [[card:排尿・蓄尿に関与する神経と受容体は？]] | 重要 |\n| [[card:同名カード]] | 普通 |");
    await page.click("#fixCardLinksButton");
    await closeMessage(page);
    await page.click("#cardBackPreview .card-link--ambiguous");
    await page.waitForSelector("#cardLinkDialog[open]");
    await page.locator("#cardLinkCandidates li").nth(1).locator("button").click();
    const tableCells = await page.$$eval("#cardBackPreview tbody tr", (rows) => rows.map((tr) => [...tr.querySelectorAll("td")].map((td) => td.textContent).join(" / ")));
    check("4-12 表の中のリンクを「IDで固定」しても、マスがずれずリンクのまま（一括・候補から選ぶ の両方）", JSON.stringify(tableCells) === JSON.stringify(["↪︎排尿・蓄尿に関与する神経と受容体は？ / 重要", "↪︎同名カード / 普通"]) && (await page.$$eval("#cardBackPreview tbody .card-link--resolved", (l) => l.length)) === 2, JSON.stringify(tableCells));
    check("4-11 コンソールエラーなし（編集）", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  // === 5. 不正な記法・HTML・XSS ===
  {
    const { context, page, errors } = await newApp(browser, baseUrl);
    await showCard(page, ID.X, true);
    await page.click("#studyCard [data-toggle-all=open]").catch(() => {});
    await page.waitForTimeout(300);
    const safety = await page.evaluate(() => {
      const root = document.querySelector("#studyCard");
      const all = [...root.querySelectorAll("*")];
      return {
        xss: window.__xss,
        scripts: root.querySelectorAll("script, img:not(.answer-image), svg, iframe").length,
        onAttrs: all.filter((el) => [...el.attributes].some((a) => a.name.startsWith("on"))).length,
        jsHref: root.querySelectorAll('a[href^="javascript"], [href*="javascript:"]').length,
        toggles: root.querySelectorAll("details.rich-toggle").length,
        text: root.querySelector(".answer-text").textContent
      };
    });
    check("5-1 任意のHTML・スクリプトは文字として表示され、実行されない", safety.xss === undefined && safety.scripts === 0 && safety.onAttrs === 0 && safety.jsHref === 0, JSON.stringify(safety));
    check("5-2 正しい折りたたみは1つだけ。余分な終了・閉じていない開始・閉じていない強調は文字のまま", safety.toggles === 1 && safety.text.includes(":::endtoggle") && safety.text.includes(":::toggle 閉じていない") && safety.text.includes(":warn[閉じていない") && safety.text.includes(":::toggle コード内"), safety.text.slice(0, 300));
    const linkAttr = await page.$$eval("#studyCard .card-link", (l) => l.map((b) => b.dataset.cardLinkTitle || b.dataset.cardLinkId));
    check("5-3 記法の中の「\"」や「<」は属性からはみ出さない", linkAttr.length === 1 && linkAttr[0] === '"><img src=x onerror=window.__xss=5>', JSON.stringify(linkAttr));
    check("5-4 コンソールエラーなし（安全確認）", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  // === 6. クラウド同期（Supabaseのまね） ===
  {
    const remote = createRemote(fixtureState());
    const { context, page, errors } = await newApp(browser, baseUrl, { remote });
    await page.waitForFunction(() => localStorage.getItem("recallforge-cloud-revision-v1") !== null);
    await page.click("#showAnswerButton");
    await (await summary(page, "正常生理")).click();
    // ほかの端末がカードPを編集した
    remote.state.cards = remote.state.cards.map((c) => (c.id === ID.P ? { ...c, back: `${c.back}\n\n別の端末で追記`, updatedAt: new Date().toISOString() } : c));
    remote.revision += 1;
    await page.evaluate(() => syncCloud({ silent: true }));
    check("6-1 同期でほかの端末の変更を受け取っても、開いた折りたたみと答えはそのまま", (await page.evaluate((id) => getCard(id).back.includes("別の端末で追記"), ID.P)) && (await page.isVisible("#studyCard .answer-table")) && (await page.isVisible("#studyCard .answer-box.is-visible")));
    await page.click("#studyCard .card-link--resolved");
    remote.state.cards = remote.state.cards.map((c) => (c.id === ID.P ? { ...c, back: `${c.back}\n2回目`, updatedAt: new Date(Date.now() + 1000).toISOString() } : c));
    remote.revision += 1;
    await page.evaluate(() => syncCloud({ silent: true }));
    check("6-2 関連カード表示中に同期しても、表示中のカードと「戻る」はそのまま", (await page.evaluate(() => currentStudyCardId)) === ID.B && (await page.isVisible("#studyCard [data-link-back]")));
    await page.evaluate(() => syncCloud({ silent: true, force: true }));
    const lastPush = remote.pushes[remote.pushes.length - 1] || remote.state;
    const pushedA = lastPush.cards.find((c) => c.id === ID.A);
    const pushedB = lastPush.cards.find((c) => c.id === ID.B);
    check("6-3 クラウドに送ったデータでも、移動だけでは期日・復習記録が変わらない", pushedA.dueAt === "2026-01-01T00:00:00.000Z" && pushedB.dueAt === "2030-01-01T00:00:00.000Z" && lastPush.reviews.length === 0);
    check("6-4 クラウドの形式は変わらない（新しい項目を足していない）", JSON.stringify(Object.keys(pushedA).sort()) === JSON.stringify(Object.keys(fixtureState().cards[0]).sort()));
    // ほかの端末がリンク先を削除した
    remote.state.cards = remote.state.cards.map((c) => (c.id === ID.B ? { ...c, status: "deleted", updatedAt: new Date(Date.now() + 5000).toISOString() } : c));
    remote.revision += 1;
    await page.evaluate(() => syncCloud({ silent: true }));
    check("6-5 表示中の関連カードがほかの端末で削除されたら、元のカードに戻る", (await page.evaluate(() => currentStudyCardId)) === ID.A && (await page.isVisible("#studyCard .answer-table")));
    check("6-6 コンソールエラーなし（同期）", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  // === 7. アプリ内リンク（#card=ID） ===
  {
    const { context, page, errors } = await newApp(browser, baseUrl, { hash: `#card=${ID.B}` });
    check("7-1 #card=ID で開くとそのカードを表示し、アドレスの #card は消える", (await page.evaluate(() => currentStudyCardId)) === ID.B && !page.url().includes("#card"));
    await page.evaluate(() => {
      window.location.hash = "card=00000000-0000-4000-8000-000000000000";
    });
    await page.waitForFunction(() => document.querySelector("#messageDialog").open);
    check("7-2 この端末にないカードは「まだありません」と表示", (await messageText(page)).includes("まだありません"));
    await closeMessage(page);
    await page.evaluate(() => {
      state.cards.push(makeCard({ id: "00000000-0000-4000-8000-000000000000", front: "あとから届いたカード", back: "同期で届いた", deck: "医療" }));
      renderAll();
    });
    check("7-3 あとで同期で届いたら、そのカードを開く", (await page.evaluate(() => currentStudyCardId)) === "00000000-0000-4000-8000-000000000000");
    check("7-4 コンソールエラーなし（アプリ内リンク）", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  // === 8. JSON・CSV・全体バックアップの入出力 ===
  {
    const { context, page, errors } = await newApp(browser, baseUrl, { viewport: { width: 1280, height: 900 }, isMobile: false });
    const [download] = await Promise.all([page.waitForEvent("download"), page.evaluate(() => exportCards())]);
    const exported = JSON.parse(fs.readFileSync(await download.path(), "utf8"));
    const exportedA = exported.find((c) => c.id === ID.A);
    check("8-1 JSON書き出しで記法がそのまま残り、画像は本体つきで書き出される", exportedA.back.includes(":::toggle 正常生理") && exportedA.back.includes("[[card:同名カード]]") && exportedA.back.includes("](data:image/png;base64,"));
    const backup = await page.evaluate(async () => JSON.stringify(await buildBackupPayload()));
    await context.close();

    const empty = { ...fixtureState(), cards: [card("99999999-0000-4000-8000-000000000001", "既存", "既存")], assets: {} };
    const second = await newApp(browser, baseUrl, { state: empty, viewport: { width: 1280, height: 900 }, isMobile: false });
    const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "rf-"));
    const jsonFile = path.join(tmp, "cards.json");
    fs.writeFileSync(jsonFile, JSON.stringify(exported));
    await second.page.setInputFiles("#importFile", jsonFile);
    await second.page.waitForFunction(() => document.querySelector("#messageDialog").open);
    await closeMessage(second.page);
    const importedHtml = await second.page.evaluate(() => {
      const c = state.cards.find((x) => x.front === "排尿反射の中枢は？");
      return renderRichText(c.back);
    });
    check("8-2 書き出したJSONを別の端末で取り込むと、折りたたみ・強調・画像が同じく表示", (importedHtml.match(/<details/g) || []).length === 3 && importedHtml.includes("rich-mark--warn") && importedHtml.includes("answer-image"));
    const csvFile = path.join(tmp, "cards.csv");
    fs.writeFileSync(csvFile, 'front,back,deck,tags\n"CSVのカード","## 結論\n:::toggle 詳しく\n:key[重要] ""引用符""\n:::endtoggle\n[[card:既存]]",医療,医療\n');
    await second.page.setInputFiles("#importFile", csvFile);
    await second.page.waitForFunction(() => document.querySelector("#messageDialog").open);
    await closeMessage(second.page);
    const csvHtml = await second.page.evaluate(() => renderRichText(state.cards.find((x) => x.front === "CSVのカード").back));
    check("8-3 CSV（改行・引用符入り）でも記法を取り込める", csvHtml.includes("<details") && csvHtml.includes("rich-mark--key") && csvHtml.includes("&quot;引用符&quot;") && csvHtml.includes("card-link--resolved"));
    const backupFile = path.join(tmp, "backup.json");
    fs.writeFileSync(backupFile, backup);
    await second.page.setInputFiles("#importFile", backupFile);
    await second.page.waitForFunction(() => document.querySelector("#messageDialog").open);
    await closeMessage(second.page);
    const restored = await second.page.evaluate((id) => getCard(id)?.back || "", ID.A);
    check("8-4 全体バックアップから戻しても記法はそのまま", restored === BACK_A);
    check("8-5 コンソールエラーなし（入出力）", errors.length === 0 && second.errors.length === 0, [...errors, ...second.errors].join(" | "));
    await second.context.close();
  }

  // === 9. 見た目（iPhone・PC、ライト・ダーク）と色のコントラスト ===
  for (const scheme of ["light", "dark"]) {
    for (const size of [{ name: "iphone", viewport: { width: 390, height: 844 }, isMobile: true }, { name: "ipad-mini", viewport: { width: 744, height: 1133 }, isMobile: true }, { name: "pc", viewport: { width: 1280, height: 900 }, isMobile: false }]) {
      const { context, page, errors } = await newApp(browser, baseUrl, { viewport: size.viewport, isMobile: size.isMobile, colorScheme: scheme });
      await page.click("#showAnswerButton");
      await page.click("#studyCard [data-toggle-all=open]");
      await page.waitForTimeout(200);
      const metrics = await page.evaluate((expectedWidth) => {
        const lum = (rgb) => {
          const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => {
            const c = v / 255;
            return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const ratio = (a, b) => {
          const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
          return (x + 0.05) / (y + 0.05);
        };
        const cardBg = getComputedStyle(document.querySelector("#studyCard")).backgroundColor;
        const s = (sel) => getComputedStyle(document.querySelector(sel));
        const keyBg = getComputedStyle(document.documentElement).getPropertyValue("--mark-key-bg").trim();
        const hex = (h) => `rgb(${parseInt(h.slice(1, 3), 16)}, ${parseInt(h.slice(3, 5), 16)}, ${parseInt(h.slice(5, 7), 16)})`;
        return {
          overflow: Math.max(document.documentElement.scrollWidth, window.innerWidth) - expectedWidth,
          warn: ratio(s(".rich-mark--warn").color, s(".rich-mark--warn").backgroundColor),
          note: ratio(s(".rich-mark--note").color, s(".rich-mark--note").backgroundColor),
          key: ratio(s(".rich-mark--key").color, hex(keyBg)),
          link: ratio(s(".card-link--resolved").color, s(".card-link--resolved").backgroundColor),
          ambiguous: ratio(s(".card-link--ambiguous").color, s(".card-link--ambiguous").backgroundColor),
          missing: ratio(s(".card-link--missing").color, cardBg),
          summary: ratio(s(".rich-toggle-summary").color, s(".rich-toggle").backgroundColor)
        };
      }, size.viewport.width);
      const minRatio = Math.min(metrics.warn, metrics.note, metrics.key, metrics.link, metrics.ambiguous, metrics.missing, metrics.summary);
      check(`9 ${size.name}・${scheme === "light" ? "ライト" : "ダーク"}：はみ出しなし、文字のコントラスト4.5以上`, metrics.overflow <= 0 && minRatio >= 4.5, JSON.stringify(metrics));
      await shot(page, `${size.name}-${scheme}-all-open`);
      if (errors.length) check(`9 ${size.name}・${scheme} コンソールエラーなし`, false, errors.join(" | "));
      await context.close();
    }
  }

  // === 10. 既存カードの学習画面（従来の見た目のまま） ===
  {
    const { context, page } = await newApp(browser, baseUrl);
    await showCard(page, ID.P, true);
    const markup = await page.$eval("#studyCard .answer-box", (el) => ({ head: !!el.querySelector(".answer-head"), label: el.querySelector(":scope > .answer-label")?.textContent, table: !!el.querySelector(".answer-table"), img: el.querySelector("img.answer-image")?.getAttribute("src"), ref: el.querySelector("a.reference-link")?.href, back: !!document.querySelector("#studyCard .link-back-bar") }));
    check("10-1 新しい記法のないカードは、答え欄の構成も前の版と同じ（全開閉ボタン・戻るなし）", !markup.head && markup.label === "答え" && markup.table && markup.img === "https://example.com/figure.png" && markup.ref === "https://example.com/source" && !markup.back, JSON.stringify(markup));
    await context.close();
  }

  // === 11. 前の版との互換（新しいデータを前の版で開く）・PWAの更新 ===
  if (previousRoot) {
    const previousVersion = versionOf(previousRoot);
    const previousRef = { root: previousRoot };
    const previousServer = await startServer(previousRef);
    const previousUrl = `http://127.0.0.1:${previousServer.address().port}`;
    {
      const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 844 } });
      await ctx.addInitScript((seed) => {
        if (!sessionStorage.getItem("seeded")) {
          localStorage.clear();
          localStorage.setItem("recallforge-state-v1", seed);
          localStorage.setItem("recallforge-backup-last-auto-v1", String(Date.now()));
          localStorage.setItem("recallforge-study-session-v1", JSON.stringify({ cardId: "11111111-1111-4111-8111-111111111111", answerVisible: true, openToggles: ["0|正常生理"], linkHistory: [{ cardId: "22222222-2222-4222-8222-222222222222", answerVisible: false, openToggles: [] }] }));
          sessionStorage.setItem("seeded", "1");
        }
      }, JSON.stringify(fixtureState()));
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      await page.route("**/vendor/supabase.min.js", (route) => route.fulfill({ contentType: "text/javascript", body: "" }));
      await page.goto(`${previousUrl}/index.html`);
      await page.waitForSelector("#studyCard .answer-box.is-visible");
      const text = await page.textContent("#studyCard .answer-text");
      check(`11-1 新しい記法のカードと学習状態を前の版（v${previousVersion}）で開いても壊れない（記法は文字で表示）`, errors.length === 0 && text.includes(":::toggle 正常生理") && text.includes("[[card:同名カード]]"), errors.join(" | "));
      await ctx.close();
    }
    {
      // 同じアドレスで 前の版 → 今の版 に入れ替えて、新しい版になるか
      const swRef = { root: previousRoot };
      const swServer = await startServer(swRef);
      const swUrl = `http://127.0.0.1:${swServer.address().port}`;
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      await ctx.addInitScript((seed) => {
        if (!localStorage.getItem("recallforge-state-v1")) {
          localStorage.setItem("recallforge-state-v1", seed);
          localStorage.setItem("recallforge-backup-last-auto-v1", String(Date.now()));
        }
      }, JSON.stringify(fixtureState()));
      const page = await ctx.newPage();
      await page.goto(`${swUrl}/index.html`);
      // 初回はサービスワーカーが制御を始めたときに、アプリが1回だけ自分で読み込み直す（v43からの動作）
      let controlled = false;
      for (let attempt = 0; attempt < 20 && !controlled; attempt += 1) {
        await page.waitForTimeout(500);
        await page.waitForLoadState("load");
        controlled = await page.evaluate(() => navigator.serviceWorker.controller !== null && typeof renderStudy === "function").catch(() => false);
      }
      await page.waitForTimeout(800);
      await page.waitForLoadState("load");
      const previousCache = await page.evaluate(() => caches.keys());
      swRef.root = repoRoot;
      await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update()));
      // 新しい版はインストール後すぐ有効になり、アプリが自動で読み込み直す。間に合わず更新バナーが出たときは押す。
      let updated = false;
      for (let attempt = 0; attempt < 40 && !updated; attempt += 1) {
        await page.waitForTimeout(500);
        await page.waitForLoadState("load");
        updated = await page.evaluate(() => typeof parseToggleTree === "function").catch(() => false);
        if (!updated && (await page.isVisible("#updateBanner:not([hidden])").catch(() => false))) {
          await page.click("#reloadUpdateButton").catch(() => {});
        }
      }
      await page.waitForTimeout(800);
      await page.waitForLoadState("load");
      const after = await page.evaluate(async () => ({ caches: await caches.keys(), script: document.querySelector('script[src^="main.js"]').getAttribute("src"), cards: state.cards.length, toggles: document.querySelectorAll("#studyCard details.rich-toggle").length }));
      check(`11-2 PWA：v${previousVersion}を開いた端末が更新を受け取るとv${currentVersion}になり、古いキャッシュを消す。データはそのまま`, previousCache.includes(`recallforge-static-v${previousVersion}`) && after.script === `main.js?v=${currentVersion}` && JSON.stringify(after.caches) === `["recallforge-static-v${currentVersion}"]` && after.cards === fixtureState().cards.length && after.toggles === 3, JSON.stringify({ previousCache, after }));
      await ctx.close();
      swServer.close();
    }
    previousServer.close();
  }
} finally {
  await browser.close();
  server.close();
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
if (process.env.RESULT_JSON) fs.writeFileSync(process.env.RESULT_JSON, JSON.stringify(results, null, 2));
process.exit(failed.length ? 1 : 0);
