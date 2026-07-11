import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const config = require(path.join(root, "site-config.js"));
const failures = [];

function check(condition, message) {
  if (!condition) failures.push(message);
}

const script = await fs.readFile(path.join(dist, "script.js"), "utf8");
check(!script.includes("assets/images/") || script.includes("/assets/images/"), "生产脚本仍含嵌套路径不安全的图片引用");
check(!/assets\/images\/[^\"']+\.png/.test(script), "生产脚本仍引用 PNG 章节图片");
check(!script.includes("onerror="), "生产脚本仍含内联 onerror");

for (const route of Object.values(config.routes)) {
  const file = route.path === "/" ? path.join(dist, "index.html") : path.join(dist, route.path, "index.html");
  try {
    const html = await fs.readFile(file, "utf8");
    check(html.includes(`data-route="${route.id}"`), `${route.path} 缺少 route 标记`);
    check(html.includes('<link rel="canonical"'), `${route.path} 缺少 canonical`);
    check(html.includes('property="og:title"'), `${route.path} 缺少 Open Graph`);
    check(html.includes('type="application/ld+json"'), `${route.path} 缺少结构化数据`);
  } catch {
    failures.push(`${route.path} 未生成入口文件`);
  }
}

for (const required of ["robots.txt", "sitemap.xml", "404.html", "manifest.webmanifest", "llms.txt", "social-card.webp"]) {
  try { await fs.access(path.join(dist, required)); } catch { failures.push(`缺少 ${required}`); }
}

if (failures.length) {
  console.error(failures.map((item) => `- ${item}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Audit passed: ${Object.keys(config.routes).length} routes and required publication files are present.`);
}
