import {readFileSync, readdirSync} from "node:fs";
import {gzipSync} from "node:zlib";

for (const variant of ["vanilla", "simpludify"]) {
  const lines = {};
  for (const file of readdirSync(variant + "/src").filter(name => name.endsWith(".ts"))) {
    const text = readFileSync(variant + "/src/" + file, "utf8");
    lines[file] = text.split("\n").filter(line => line.trim()).length;
  }
  const bytes = readdirSync(variant + "/dist").reduce((sum, file) =>
    sum + gzipSync(readFileSync(variant + "/dist/" + file), {level:9}).length, 0);
  console.log(variant, lines, Object.values(lines).reduce((a,b) => a+b,0), bytes);
}
