// Generated from unifer.web/1. Importing this module does not run main.

declare const classBrand: unique symbol;
type Instance<K extends string = string> = {readonly [classBrand]: K};
type Layout = {kind: string, slots: readonly unknown[]};
const instances = new WeakMap<object, Layout>();
function instance(kind: string, slots: unknown[]): Instance {
  const value = Object.freeze(Object.create(null));
  instances.set(value, {kind, slots: Object.freeze(slots)});
  return value;
}
function layout(value: Instance) {
  const stored = instances.get(value);
  if (!stored) throw new TypeError("InvalidArguments");
  return stored;
}
function requireKind(value: Instance, allowed: string[]) {
  if (!allowed.includes(layout(value).kind)) throw new TypeError("InvalidArguments");
}
function slot<T>(value: Instance, at: number): T {
  return layout(value).slots[at] as T;
}
function replaceFields(value: Instance, edits: [number, unknown][]) {
  const stored = layout(value);
  const next = stored.slots.slice();
  for (const [i, v] of edits) next[i] = v;
  return instance(stored.kind, next);
}
function dispatch<T>(value: Instance, methods: Record<string, () => T>): T {
  const method = methods[layout(value).kind];
  if (!method) throw new Error("MissingMethod");
  return method();
}

function quoteText(s: string) {
  const q = s.includes("'") && !s.includes('"') ? '"' : "'";
  let out = q;
  for (const c of s) {
    if (c === q || c === "\\") out += "\\" + c;
    else if (c === "\n") out += "\\n";
    else if (c === "\r") out += "\\r";
    else if (c === "\t") out += "\\t";
    else if (c !== " " && /[\p{C}\p{Z}]/u.test(c)) {
      const n = c.codePointAt(0) ?? 0;
      const width = n < 256 ? 2 : n < 65536 ? 4 : 8;
      out += (width === 2 ? "\\x" : width === 4 ? "\\u" : "\\U") + n.toString(16).padStart(width, "0");
    } else out += c;
  }
  return out + q;
}
type Option<T> = {readonly tag: "None"} | {readonly tag: "Some", readonly value: T};
type Shape = string | Shape[];
function some<T>(value: T): Option<T> {
  return Object.freeze({tag: "Some", value});
}
function none(): {readonly tag: "None"} {
  return Object.freeze({tag: "None"});
}
function unwrap<T>(x: Option<T>): T {
  if (x.tag !== "Some") throw new Error("MissingValue");
  return x.value;
}
function fallback<T>(x: Option<T>, other: T): T {
  return x.tag === "Some" ? x.value : other;
}
function lookup<K, V>(m: ReadonlyMap<K, V>, key: K): Option<V> {
  const value = m.get(key);
  return value === undefined ? none() : some(value);
}
function withoutKey<K, V>(m: ReadonlyMap<K, V>, key: K) {
  const result = new Map(m);
  result.delete(key);
  return result;
}
function withoutItem<T>(s: ReadonlySet<T>, item: T) {
  const result = new Set(s);
  result.delete(item);
  return result;
}
const tuples = new WeakSet<object>();
function tuple<T extends unknown[]>(...items: T) {
  tuples.add(items);
  return Object.freeze(items);
}
function partition<T>(xs: readonly T[], predicate: (x: T) => boolean) {
  const yes: T[] = [], no: T[] = [];
  for (const x of xs) (predicate(x) ? yes : no).push(x);
  return tuple(Object.freeze(yes), Object.freeze(no));
}
function findItem<T>(xs: readonly T[], predicate: (x: T) => boolean): Option<T> {
  for (const x of xs) if (predicate(x)) return some(x);
  return none();
}
function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a && b && typeof a === "object" && typeof b === "object") {
    const x = instances.get(a), y = instances.get(b);
    if (x || y) return !!x && !!y && x.kind === y.kind && same(x.slots, y.slots);
  }
  if (a instanceof Map && b instanceof Map) {
    if (a.size !== b.size) return false;
    for (const [k, v] of a) if (!b.has(k) || !same(v, b.get(k))) return false;
    return true;
  }
  if (a instanceof Set && b instanceof Set) {
    if (a.size !== b.size) return false;
    for (const x of a) if (!b.has(x)) return false;
    return true;
  }
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (a && b && typeof a === "object" && typeof b === "object" && "tag" in a && "tag" in b)
    return a.tag === b.tag && (a.tag === "None" || ("value" in a && "value" in b && same(a.value, b.value)));
  return false;
}
function inputValue(v: unknown, shape: Shape): unknown {
  if (typeof shape === "string") {
    if (typeof v === shape) return v;
    if (shape === "None" && v && typeof v === "object" && "tag" in v && v.tag === "None") return none();
  } else {
    const [kind, ...args] = shape;
    if (kind === "Map" && v instanceof Map) {
      const out = new Map();
      for (const [k, x] of v) out.set(inputValue(k, args[0]), inputValue(x, args[1]));
      return out;
    }
    if (kind === "Set" && v instanceof Set) return new Set(Array.from(v, x => inputValue(x, args[0])));
    if (kind === "Option" && v && typeof v === "object" && "tag" in v) {
      if (v.tag === "None") return none();
      if (v.tag === "Some" && "value" in v) return some(inputValue(v.value, args[0]));
    }
    if (kind === "Array" && Array.isArray(v)) return Object.freeze(Array.from(v, x => inputValue(x, args[0])));
    if (kind === "Tuple" && Array.isArray(v) && v.length === args.length)
      return tuple(...args.map((arg, i) => inputValue(v[i], arg)));
  }
  throw new TypeError("InvalidArguments");
}
function checked<T>(v: T, shape: Shape): T {
  return inputValue(v, shape) as T;
}
function showItem(v: unknown): string {
  return typeof v === "string" ? quoteText(v) : formatValue(v);
}
export function formatValue(v: unknown): string {
  if (v && typeof v === "object") {
    const stored = instances.get(v);
    if (stored) return "<" + stored.kind.slice(1).split("<", 1)[0] + ">";
  }
  if (v instanceof Map)
    return "Map{" + Array.from(v, ([k, x]) => showItem(k) + ": " + showItem(x)).join(", ") + "}";
  if (v instanceof Set) return "Set{" + Array.from(v, showItem).join(", ") + "}";
  if (Array.isArray(v)) {
    if (tuples.has(v)) return "(" + v.map(formatValue).join(", ") + ")";
    return "[" + v.map(showItem).join(", ") + "]";
  }
  if (v && typeof v === "object" && "tag" in v) {
    if (v.tag === "Some" && "value" in v) return "Some(" + formatValue(v.value) + ")";
    if (v.tag === "None") return "None";
  }
  return String(v);
}
function formatText(s: string, ...args: unknown[]) {
  return s.replace(/\{\{|\}\}|\{([0-9]+)\}|[{}]/g, (m: string, i: string) => {
    if (m === "{{" || m === "}}") return m[0];
    if (i === undefined || Number(i) >= args.length) throw new Error("FormatError");
    return formatValue(args[Number(i)]);
  });
}
function element<T>(a: readonly T[], i: bigint) {
  const k = i < 0n ? BigInt(a.length) + i : i;
  if (k < 0n || k >= BigInt(a.length)) throw new Error("IndexOutOfBounds");
  return a[Number(k)];
}
function substring(s: string, i: bigint, j: bigint) {
  const a = [...s];
  if (i < 0n || i > j || j > BigInt(a.length)) throw new Error("IndexOutOfBounds");
  return a.slice(Number(i), Number(j)).join("");
}
function splitLines(s: string) {
  const a = s.split(/\r\n|[\n\r\v\f\x1c-\x1e\x85\u2028\u2029]/);
  if (!a[a.length - 1]) a.pop();
  return a;
}
function position(s: string, sub: string) {
  const i = s.indexOf(sub);
  return i < 0 ? -1n : BigInt([...s.slice(0, i)].length);
}
function replaceText(s: string, from: string, to: string) {
  if (from) return s.split(from).join(to);
  return s ? to + [...s].join(to) + to : to;
}
function compareText(a: string, b: string) {
  const x = [...a], y = [...b];
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    if (x[i] !== y[i]) return (x[i].codePointAt(0) ?? 0) - (y[i].codePointAt(0) ?? 0);
  }
  return x.length - y.length;
}
function prefix<T>(a: readonly T[], keep: (v: T) => boolean, drop: boolean) {
  let n = 0;
  while (n < a.length && keep(a[n])) n++;
  return drop ? a.slice(n) : a.slice(0, n);
}
function scan<T, U>(a: readonly T[], seed: U, step: (acc: U, x: T) => U) {
  const out: U[] = [seed];
  for (const x of a) out.push(step(out[out.length - 1], x));
  return out;
}

