import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";
import {gzipSync} from "node:zlib";

for (const variant of ["vanilla", "simpludify"]) {
  const dir = join(import.meta.dirname, variant);
  const lines = {};
  for (const file of readdirSync(join(dir, "src")).filter(name => name.endsWith(".ts"))) {
    const text = readFileSync(join(dir, "src", file), "utf8");
    lines[file] = text.split("\n").filter(line => line.trim()).length;
  }
  console.log(variant, lines, Object.values(lines).reduce((a, b) => a + b, 0));
  const assets = {};
  const total = {bytes: 0, gzip: 0};
  const files = ["index.html", "main.js"];
  if (variant === "simpludify") files.push("main.css");
  for (const file of files) {
    const data = readFileSync(join(dir, "dist", file));
    const gzip = gzipSync(data, {level: 9}).length;
    assets[file] = {bytes: data.length, gzip};
    total.bytes += data.length;
    total.gzip += gzip;
  }
  console.table({...assets, total});
}
