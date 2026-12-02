/** Build the gallery into gallery/dist (static files). `npm run gallery -- --serve` serves it with live rebuilds. */
import { context } from "esbuild";
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("gallery/dist", { recursive: true });
for (const f of ["index.html", "style.css"]) copyFileSync(`gallery/${f}`, `gallery/dist/${f}`);
const ctx = await context({ entryPoints: ["gallery/main.ts"], outfile: "gallery/dist/main.js", bundle: true, format: "esm", target: "es2020", minify: true });
if (process.argv.includes("--serve")) {
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: "gallery/dist", port: 8137 });
  console.log(`gallery on http://localhost:${port}`);
} else {
  await ctx.rebuild();
  await ctx.dispose();
  console.log("built gallery/dist/");
}