export function createProgram(write: (line: string) => void = line => console.log(line)) {
  function remainder(a: bigint, b: bigint): bigint {
    if (b === 0n) throw new Error("DivisionByZero");
    const r = a % b;
    return r < 0n ? r + (b < 0n ? -b : b) : r;
  }
  function quotient(a: bigint, b: bigint): bigint {
    return (a - remainder(a, b)) / b;
  }

  function f0(depth: number, r0: bigint, r1: bigint): boolean {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r2!: bigint;
    let r3!: bigint;
    let r4!: boolean;
    let r5!: bigint;
    let r6!: boolean;
    let r7!: bigint;
    let r8!: bigint;
    let r9!: boolean;
    let r10!: bigint;
    let pc = 0;
    for (;;) {
      switch (pc) {
        case 0:
          r2 = BigInt("0");
          r3 = r0;
          r4 = r2 <= r3;
          pc = r4 ? 4 : 6; continue;
        case 4:
          r5 = BigInt("8");
          r4 = r3 < r5;
          pc = 6; continue;
        case 6:
          r6 = r4;
          pc = r6 ? 8 : 15; continue;
        case 8:
          r7 = BigInt("0");
          r8 = r1;
          r9 = r7 <= r8;
          pc = r9 ? 12 : 14; continue;
        case 12:
          r10 = BigInt("8");
          r9 = r8 < r10;
          pc = 14; continue;
        case 14:
          r6 = r9;
          pc = 15; continue;
        case 15:
          return r6;
        default: throw new Error("InvalidBlock");
      }
    }
  }

  function f1(depth: number, r0: bigint, r1: bigint): bigint {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r2!: bigint;
    let r3!: bigint;
    let r4!: bigint;
    let r5!: bigint;
    let r6!: bigint;
    r2 = BigInt("8");
    r3 = r1;
    r4 = r2 * r3;
    r5 = r0;
    r6 = r4 + r5;
    return r6;
  }

  function f2(depth: number, r0: bigint): bigint {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r1!: bigint;
    let r2!: bigint;
    r1 = r0;
    r2 = -r1;
    return r2;
  }

  function f3(depth: number, r0: bigint): bigint {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r1!: bigint;
    let r2!: bigint;
    let r3!: boolean;
    let r4!: boolean;
    let r5!: bigint;
    let r6!: bigint;
    let r7!: boolean;
    let r8!: bigint;
    let r9!: bigint;
    let r10!: bigint;
    let r11!: bigint;
    let r12!: boolean;
    let r13!: boolean;
    let r14!: bigint;
    let r15!: bigint;
    let r16!: boolean;
    let r17!: bigint;
    let r18!: bigint;
    let r19!: bigint;
    let r20!: bigint;
    let pc = 0;
    for (;;) {
      switch (pc) {
        case 0:
          r1 = r0;
          r2 = BigInt("28");
          r3 = r1 === r2;
          r4 = r3;
          pc = r4 ? 9 : 5; continue;
        case 5:
          r5 = r0;
          r6 = BigInt("35");
          r7 = r5 === r6;
          r4 = r7;
          pc = 9; continue;
        case 9:
          pc = r4 ? 10 : 13; continue;
        case 10:
          r8 = BigInt("1");
          r9 = r8;
          pc = 30; continue;
        case 13:
          r10 = r0;
          r11 = BigInt("27");
          r12 = r10 === r11;
          r13 = r12;
          pc = r13 ? 22 : 18; continue;
        case 18:
          r14 = r0;
          r15 = BigInt("36");
          r16 = r14 === r15;
          r13 = r16;
          pc = 22; continue;
        case 22:
          pc = r13 ? 23 : 27; continue;
        case 23:
          r17 = BigInt("1");
          r18 = -r17;
          r19 = r18;
          pc = 29; continue;
        case 27:
          r20 = BigInt("0");
          r19 = r20;
          pc = 29; continue;
        case 29:
          r9 = r19;
          pc = 30; continue;
        case 30:
          return r9;
        default: throw new Error("InvalidBlock");
      }
    }
  }

  function f4(depth: number): readonly bigint[] {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r0!: readonly bigint[];
    let r1!: readonly bigint[];
    let r2!: readonly bigint[];
    r0 = [];
    r1 = r0;
    r2 = r1;
    return r2;
  }

  function f5(depth: number): readonly bigint[] {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r0!: bigint;
    let r1!: bigint;
    let r2!: bigint;
    let r3!: bigint;
    let r4!: bigint;
    let r5!: bigint;
    let r6!: bigint;
    let r7!: bigint;
    let r8!: readonly bigint[];
    let r9!: readonly bigint[];
    r0 = BigInt("0");
    r1 = BigInt("1");
    r2 = BigInt("2");
    r3 = BigInt("3");
    r4 = BigInt("4");
    r5 = BigInt("5");
    r6 = BigInt("6");
    r7 = BigInt("7");
    r8 = [r0, r1, r2, r3, r4, r5, r6, r7];
    r9 = r8;
    return r9;
  }

  function f6(depth: number): readonly bigint[] {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r0!: readonly bigint[];
    let r1!: readonly bigint[];
    let r2!: readonly bigint[];
    r0 = f5(depth + 1);
    r1 = r0.flatMap((x) => f20(depth + 1, x));
    r2 = r1;
    return r2;
  }

  function f7(depth: number, r0: readonly bigint[], r1: bigint, r2: bigint, r3: bigint, r4: bigint, r5: bigint, r6: readonly bigint[]): readonly bigint[] {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r7!: bigint;
    let r8!: bigint;
    let r9!: boolean;
    let r10!: boolean;
    let r11!: readonly bigint[];
    let r12!: readonly bigint[];
    let r13!: readonly bigint[];
    let r14!: readonly bigint[];
    let r15!: bigint;
    let r16!: bigint;
    let r17!: bigint;
    let r18!: bigint;
    let r19!: bigint;
    let r20!: boolean;
    let r21!: readonly bigint[];
    let r22!: readonly bigint[];
    let r23!: readonly bigint[];
    let r24!: bigint;
    let r25!: bigint;
    let r26!: bigint;
    let r27!: bigint;
    let r28!: bigint;
    let r29!: boolean;
    let r30!: readonly bigint[];
    let r31!: readonly bigint[];
    let r32!: readonly bigint[];
    let r33!: readonly bigint[];
    let r34!: bigint;
    let r35!: bigint;
    let r36!: bigint;
    let r37!: bigint;
    let r38!: bigint;
    let r39!: bigint;
    let r40!: bigint;
    let r41!: bigint;
    let r42!: bigint;
    let r43!: readonly bigint[];
    let r44!: readonly bigint[];
    let r45!: bigint;
    let r46!: bigint;
    let r47!: bigint;
    let r48!: readonly bigint[];
    let r49!: readonly bigint[];
    let r50!: readonly bigint[];
    let r51!: readonly bigint[];
    let r52!: readonly bigint[];
    let r53!: readonly bigint[];
    let r54!: readonly bigint[];
    let pc = 0;
    for (;;) {
      switch (pc) {
        case 0:
          r7 = r2;
          r8 = r3;
          r9 = f0(depth + 1, r7, r8);
          r10 = !r9;
          pc = r10 ? 5 : 9; continue;
        case 5:
          r11 = f4(depth + 1);
          r12 = r11;
          r13 = r12;
          pc = 56; continue;
        case 9:
          r14 = r0;
          r15 = r2;
          r16 = r3;
          r17 = f1(depth + 1, r15, r16);
          r18 = element(r14, r17);
          r19 = r1;
          r20 = r18 === r19;
          pc = r20 ? 17 : 20; continue;
        case 17:
          r21 = r6;
          r22 = r21;
          pc = 54; continue;
        case 20:
          r23 = r0;
          r24 = r2;
          r25 = r3;
          r26 = f1(depth + 1, r24, r25);
          r27 = element(r23, r26);
          r28 = BigInt("0");
          r29 = r27 === r28;
          pc = r29 ? 28 : 32; continue;
        case 28:
          r30 = f4(depth + 1);
          r31 = r30;
          r32 = r31;
          pc = 52; continue;
        case 32:
          r33 = r0;
          r34 = r1;
          r35 = r2;
          r36 = r4;
          r37 = r35 + r36;
          r38 = r3;
          r39 = r5;
          r40 = r38 + r39;
          r41 = r4;
          r42 = r5;
          r43 = r6;
          r44 = r43;
          r45 = r2;
          r46 = r3;
          r47 = f1(depth + 1, r45, r46);
          r48 = [...r44, r47];
          r49 = r48;
          r50 = f7(depth + 1, r33, r34, r37, r40, r41, r42, r49);
          r51 = r50;
          r32 = r51;
          pc = 52; continue;
        case 52:
          r52 = r32;
          r22 = r52;
          pc = 54; continue;
        case 54:
          r53 = r22;
          r13 = r53;
          pc = 56; continue;
        case 56:
          r54 = r13;
          return r54;
        default: throw new Error("InvalidBlock");
      }
    }
  }

  function f8(depth: number, r0: readonly bigint[], r1: bigint, r2: bigint, r3: bigint, r4: bigint): readonly bigint[] {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r5!: bigint;
    let r6!: bigint;
    let r7!: bigint;
    let r8!: bigint;
    let r9!: bigint;
    let r10!: bigint;
    let r11!: bigint;
    let r12!: bigint;
    let r13!: bigint;
    let r14!: bigint;
    let r15!: readonly bigint[];
    let r16!: bigint;
    let r17!: bigint;
    let r18!: bigint;
    let r19!: bigint;
    let r20!: bigint;
    let r21!: bigint;
    let r22!: bigint;
    let r23!: bigint;
    let r24!: bigint;
    let r25!: readonly bigint[];
    let r26!: readonly bigint[];
    let r27!: readonly bigint[];
    let r28!: readonly bigint[];
    r5 = r4;
    r6 = BigInt("3");
    r7 = remainder(r5, r6);
    r8 = BigInt("1");
    r9 = r7 - r8;
    r10 = r4;
    r11 = BigInt("3");
    r12 = quotient(r10, r11);
    r13 = BigInt("1");
    r14 = r12 - r13;
    r15 = r0;
    r16 = r1;
    r17 = r2;
    r18 = r9;
    r19 = r17 + r18;
    r20 = r3;
    r21 = r14;
    r22 = r20 + r21;
    r23 = r9;
    r24 = r14;
    r25 = f4(depth + 1);
    r26 = r25;
    r27 = f7(depth + 1, r15, r16, r19, r22, r23, r24, r26);
    r28 = r27;
    return r28;
  }

  function f9(depth: number, r0: readonly bigint[], r1: bigint, r2: bigint, r3: bigint): readonly bigint[] {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r4!: bigint;
    let r5!: bigint;
    let r6!: boolean;
    let r7!: boolean;
    let r8!: boolean;
    let r9!: readonly bigint[];
    let r10!: bigint;
    let r11!: bigint;
    let r12!: bigint;
    let r13!: bigint;
    let r14!: bigint;
    let r15!: boolean;
    let r16!: readonly bigint[];
    let r17!: readonly bigint[];
    let r18!: readonly bigint[];
    let r19!: bigint;
    let r20!: bigint;
    let r21!: bigint;
    let r22!: bigint;
    let r23!: bigint;
    let r24!: bigint;
    let r25!: bigint;
    let r26!: bigint;
    let r27!: readonly bigint[];
    let r28!: readonly bigint[];
    let r29!: readonly bigint[];
    let r30!: readonly bigint[];
    let r31!: readonly bigint[];
    let pc = 0;
    for (;;) {
      switch (pc) {
        case 0:
          r4 = r2;
          r5 = r3;
          r6 = f0(depth + 1, r4, r5);
          r7 = !r6;
          r8 = r7;
          pc = r8 ? 14 : 6; continue;
        case 6:
          r9 = r0;
          r10 = r2;
          r11 = r3;
          r12 = f1(depth + 1, r10, r11);
          r13 = element(r9, r12);
          r14 = BigInt("0");
          r15 = r13 !== r14;
          r8 = r15;
          pc = 14; continue;
        case 14:
          pc = r8 ? 15 : 19; continue;
        case 15:
          r16 = f4(depth + 1);
          r17 = r16;
          r18 = r17;
          pc = 32; continue;
        case 19:
          r19 = BigInt("0");
          r20 = BigInt("1");
          r21 = BigInt("2");
          r22 = BigInt("3");
          r23 = BigInt("5");
          r24 = BigInt("6");
          r25 = BigInt("7");
          r26 = BigInt("8");
          r27 = [r19, r20, r21, r22, r23, r24, r25, r26];
          r28 = r27;
          r29 = r28.flatMap((x) => f21(depth + 1, x, r0, r1, r2, r3));
          r30 = r29;
          r18 = r30;
          pc = 32; continue;
        case 32:
          r31 = r18;
          return r31;
        default: throw new Error("InvalidBlock");
      }
    }
  }

  function f10(depth: number, r0: readonly bigint[], r1: bigint): readonly bigint[] {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r2!: readonly bigint[];
    let r3!: readonly bigint[];
    let r4!: readonly bigint[];
    let r5!: readonly bigint[];
    r2 = r0;
    r3 = r2.map((x, i) => f22(depth + 1, BigInt(i), x));
    r4 = r3.filter((x) => f24(depth + 1, x, r0, r1));
    r5 = r4;
    return r5;
  }

  function f11(depth: number, r0: readonly bigint[], r1: bigint, r2: bigint, r3: readonly bigint[]): readonly bigint[] {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r4!: readonly bigint[];
    let r5!: readonly bigint[];
    let r6!: readonly bigint[];
    r4 = r0;
    r5 = r4.map((x, i) => f26(depth + 1, BigInt(i), x, r1, r2, r3));
    r6 = r5;
    return r6;
  }

  function f12(depth: number): Instance {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r0!: readonly bigint[];
    let r1!: readonly bigint[];
    let r2!: readonly bigint[];
    let r3!: bigint;
    let r4!: readonly bigint[];
    let r5!: bigint;
    let r6!: readonly bigint[];
    let r7!: readonly bigint[];
    let r8!: bigint;
    let r9!: Instance;
    r0 = f6(depth + 1);
    r1 = r0;
    r2 = r1;
    r3 = BigInt("1");
    r4 = r1;
    r5 = BigInt("1");
    r6 = f10(depth + 1, r4, r5);
    r7 = r6;
    r8 = BigInt("0");
    r9 = instance("@Game", [r2, r3, r7, r8]);
    return r9;
  }

  function f13(depth: number, r0: readonly bigint[], r1: bigint): Instance {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r2!: bigint;
    let r3!: bigint;
    let r4!: readonly bigint[];
    let r5!: bigint;
    let r6!: readonly bigint[];
    let r7!: readonly bigint[];
    let r8!: readonly bigint[];
    let r9!: boolean;
    let r10!: readonly bigint[];
    let r11!: bigint;
    let r12!: readonly bigint[];
    let r13!: bigint;
    let r14!: Instance;
    let r15!: Instance;
    let r16!: readonly bigint[];
    let r17!: bigint;
    let r18!: Instance;
    let pc = 0;
    for (;;) {
      switch (pc) {
        case 0:
          r2 = r1;
          r3 = f2(depth + 1, r2);
          r4 = r0;
          r5 = r3;
          r6 = f10(depth + 1, r4, r5);
          r7 = r6;
          r8 = r7;
          r9 = r8.some((x) => f27(depth + 1, x));
          pc = r9 ? 9 : 16; continue;
        case 9:
          r10 = r0;
          r11 = r3;
          r12 = r7;
          r13 = BigInt("0");
          r14 = instance("@Game", [r10, r11, r12, r13]);
          r15 = r14;
          pc = 20; continue;
        case 16:
          r16 = r0;
          r17 = r1;
          r18 = f14(depth + 1, r16, r17);
          r15 = r18;
          pc = 20; continue;
        case 20:
          return r15;
        default: throw new Error("InvalidBlock");
      }
    }
  }

  function f14(depth: number, r0: readonly bigint[], r1: bigint): Instance {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r2!: readonly bigint[];
    let r3!: bigint;
    let r4!: readonly bigint[];
    let r5!: readonly bigint[];
    let r6!: readonly bigint[];
    let r7!: boolean;
    let r8!: readonly bigint[];
    let r9!: bigint;
    let r10!: readonly bigint[];
    let r11!: bigint;
    let r12!: bigint;
    let r13!: Instance;
    let r14!: Instance;
    let r15!: readonly bigint[];
    let r16!: bigint;
    let r17!: readonly bigint[];
    let r18!: bigint;
    let r19!: Instance;
    let pc = 0;
    for (;;) {
      switch (pc) {
        case 0:
          r2 = r0;
          r3 = r1;
          r4 = f10(depth + 1, r2, r3);
          r5 = r4;
          r6 = r5;
          r7 = r6.some((x) => f28(depth + 1, x));
          pc = r7 ? 7 : 15; continue;
        case 7:
          r8 = r0;
          r9 = r1;
          r10 = r5;
          r11 = r1;
          r12 = f2(depth + 1, r11);
          r13 = instance("@Game", [r8, r9, r10, r12]);
          r14 = r13;
          pc = 21; continue;
        case 15:
          r15 = r0;
          r16 = BigInt("0");
          r17 = r5;
          r18 = BigInt("0");
          r19 = instance("@Game", [r15, r16, r17, r18]);
          r14 = r19;
          pc = 21; continue;
        case 21:
          return r14;
        default: throw new Error("InvalidBlock");
      }
    }
  }

  function f15(depth: number, r0: Instance, r1: bigint, r2: bigint): Instance {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r3!: bigint;
    let r4!: bigint;
    let r5!: bigint;
    let r6!: bigint;
    let r7!: bigint;
    let r8!: boolean;
    let r9!: boolean;
    let r10!: Instance;
    let r11!: readonly bigint[];
    let r12!: boolean;
    let r13!: Instance;
    let r14!: readonly bigint[];
    let r15!: readonly bigint[];
    let r16!: Instance;
    let r17!: bigint;
    let r18!: bigint;
    let r19!: Instance;
    let r20!: readonly bigint[];
    let r21!: readonly bigint[];
    let r22!: Instance;
    let r23!: bigint;
    let r24!: bigint;
    let r25!: bigint;
    let r26!: readonly bigint[];
    let r27!: readonly bigint[];
    let r28!: readonly bigint[];
    let r29!: readonly bigint[];
    let r30!: Instance;
    let r31!: bigint;
    let r32!: Instance;
    let r33!: Instance;
    let r34!: Instance;
    let pc = 0;
    for (;;) {
      switch (pc) {
        case 0:
          r3 = r1;
          r4 = r2;
          r5 = f1(depth + 1, r3, r4);
          r6 = r1;
          r7 = r2;
          r8 = f0(depth + 1, r6, r7);
          r9 = r8;
          pc = r9 ? 8 : 12; continue;
        case 8:
          r10 = r0;
          r11 = slot(r10, 2);
          r12 = r11.some((x) => f29(depth + 1, x, r5));
          r9 = r12;
          pc = 12; continue;
        case 12:
          pc = r9 ? 13 : 35; continue;
        case 13:
          r13 = r0;
          r14 = slot(r13, 0);
          r15 = r14;
          r16 = r0;
          r17 = slot(r16, 1);
          r18 = r5;
          r19 = r0;
          r20 = slot(r19, 0);
          r21 = r20;
          r22 = r0;
          r23 = slot(r22, 1);
          r24 = r1;
          r25 = r2;
          r26 = f9(depth + 1, r21, r23, r24, r25);
          r27 = r26;
          r28 = f11(depth + 1, r15, r17, r18, r27);
          r29 = r28;
          r30 = r0;
          r31 = slot(r30, 1);
          r32 = f13(depth + 1, r29, r31);
          r33 = r32;
          pc = 37; continue;
        case 35:
          r34 = r0;
          r33 = r34;
          pc = 37; continue;
        case 37:
          return r33;
        default: throw new Error("InvalidBlock");
      }
    }
  }

  function f16(depth: number, r0: bigint, r1: bigint): string {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r2!: bigint;
    let r3!: bigint;
    let r4!: boolean;
    let r5!: string;
    let r6!: string;
    let r7!: bigint;
    let r8!: bigint;
    let r9!: boolean;
    let r10!: string;
    let r11!: string;
    let r12!: string;
    let pc = 0;
    for (;;) {
      switch (pc) {
        case 0:
          r2 = r0;
          r3 = r1;
          r4 = r2 === r3;
          pc = r4 ? 4 : 7; continue;
        case 4:
          r5 = "draw";
          r6 = r5;
          pc = 17; continue;
        case 7:
          r7 = r0;
          r8 = r1;
          r9 = r7 > r8;
          pc = r9 ? 11 : 14; continue;
        case 11:
          r10 = "black";
          r11 = r10;
          pc = 16; continue;
        case 14:
          r12 = "white";
          r11 = r12;
          pc = 16; continue;
        case 16:
          r6 = r11;
          pc = 17; continue;
        case 17:
          return r6;
        default: throw new Error("InvalidBlock");
      }
    }
  }

  function f17(depth: number, r0: Instance): readonly [readonly bigint[], readonly bigint[], bigint, bigint, bigint, bigint, string] {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r1!: Instance;
    let r2!: readonly bigint[];
    let r3!: bigint;
    let r4!: Instance;
    let r5!: readonly bigint[];
    let r6!: bigint;
    let r7!: Instance;
    let r8!: readonly bigint[];
    let r9!: readonly bigint[];
    let r10!: Instance;
    let r11!: readonly bigint[];
    let r12!: readonly bigint[];
    let r13!: Instance;
    let r14!: bigint;
    let r15!: Instance;
    let r16!: bigint;
    let r17!: bigint;
    let r18!: bigint;
    let r19!: Instance;
    let r20!: bigint;
    let r21!: bigint;
    let r22!: boolean;
    let r23!: bigint;
    let r24!: bigint;
    let r25!: string;
    let r26!: string;
    let r27!: string;
    let r28!: readonly [readonly bigint[], readonly bigint[], bigint, bigint, bigint, bigint, string];
    let pc = 0;
    for (;;) {
      switch (pc) {
        case 0:
          r1 = r0;
          r2 = slot(r1, 0);
          r3 = r2.reduce((n, x) => n + (f30(depth + 1, x) ? 1n : 0n), 0n);
          r4 = r0;
          r5 = slot(r4, 0);
          r6 = r5.reduce((n, x) => n + (f31(depth + 1, x) ? 1n : 0n), 0n);
          r7 = r0;
          r8 = slot(r7, 0);
          r9 = r8;
          r10 = r0;
          r11 = slot(r10, 2);
          r12 = r11;
          r13 = r0;
          r14 = slot(r13, 1);
          r15 = r0;
          r16 = slot(r15, 3);
          r17 = r3;
          r18 = r6;
          r19 = r0;
          r20 = slot(r19, 1);
          r21 = BigInt("0");
          r22 = r20 === r21;
          pc = r22 ? 23 : 28; continue;
        case 23:
          r23 = r3;
          r24 = r6;
          r25 = f16(depth + 1, r23, r24);
          r26 = r25;
          pc = 30; continue;
        case 28:
          r27 = "";
          r26 = r27;
          pc = 30; continue;
        case 30:
          r28 = tuple(r9, r12, r14, r16, r17, r18, r26);
          return r28;
        default: throw new Error("InvalidBlock");
      }
    }
  }

  function f18(depth: number): void {
    if (depth > 512) throw new Error("CallDepthExceeded");
    return;
  }

  function f19(depth: number, r0: bigint, r1: bigint): bigint {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r2!: bigint;
    let r3!: bigint;
    let r4!: bigint;
    let r5!: bigint;
    r2 = r0;
    r3 = r1;
    r4 = f1(depth + 1, r2, r3);
    r5 = f3(depth + 1, r4);
    return r5;
  }

  function f20(depth: number, r0: bigint): readonly bigint[] {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r1!: readonly bigint[];
    let r2!: readonly bigint[];
    let r3!: readonly bigint[];
    r1 = f5(depth + 1);
    r2 = r1.map((x) => f19(depth + 1, x, r0));
    r3 = r2;
    return r3;
  }

  function f21(depth: number, r0: bigint, r1: readonly bigint[], r2: bigint, r3: bigint, r4: bigint): readonly bigint[] {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r5!: readonly bigint[];
    let r6!: bigint;
    let r7!: bigint;
    let r8!: bigint;
    let r9!: bigint;
    let r10!: readonly bigint[];
    let r11!: readonly bigint[];
    r5 = r1;
    r6 = r2;
    r7 = r3;
    r8 = r4;
    r9 = r0;
    r10 = f8(depth + 1, r5, r6, r7, r8, r9);
    r11 = r10;
    return r11;
  }

  function f22(depth: number, r0: bigint, r1: bigint): bigint {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r2!: bigint;
    r2 = r0;
    return r2;
  }

  function f23(depth: number, r0: bigint): boolean {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r1!: boolean;
    r1 = true;
    return r1;
  }

  function f24(depth: number, r0: bigint, r1: readonly bigint[], r2: bigint): boolean {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r3!: readonly bigint[];
    let r4!: bigint;
    let r5!: bigint;
    let r6!: bigint;
    let r7!: bigint;
    let r8!: bigint;
    let r9!: bigint;
    let r10!: bigint;
    let r11!: readonly bigint[];
    let r12!: boolean;
    r3 = r1;
    r4 = r2;
    r5 = r0;
    r6 = BigInt("8");
    r7 = remainder(r5, r6);
    r8 = r0;
    r9 = BigInt("8");
    r10 = quotient(r8, r9);
    r11 = f9(depth + 1, r3, r4, r7, r10);
    r12 = r11.some((x) => f23(depth + 1, x));
    return r12;
  }

  function f25(depth: number, r0: bigint, r1: bigint): boolean {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r2!: bigint;
    let r3!: bigint;
    let r4!: boolean;
    r2 = r0;
    r3 = r1;
    r4 = r2 === r3;
    return r4;
  }

  function f26(depth: number, r0: bigint, r1: bigint, r2: bigint, r3: bigint, r4: readonly bigint[]): bigint {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r5!: bigint;
    let r6!: bigint;
    let r7!: boolean;
    let r8!: boolean;
    let r9!: readonly bigint[];
    let r10!: boolean;
    let r11!: bigint;
    let r12!: bigint;
    let r13!: bigint;
    let pc = 0;
    for (;;) {
      switch (pc) {
        case 0:
          r5 = r0;
          r6 = r3;
          r7 = r5 === r6;
          r8 = r7;
          pc = r8 ? 8 : 5; continue;
        case 5:
          r9 = r4;
          r10 = r9.some((x) => f25(depth + 1, x, r0));
          r8 = r10;
          pc = 8; continue;
        case 8:
          pc = r8 ? 9 : 12; continue;
        case 9:
          r11 = r2;
          r12 = r11;
          pc = 14; continue;
        case 12:
          r13 = r1;
          r12 = r13;
          pc = 14; continue;
        case 14:
          return r12;
        default: throw new Error("InvalidBlock");
      }
    }
  }

  function f27(depth: number, r0: bigint): boolean {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r1!: boolean;
    r1 = true;
    return r1;
  }

  function f28(depth: number, r0: bigint): boolean {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r1!: boolean;
    r1 = true;
    return r1;
  }

  function f29(depth: number, r0: bigint, r1: bigint): boolean {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r2!: bigint;
    let r3!: bigint;
    let r4!: boolean;
    r2 = r0;
    r3 = r1;
    r4 = r2 === r3;
    return r4;
  }

  function f30(depth: number, r0: bigint): boolean {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r1!: bigint;
    let r2!: bigint;
    let r3!: boolean;
    r1 = r0;
    r2 = BigInt("1");
    r3 = r1 === r2;
    return r3;
  }

  function f31(depth: number, r0: bigint): boolean {
    if (depth > 512) throw new Error("CallDepthExceeded");
    let r1!: bigint;
    let r2!: bigint;
    let r3!: bigint;
    let r4!: boolean;
    r1 = r0;
    r2 = BigInt("1");
    r3 = -r2;
    r4 = r1 === r3;
    return r4;
  }

  return Object.freeze({
    ["inside"]: function(r0: bigint, r1: bigint): boolean {
      if (arguments.length !== 2 || typeof r0 !== "bigint" || typeof r1 !== "bigint") throw new TypeError("InvalidArguments");
      return f0(0, r0, r1);
    },
    ["square"]: function(r0: bigint, r1: bigint): bigint {
      if (arguments.length !== 2 || typeof r0 !== "bigint" || typeof r1 !== "bigint") throw new TypeError("InvalidArguments");
      return f1(0, r0, r1);
    },
    ["opposite"]: function(r0: bigint): bigint {
      if (arguments.length !== 1 || typeof r0 !== "bigint") throw new TypeError("InvalidArguments");
      return f2(0, r0);
    },
    ["openingCell"]: function(r0: bigint): bigint {
      if (arguments.length !== 1 || typeof r0 !== "bigint") throw new TypeError("InvalidArguments");
      return f3(0, r0);
    },
    ["emptyLine"]: function(): readonly bigint[] {
      if (arguments.length !== 0) throw new TypeError("InvalidArguments");
      return Object.freeze(f4(0));
    },
    ["axis"]: function(): readonly bigint[] {
      if (arguments.length !== 0) throw new TypeError("InvalidArguments");
      return Object.freeze(f5(0));
    },
    ["initialBoard"]: function(): readonly bigint[] {
      if (arguments.length !== 0) throw new TypeError("InvalidArguments");
      return Object.freeze(f6(0));
    },
    ["ray"]: function(r0: readonly bigint[], r1: bigint, r2: bigint, r3: bigint, r4: bigint, r5: bigint, r6: readonly bigint[]): readonly bigint[] {
      if (arguments.length !== 7 || typeof r1 !== "bigint" || typeof r2 !== "bigint" || typeof r3 !== "bigint" || typeof r4 !== "bigint" || typeof r5 !== "bigint") throw new TypeError("InvalidArguments");
      r0 = checked(r0, ["Array", "bigint"]);
      r6 = checked(r6, ["Array", "bigint"]);
      return Object.freeze(f7(0, r0, r1, r2, r3, r4, r5, r6));
    },
    ["direction"]: function(r0: readonly bigint[], r1: bigint, r2: bigint, r3: bigint, r4: bigint): readonly bigint[] {
      if (arguments.length !== 5 || typeof r1 !== "bigint" || typeof r2 !== "bigint" || typeof r3 !== "bigint" || typeof r4 !== "bigint") throw new TypeError("InvalidArguments");
      r0 = checked(r0, ["Array", "bigint"]);
      return Object.freeze(f8(0, r0, r1, r2, r3, r4));
    },
    ["captures"]: function(r0: readonly bigint[], r1: bigint, r2: bigint, r3: bigint): readonly bigint[] {
      if (arguments.length !== 4 || typeof r1 !== "bigint" || typeof r2 !== "bigint" || typeof r3 !== "bigint") throw new TypeError("InvalidArguments");
      r0 = checked(r0, ["Array", "bigint"]);
      return Object.freeze(f9(0, r0, r1, r2, r3));
    },
    ["legalMoves"]: function(r0: readonly bigint[], r1: bigint): readonly bigint[] {
      if (arguments.length !== 2 || typeof r1 !== "bigint") throw new TypeError("InvalidArguments");
      r0 = checked(r0, ["Array", "bigint"]);
      return Object.freeze(f10(0, r0, r1));
    },
    ["place"]: function(r0: readonly bigint[], r1: bigint, r2: bigint, r3: readonly bigint[]): readonly bigint[] {
      if (arguments.length !== 4 || typeof r1 !== "bigint" || typeof r2 !== "bigint") throw new TypeError("InvalidArguments");
      r0 = checked(r0, ["Array", "bigint"]);
      r3 = checked(r3, ["Array", "bigint"]);
      return Object.freeze(f11(0, r0, r1, r2, r3));
    },
    ["opening"]: function(): Instance<"@Game"> {
      if (arguments.length !== 0) throw new TypeError("InvalidArguments");
      return f12(0) as Instance<"@Game">;
    },
    ["advance"]: function(r0: readonly bigint[], r1: bigint): Instance<"@Game"> {
      if (arguments.length !== 2 || typeof r1 !== "bigint") throw new TypeError("InvalidArguments");
      r0 = checked(r0, ["Array", "bigint"]);
      return f13(0, r0, r1) as Instance<"@Game">;
    },
    ["passOrEnd"]: function(r0: readonly bigint[], r1: bigint): Instance<"@Game"> {
      if (arguments.length !== 2 || typeof r1 !== "bigint") throw new TypeError("InvalidArguments");
      r0 = checked(r0, ["Array", "bigint"]);
      return f14(0, r0, r1) as Instance<"@Game">;
    },
    ["play"]: function(r0: Instance<"@Game">, r1: bigint, r2: bigint): Instance<"@Game"> {
      if (arguments.length !== 3 || typeof r1 !== "bigint" || typeof r2 !== "bigint") throw new TypeError("InvalidArguments");
      requireKind(r0, ["@Game"]);
      return f15(0, r0, r1, r2) as Instance<"@Game">;
    },
    ["outcome"]: function(r0: bigint, r1: bigint): string {
      if (arguments.length !== 2 || typeof r0 !== "bigint" || typeof r1 !== "bigint") throw new TypeError("InvalidArguments");
      return f16(0, r0, r1);
    },
    ["snapshot"]: function(r0: Instance<"@Game">): readonly [readonly bigint[], readonly bigint[], bigint, bigint, bigint, bigint, string] {
      if (arguments.length !== 1) throw new TypeError("InvalidArguments");
      requireKind(r0, ["@Game"]);
      return Object.freeze(f17(0, r0));
    },
    ["main"]: function(): void {
      if (arguments.length !== 0) throw new TypeError("InvalidArguments");
      return f18(0);
    },
  });
}

export function run(write?: (line: string) => void): void {
  createProgram(write)["main"]();
}
