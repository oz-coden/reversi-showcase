import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createProgram} from "../src/rules.ts";

const rules = createProgram();

test("invalid moves preserve identity, valid moves preserve the old board", () => {
  const game = rules.opening();
  const original = rules.snapshot(game);
  assert.deepEqual(original.slice(1), [[19n, 26n, 37n, 44n], 1n, 0n, 2n, 2n, ""]);
  for (const [x, y] of [[0n, 0n], [3n, 3n], [-5n, 3n], [10n, 2n], [2n, 8n], [3n, -1n]])
    assert.equal(rules.play(game, x, y), game);
  assert.throws(() => rules.play(game, 2.5, 3n), TypeError);
  const next = rules.snapshot(rules.play(game, 2n, 3n));
  assert.deepEqual(next.slice(1), [[18n, 20n, 34n], -1n, 0n, 4n, 1n, ""]);
  assert.equal(next[0][27], 1n);
  assert.equal(original[0][27], -1n);
  assert.deepEqual(rules.snapshot(game), original);
});

test("eight directions, unbracketed runs and row boundaries", () => {
  const board = Array(64).fill(0n);
  const directions = [-9, -8, -7, -1, 1, 7, 8, 9];
  for (const d of directions) {
    board[27 + d] = -1n;
    board[27 + 2 * d] = 1n;
  }
  assert.deepEqual(rules.captures(board, 1n, 3n, 3n), directions.map(d => BigInt(27 + d)));
  board.fill(0n);
  board[7] = -1n;
  board[8] = 1n;
  assert.deepEqual(rules.captures(board, 1n, 6n, 0n), []);
});

for (const [name, black, white, winner, passes] of [
  ["elimination", 13n, 0n, "black", []],
  ["repeated-pass", 26n, 38n, "white", [[58, 1n], [59, 1n]]],
  ["draw", 32n, 32n, "draw", [[28, 1n], [58, -1n]]]
]) test(name, () => {
  const moves = readFileSync(new URL("../../../../test-cases/" + name + ".txt", import.meta.url), "utf8").trim();
  let game = rules.opening();
  const skipped = [];
  for (let i = 0; i < moves.length; i += 2) {
    const next = rules.play(game, BigInt(moves.charCodeAt(i) - 97), BigInt(moves[i + 1]) - 1n);
    assert.notEqual(next, game, name + " at " + moves.slice(i, i + 2));
    const [, , , passed, b, w] = rules.snapshot(next);
    if (passed) skipped.push([i / 2 + 1, passed]);
    assert.equal(b + w, BigInt(i / 2 + 5));
    game = next;
  }
  assert.deepEqual(skipped, passes);
  assert.deepEqual(rules.snapshot(game).slice(1), [[], 0n, 0n, black, white, winner]);
  assert.equal(rules.play(game, 0n, 0n), game);
});
