import {execFileSync} from "node:child_process";
import {readFileSync, writeFileSync} from "node:fs";

const compiler = process.argv[2] || process.env.UNIFER;
if (!compiler) throw Error("Supply the path to Unifer's unifer.py or set UNIFER.");
const python = process.env.PYTHON || (process.platform === "win32" ? "py" : "python3");
const generated = execFileSync(python, ["-B", compiler, "--emit-ts", "src/game.uf"], {encoding:"utf8"});
const target = "src/rules.ts";
if (process.argv.includes("--check")) {
  if (generated !== readFileSync(target, "utf8").replaceAll("\r\n", "\n"))
    throw Error("Regenerate src/rules.ts from the Unifer sources.");
} else writeFileSync(target, generated);
