const fs = require("node:fs/promises");
const path = require("node:path");
const sharp = require("sharp");

const root = path.resolve(__dirname, "..");
const imageDir = path.join(root, "assets", "images");

async function main() {
  const files = (await fs.readdir(imageDir)).filter((file) => file.endsWith(".png"));
  for (const file of files) {
    const source = path.join(imageDir, file);
    const target = path.join(imageDir, file.replace(/\.png$/, ".webp"));
    await sharp(source).webp({ quality: 84, effort: 6 }).toFile(target);
  }

  const icon = path.join(root, "site-icon.svg");
  await sharp(icon).resize(180, 180).png().toFile(path.join(root, "apple-touch-icon.png"));
  await sharp(icon).resize(512, 512).png().toFile(path.join(root, "icon-512.png"));
  await sharp(path.join(imageDir, "ai-tongshi-wire-brain.png"))
    .resize(1200, 630, { fit: "cover", position: "centre" })
    .webp({ quality: 86, effort: 6 })
    .toFile(path.join(root, "social-card.webp"));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
