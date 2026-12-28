import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {Game} from "../src/game.ts";

test("illegal moves preserve the opening", () => {
  const game = new Game();
  for (const [x,y] of [[0,0],[3,3],[-1,2],[8,2],[2.5,3]]) assert.equal(game.play(x,y),false);
  assert.deepEqual(game.board.score(),{black:2,white:2});
  assert.equal(game.turn,"black");
  assert.equal(game.play(2,3),true);
  assert.deepEqual(game.board.score(),{black:4,white:1});
});

for (const [name,black,white,winner,passes] of [
  ["elimination",13,0,"black",[]],
  ["repeated-pass",26,38,"white",[[58,"black"],[59,"black"]]],
  ["draw",32,32,"draw",[[28,"black"],[58,"white"]]]
]) test(name, () => {
  const moves = readFileSync(new URL("../../../../test-cases/"+name+".txt",import.meta.url),"utf8").trim();
  const game = new Game();
  const skipped = [];
  for (let i=0; i<moves.length; i+=2) {
    assert.ok(game.play(moves.charCodeAt(i)-97,Number(moves[i+1])-1));
    if (game.passed) skipped.push([i/2+1,game.passed]);
  }
  assert.deepEqual(skipped,passes);
  assert.deepEqual(game.board.score(),{black,white});
  assert.equal(game.winner(),winner);
  assert.equal(game.play(0,0),false);
});
