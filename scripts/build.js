// Собирает data.json из папки с выгрузкой: concerts.json, lists.json, meta.json.
// Запуск: npm run data -- <папка с выгрузкой>. Папка должна лежать вне репозитория.
import { readFile, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPublicData } from "./public-data.js";

const root = fileURLToPath(new URL("../", import.meta.url));
if (!process.argv[2]) throw new Error("Укажите папку с выгрузкой: npm run data -- <папка>");
const source = resolve(process.argv[2]);
const fromRoot = relative(root, source);
if (!fromRoot.startsWith("..") && !isAbsolute(fromRoot)) {
  throw new Error("Выгрузка лежит внутри репозитория. Уберите её оттуда, чтобы она не попала в открытый доступ");
}

const readSource = async name => JSON.parse(await readFile(join(source, `${name}.json`), "utf8"));
const [concerts, lists, meta] = await Promise.all(["concerts", "lists", "meta"].map(readSource));
const data = buildPublicData({ concerts, lists, meta });
if (!data.concerts.length) throw new Error("В выгрузке нет ни одного концерта для публикации");

await writeFile(join(root, "data.json"), JSON.stringify(data));
console.log(`data.json: ${data.concerts.length} концертов, проверено ${data.checkedAt}`);
