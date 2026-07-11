import fs from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const source = await fs.readFile(path.join(root, "script.js"), "utf8");
const urls = [...new Set(source.match(/https:\/\/[^\s"'`<>)]+/g) || [])]
  .filter((url) => !url.includes("..."))
  .sort();
const results = [];
let cursor = 0;

async function check(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    let response = await fetch(url, { method: "HEAD", redirect: "follow", signal: controller.signal });
    if (response.status >= 400) {
      response = await fetch(url, { method: "GET", redirect: "follow", signal: controller.signal, headers: { Range: "bytes=0-1024" } });
    }
    return { url, status: response.status, ok: response.status < 400, finalUrl: response.url };
  } catch (error) {
    return { url, status: 0, ok: false, error: error.name === "AbortError" ? "timeout" : error.message };
  } finally {
    clearTimeout(timeout);
  }
}

async function worker() {
  while (cursor < urls.length) {
    const index = cursor++;
    results[index] = await check(urls[index]);
  }
}

await Promise.all(Array.from({ length: 12 }, worker));
const failed = results.filter((item) => !item.ok);
console.log(JSON.stringify({ total: urls.length, reachable: results.length - failed.length, failed }, null, 2));
if (failed.some((item) => item.status >= 400 && ![401, 403, 429].includes(item.status))) process.exitCode = 1;
