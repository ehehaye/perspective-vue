#!/usr/bin/env node
// 把 node_modules 中的 @perspective-dev 运行时文件复制到 public/libs/@perspective-dev
// 版本由 package.json 的 devDependencies 锁定，升级后重新执行 pnpm run sync 即可
//
// 两套配置（见 package.json scripts）：
//   pnpm run sync            关闭 source map：去掉 JS 末尾的 sourceMappingURL 注释（默认）
//   pnpm run sync:sourcemap  启用 source map：保留注释并复制对应的 .map 文件

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const src = path.join(root, "node_modules/@perspective-dev");
const dest = path.join(root, "public/libs/@perspective-dev");
const withSourceMap = process.argv.includes("--sourcemap");

// 运行时实际会加载的文件（自定义文案 intl/custom.css、en.css 不在此列，不受影响）
const FILES = [
  "client/dist/cdn/perspective.js",
  "client/dist/wasm/perspective-js.wasm",
  "client/dist/wasm/perspective-migrate.wasm", // 5.0.0 没有，存在才复制
  "server/dist/wasm/perspective-server.wasm",
  "server/dist/wasm/perspective-server.memory64.wasm",
  "viewer/dist/cdn/perspective-viewer.js",
  "viewer/dist/wasm/perspective-viewer.wasm",
  "viewer/dist/css/pro.css",
  "viewer-charts/dist/cdn/perspective-viewer-charts.js",
  "viewer-datagrid/dist/cdn/perspective-viewer-datagrid.js",
];

for (const file of FILES) {
  const from = path.join(src, file);
  if (!fs.existsSync(from)) continue;
  const to = path.join(dest, file);
  fs.mkdirSync(path.dirname(to), { recursive: true });

  if (file.endsWith(".js")) {
    let code = fs.readFileSync(from, "utf8");
    if (withSourceMap) {
      if (fs.existsSync(from + ".map")) fs.copyFileSync(from + ".map", to + ".map");
    } else {
      code = code.replace(/\n?\/\/# sourceMappingURL=[^\n]*\n?$/, "");
      fs.rmSync(to + ".map", { force: true }); // 清理之前启用 sourcemap 时留下的 .map
    }
    fs.writeFileSync(to, code);
  } else {
    fs.copyFileSync(from, to);
  }
  console.log(`copied ${file}`);
}

const pkg = JSON.parse(fs.readFileSync(path.join(src, "client/package.json"), "utf8"));
fs.writeFileSync(path.join(dest, "version"), pkg.version);
console.log(`version: ${pkg.version} (sourcemap: ${withSourceMap ? "on" : "off"})`);
