import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const tmpDir = path.join(root, ".hostinger-export-tmp");
const apiSrc = path.join(root, "src", "app", "api");
const apiBackup = path.join(tmpDir, "api");
const mwSrc = path.join(root, "src", "middleware.ts");
const mwBackup = path.join(tmpDir, "middleware.ts");
const outDir = path.join(root, "out");

function moveIfExists(from, to) {
  if (fs.existsSync(from)) {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.renameSync(from, to);
  }
}

try {
  if (fs.existsSync(outDir)) {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
  fs.mkdirSync(tmpDir, { recursive: true });

  // Next.js static export does not support Route Handlers or Middleware;
  // on Hostinger Traditional Hosting, public/php-api/*.php + public/.htaccess handle them.
  moveIfExists(apiSrc, apiBackup);
  moveIfExists(mwSrc, mwBackup);

  console.log("Building static Hostinger export into ./out ...");
  execSync("npx next build", {
    stdio: "inherit",
    cwd: root,
    env: { ...process.env, HOSTINGER_EXPORT: "1" },
  });

  // Ensure .htaccess is present in out/ root
  const htSrc = path.join(root, "public", ".htaccess");
  const htDst = path.join(outDir, ".htaccess");
  if (fs.existsSync(htSrc) && !fs.existsSync(htDst)) {
    fs.copyFileSync(htSrc, htDst);
  }
  console.log("Hostinger static export completed cleanly in ./out !");
} finally {
  moveIfExists(apiBackup, apiSrc);
  moveIfExists(mwBackup, mwSrc);
  if (fs.existsSync(tmpDir)) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}
