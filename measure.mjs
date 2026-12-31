import {readFileSync} from "node:fs";
import {join} from "node:path";

const root = join(import.meta.dirname, "implementations");
const roles = ["Cell", "Board", "Game", "CellView", "BoardView", "GameView", "Main"];
const kebab = role => role.replace("View", "-view").toLowerCase();
const lines = text => text.split("\n").filter(line => line.trim()).length;

function measure(directory, source, tests, html = false) {
  const read = file => readFileSync(join(root, directory, file), "utf8").replaceAll("\r\n", "\n");
  const files = Object.fromEntries(roles.map(role => [role, read(source(role))]));
  let test = tests.map(read).join("\n");
  if (directory === "racket/gui") {
    // The final form in game.rkt contains its unit tests.
    const start = files.Game.indexOf("\n(module+ test");
    if (start < 0) throw new Error("Check the test boundary in game.rkt");
    test += files.Game.slice(start);
    files.Game = files.Game.slice(0, start);
  }
  const program = Object.values(files).join("\n");
  const page = html ? read("index.html") : "";
  const total = program + "\n" + page;
  return {
    ...Object.fromEntries(roles.map(role => [role, lines(files[role])])),
    source: lines(program), html: lines(page), total: lines(total),
    characters: Array.from(total.replace(/\s/gu, "")).length, tests: lines(test)
  };
}

const web = variant => measure("typescript/" + variant, role => "src/" + kebab(role) + ".ts", ["test/game.mjs"], true);
console.table({
  Racket: measure("racket/gui", role => kebab(role) + ".rkt", ["test-games.rkt", "gui-smoke-test.rkt"]),
  Java: measure("java/swing", role => "src/com/oz_coden/reversi_game_sample/" + role + ".java",
    ["test/GameTest.java", "test/SwingTest.java", "test/TestGames.java"]),
  Canvas: web("vanilla"),
  Simpludify: web("simpludify"),
  Unifer: measure("unifer/canvas", role => "src/" + kebab(role) +
    (["Cell", "Board", "Game"].includes(role) ? ".uf" : ".ts"), ["test/game.mjs"], true)
});
