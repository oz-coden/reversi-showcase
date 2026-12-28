import {build, context} from "esbuild";
import {mkdir, copyFile} from "node:fs/promises";

await mkdir("dist", {recursive:true});
await copyFile("index.html","dist/index.html");
const options = {entryPoints:["src/main.ts"],bundle:true,minify:true,format:"esm",target:"es2023",outdir:"dist"};
if (process.argv.includes("--serve")) {
  const ctx = await context(options);
  const {port} = await ctx.serve({servedir:"dist",host:"127.0.0.1"});
  console.log("http://127.0.0.1:" + port);
} else await build(options);
