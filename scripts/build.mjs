import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const config = require(path.join(root, "site-config.js"));
const siteUrl = (process.env.SITE_URL || config.siteUrl).replace(/\/$/, "");
const release = "20260710-release-12";

function escapeHtml(value) {
  return String(value).replace(/[&<>\"]/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
  })[character]);
}

function absolute(routePath) {
  return `${siteUrl}${routePath}`;
}

function structuredData(route) {
  const isChapter = route.id.startsWith("chapter-") || route.id === "concept-token";
  return {
    "@context": "https://schema.org",
    "@type": isChapter ? "TechArticle" : "WebPage",
    name: route.title,
    headline: route.title.replace(/｜AI 通识$/, ""),
    description: route.description,
    inLanguage: "zh-CN",
    url: absolute(route.path),
    dateModified: "2026-07-10",
    isPartOf: {
      "@type": "WebSite",
      name: config.siteName,
      url: `${siteUrl}/`,
    },
    ...(isChapter ? {
      author: { "@type": "Person", name: "Nathaniel Guo" },
      publisher: { "@type": "Organization", name: config.siteName },
    } : {}),
  };
}

function renderShell(source, route) {
  const canonical = absolute(route.path);
  const socialImage = `${siteUrl}/social-card.webp`;
  const extra = `
    <link rel="canonical" href="${escapeHtml(canonical)}">
    <meta property="og:type" content="${route.id.startsWith("chapter-") || route.id === "concept-token" ? "article" : "website"}">
    <meta property="og:locale" content="zh_CN">
    <meta property="og:site_name" content="AI 通识">
    <meta property="og:title" content="${escapeHtml(route.title)}">
    <meta property="og:description" content="${escapeHtml(route.description)}">
    <meta property="og:url" content="${escapeHtml(canonical)}">
    <meta property="og:image" content="${escapeHtml(socialImage)}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(route.title)}">
    <meta name="twitter:description" content="${escapeHtml(route.description)}">
    <meta name="twitter:image" content="${escapeHtml(socialImage)}">
    ${route.index ? "" : '<meta name="robots" content="noindex, follow">'}
    <script type="application/ld+json">${JSON.stringify(structuredData(route)).replace(/</g, "\\u003c")}</script>`;

  return source
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escapeHtml(route.description)}">`)
    .replace("</head>", `${extra}\n  </head>`)
    .replace("<body>", `<body data-route="${route.id}">`)
    .replaceAll('href="site-icon.svg"', 'href="/site-icon.svg"')
    .replaceAll('href="apple-touch-icon.png"', 'href="/apple-touch-icon.png"')
    .replaceAll('href="manifest.webmanifest"', 'href="/manifest.webmanifest"')
    .replace(/href="styles\.css\?v=[^"]+"/, `href="/styles.css?v=${release}"`)
    .replace(/src="site-config\.js\?v=[^"]+"/, `src="/site-config.js?v=${release}"`)
    .replace(/src="script\.js\?v=[^"]+"/, `src="/script.js?v=${release}"`)
    .replace("<main class=\"main-layout\">", '<main class="main-layout"><noscript><section class="article-card"><h1>需要启用 JavaScript</h1><p>本站的章节导航和内容渲染需要 JavaScript。你仍可查看 <a href="/sitemap.xml">站点地图</a>，或在浏览器中启用 JavaScript 后继续阅读。</p></section></noscript>');
}

async function copyFile(relative) {
  await fs.copyFile(path.join(root, relative), path.join(dist, relative));
}

async function main() {
  await fs.rm(dist, { recursive: true, force: true });
  await fs.mkdir(dist, { recursive: true });

  const sourceHtml = await fs.readFile(path.join(root, "index.html"), "utf8");
  const sourceScript = await fs.readFile(path.join(root, "script.js"), "utf8");
  const sourceConfig = await fs.readFile(path.join(root, "site-config.js"), "utf8");

  await copyFile("styles.css");
  await copyFile("site-icon.svg");
  await copyFile("apple-touch-icon.png");
  await copyFile("icon-512.png");
  await copyFile("social-card.webp");
  await fs.writeFile(path.join(dist, "script.js"), sourceScript.replaceAll("assets/images/", "/assets/images/").replaceAll(".png\"", ".webp\"").replaceAll(".png'", ".webp'"));
  await fs.writeFile(path.join(dist, "site-config.js"), sourceConfig.replace(config.siteUrl, siteUrl));

  await fs.mkdir(path.join(dist, "assets"), { recursive: true });
  await fs.cp(path.join(root, "assets", "icons"), path.join(dist, "assets", "icons"), { recursive: true });
  await fs.mkdir(path.join(dist, "assets", "images"), { recursive: true });
  const images = (await fs.readdir(path.join(root, "assets", "images"))).filter((file) => file.endsWith(".webp"));
  for (const image of images) {
    await fs.copyFile(path.join(root, "assets", "images", image), path.join(dist, "assets", "images", image));
  }

  for (const route of Object.values(config.routes)) {
    const target = route.path === "/" ? path.join(dist, "index.html") : path.join(dist, route.path, "index.html");
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, renderShell(sourceHtml, route));
  }

  const indexable = Object.values(config.routes).filter((route) => route.index);
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map((route) => `  <url><loc>${escapeHtml(absolute(route.path))}</loc><lastmod>2026-07-10</lastmod></url>`).join("\n")}\n</urlset>\n`;
  await fs.writeFile(path.join(dist, "sitemap.xml"), sitemap);
  await fs.writeFile(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /favorites/\nSitemap: ${siteUrl}/sitemap.xml\n`);
  await fs.writeFile(path.join(dist, "manifest.webmanifest"), JSON.stringify({
    name: "AI 通识", short_name: "AI 通识", lang: "zh-CN", start_url: "/", display: "standalone",
    background_color: "#f5f8ff", theme_color: "#1266f1",
    icons: [{ src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
  }, null, 2));
  await fs.writeFile(path.join(dist, "llms.txt"), `# AI 通识\n\n面向普通读者的中文 AI 深度知识体系，覆盖基础原理、模型平台、应用、风险和学习资源。\n\n- 首页：${siteUrl}/\n- 站点地图：${siteUrl}/sitemap.xml\n- 编辑政策：${siteUrl}/editorial-policy/\n- 纠错反馈：${siteUrl}/corrections/\n`);
  await fs.writeFile(path.join(dist, "404.html"), `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>页面不存在｜AI 通识</title><link rel="icon" href="/site-icon.svg"><link rel="stylesheet" href="/styles.css?v=${release}"></head><body><main class="standalone-error"><span class="eyebrow">404</span><h1>没有找到这个页面</h1><p>链接可能已变更，或地址输入有误。</p><div class="hero-actions"><a class="primary-button" href="/">返回首页</a><a class="ghost-button" href="/sitemap.xml">查看站点地图</a></div></main></body></html>`);

  console.log(`Built ${Object.keys(config.routes).length} routes, ${images.length} optimized images, ${indexable.length} sitemap URLs.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
