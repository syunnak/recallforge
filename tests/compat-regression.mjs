// 前の版と今の版で、新しい記法を含まない文章の描画が完全に一致するかを比べる。
// 使い方: node tests/compat-regression.mjs <前の版のフォルダ> [カードデータ.json]
//   ・カードデータ.json を渡すと、その cards の解説（back）と問題（front）も比べる（本番データの控えなど。リポジトリには置かない）。
//   ・渡さなくても、ランダムに作った3000個のMarkdownで比べる。
//   比べるもの：解説のHTML、問題のHTML、一覧の要約、自動タグ、プレビューを出すかの判定、画像の参照。
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const previousRoot = path.resolve(process.argv[2] || "");
const dataPath = process.argv[3] || "";
if (!process.argv[2] || !fs.existsSync(path.join(previousRoot, "main.js"))) {
  console.error("前の版のフォルダを指定してください（例: git archive backup/v46-before-v47 | tar -x -C /tmp/previous）");
  process.exit(2);
}

function serve(root) {
  const server = http.createServer((req, res) => {
    let pathname = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (pathname.endsWith("/")) pathname += "index.html";
    const file = path.join(root, pathname);
    if (!file.startsWith(root)) return res.writeHead(403).end();
    fs.readFile(file, (error, buffer) => {
      if (error) return res.writeHead(404).end();
      const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" }[path.extname(file)] || "application/octet-stream";
      res.writeHead(200, { "Content-Type": `${type}; charset=utf-8` }).end(buffer);
    });
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

// ランダムなMarkdown（新しい記法になるものは除く）
const fragments = [
  "# 見出し", "## 結論", "### 小見出し", "#### h4", "**太字**", "*斜体*", "`code`", "```", "~~~", "```js",
  "- 項目", "  - 入れ子", "1. 番号", "2) 番号", "> 引用", "---", "***", "| A | B |", "|---|---|", "| :-- | --: |",
  "| 1 | 2 |", "[出典](https://example.com/a?b=1)", '[1]: https://example.org "題"', "[参照][1]", "https://x.jp/path.",
  "![図](https://example.com/i.png)", "![](recallforge-image:abc_123)", "![x](data:image/png;base64,iVBORw0KGgo=)",
  "[", "]", "(", ")", ":", "::", "|", "\\|", "<script>alert(1)</script>", "&amp;", "\"'", "テキスト", "医学",
  "  ", "\t", "", "", "**", "*", "_", "`", "[a]", "[a](javascript:alert(1))", "[[", "]]", "card", "key", "toggle",
  "note[", "warn", "::: ", ":::", "end", "＃全角", "？", "　"
];
const newSyntax = /\[\[card(?:-id)?:|:(?:key|warn|note)\[|(^|\n)\s*:::(?:toggle|endtoggle)/;
let seed = 20261219;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const samples = [];
while (samples.length < 3000) {
  const lines = [];
  for (let l = 0, n = 1 + Math.floor(rand() * 12); l < n; l += 1) {
    const parts = [];
    for (let p = 0, k = Math.floor(rand() * 5); p < k; p += 1) parts.push(fragments[Math.floor(rand() * fragments.length)]);
    lines.push(parts.join(rand() < 0.5 ? " " : ""));
  }
  const text = lines.join("\n");
  if (!newSyntax.test(text)) samples.push({ front: "", back: text });
}
const realCards = dataPath ? JSON.parse(fs.readFileSync(dataPath, "utf8")).cards || [] : [];
const inputs = [...realCards.map((c) => ({ front: c.front || "", back: c.back || "" })), ...samples];

async function render(root) {
  const server = await serve(root);
  const browser = await chromium.launch();
  const context = await browser.newContext({ serviceWorkers: "block" });
  await context.addInitScript(() => localStorage.setItem("recallforge-backup-last-auto-v1", String(Date.now())));
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.route("**/vendor/supabase.min.js", (route) => route.fulfill({ contentType: "text/javascript", body: "" }));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
  const out = await page.evaluate((list) =>
    list.map(({ front, back }) => [
      renderRichText(back),
      renderRichText(front),
      getBackPreview(back),
      generateAutoTags(front, back).join("|"),
      hasBackPreviewContent(back),
      [...getReferencedImageIds([{ front, back }])].join("|")
    ]), inputs);
  await browser.close();
  server.close();
  return { out, errors };
}

const before = await render(previousRoot);
const after = await render(repoRoot);
let diffs = 0;
before.out.forEach((row, i) => {
  if (JSON.stringify(row) !== JSON.stringify(after.out[i])) {
    diffs += 1;
    if (diffs <= 5) console.log(`DIFF #${i}\n  前の版: ${row[0].slice(0, 200)}\n  今の版: ${after.out[i][0].slice(0, 200)}`);
  }
});
console.log(JSON.stringify({ realCards: realCards.length, randomTexts: samples.length, diffs, errors: [...before.errors, ...after.errors] }));
process.exit(diffs || before.errors.length || after.errors.length ? 1 : 0);
