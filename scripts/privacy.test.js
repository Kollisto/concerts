// Последняя проверка перед отправкой: репозиторий открытый, личного в нём быть не должно.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { buildPublicData } from "./public-data.js";

const root = new URL("../", import.meta.url);
const read = name => readFile(new URL(name, root), "utf8");

const FILES = [
  ".gitignore", ".nojekyll", "CLAUDE.md", "README.md", "app.js", "data.json", "index.html", "package.json",
  "scripts/build.js", "scripts/privacy.test.js", "scripts/public-data.js", "scripts/public-data.test.js", "styles.css",
];
const PERSONAL = {
  "почта": /[\w.+-]+@[\w-]+\.[a-z]{2,}/gi,
  "телефон": /(?<![\d./-])\+\d[\d ()-]{8,}\d/g,
  "близкие люди": /(?<![а-яё])(мам|пап|муж|жен|сестр|брат|сын|доч|подруг|бабушк|дедушк)(а|у|ы|е|ой|ою|и|ом|ем|ья|ьи|ер[ьи]|)(?![а-яё])/gi,
  "купленные билеты и свои планы": /билеты? (уже )?куплен|куплены? билет|tickets?_?bought|(?<![а-яё])(я|мы) (еду|едем|иду|идём|купил|купила|купили)(?![а-яё])/gi,
};

test("в репозитории нет лишних файлов", () => {
  const args = ["ls-files", "-z", "--cached", "--others", "--exclude-standard"];
  const files = execFileSync("git", args, { cwd: fileURLToPath(root), encoding: "utf8" }).split("\0").filter(Boolean);
  const extra = files.filter(name => !FILES.includes(name));
  assert.deepEqual(extra, [], "Новый файл добавляйте в FILES, только если в нём точно нет личного");
});

test("в data.json только разрешённые поля", async () => {
  const data = JSON.parse(await read("data.json"));
  assert.deepEqual(data, buildPublicData({ concerts: data.concerts, lists: data, meta: data }));
});

test("в текстах нет личного", async () => {
  const found = [];
  for (const name of FILES.filter(name => name !== "scripts/privacy.test.js")) {
    const text = await read(name);
    for (const [kind, pattern] of Object.entries(PERSONAL)) {
      for (const match of text.matchAll(pattern)) found.push(`${name}: ${kind}: ${match[0]}`);
    }
  }
  assert.deepEqual(found, []);
});
