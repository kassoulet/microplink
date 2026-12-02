/** Build dist/: ESM bundles (index + core share one chunk, so there is one AudioContext), the CLI, .d.ts files. */
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { chmodSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

rmSync("dist", { recursive: true, force: true });
await build({
  entryPoints: { index: "src/index.ts", core: "src/core/index.ts" },
  outdir: "dist",
  bundle: true,
  splitting: true,
  format: "esm",
  target: "es2020",
  chunkNames: "chunks/[name]-[hash]",
  legalComments: "none",
});
await build({
  entryPoints: ["src/cli.ts"],
  outfile: "dist/cli.js",
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node18",
});
// The CLI source starts with its own shebang; keep exactly one.
writeFileSync("dist/cli.js", "#!/usr/bin/env node\n" + readFileSync("dist/cli.js", "utf8").replace(/^(#!.*\n)+/, ""));
chmodSync("dist/cli.js", 0o755);
execFileSync(process.platform == "win32" ? "npx.cmd" : "npx", ["tsc", "-p", "tsconfig.build.json"], { stdio: "inherit", shell: process.platform == "win32" });
// tsc keeps .ts specifiers in declarations; consumers need .js.
for (const f of readdirSync("dist", { recursive: true }) as string[])
  if (f.endsWith(".d.ts")) writeFileSync(`dist/${f}`, readFileSync(`dist/${f}`, "utf8").replace(/(from\s+"\.[^"]*)\.ts"/g, '$1.js"'));
console.log("built dist/");
