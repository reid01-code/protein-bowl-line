import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One vivid plain-text recipe for a 5-minute high-protein snack bowl,
// built only from simple everyday ingredients.
const line: string =
  "In 5 minutes, stir Greek yogurt and cottage cheese, fold in tuna and edamame, then top with cucumber, chili crisp, crushed peanuts, and lemon zest.";

function fail(message: string): never {
  throw new Error(message);
}

// Length: the recipe must fit within 180 characters.
if (line.length === 0 || line.length > 180) {
  fail(`line length ${line.length} is outside 1..180`);
}
// Exactly one line of plain text: no embedded line breaks.
if (line.includes("\n") || line.includes("\r")) {
  fail("line must be a single line");
}
// Plain ASCII only, so the recipe prints identically everywhere.
if (!/^[\x20-\x7E]+$/.test(line)) {
  fail("line must be printable ASCII");
}
// Clean spacing: no double spaces and no ragged edges.
if (line.includes("  ") || line !== line.trim()) {
  fail("line must have single spaces and no leading/trailing space");
}
// Beat order: time promise -> creamy base -> protein fold-ins ->
// crunchy, spicy, bright toppings.
const beats: string[] = [
  "In 5 minutes",
  "stir Greek yogurt",
  "cottage cheese",
  "fold in tuna",
  "edamame",
  "top with cucumber",
  "chili crisp",
  "crushed peanuts",
  "lemon zest",
];
let cursor = -1;
for (const beat of beats) {
  const at = line.indexOf(beat, cursor + 1);
  if (at === -1) {
    fail(`missing or out-of-order beat: ${beat}`);
  }
  cursor = at;
}

// High-protein proof: at least four named protein sources must be
// present, and the recipe must close as one complete sentence.
const proteinSources: string[] = [
  "Greek yogurt",
  "cottage cheese",
  "tuna",
  "edamame",
  "peanuts",
];
const present: number = proteinSources.filter((item) =>
  line.includes(item),
).length;
if (present < 4) {
  fail(`only ${present} protein sources named, need at least 4`);
}
if (!line.endsWith(".")) {
  fail("recipe must end with a period");
}

// No-cook proof: a true 5-minute bowl needs no stove verbs, and
// the crunch must arrive after the creamy base is built.
if (/bake|fry|boil|simmer|oven/i.test(line)) {
  fail("recipe must stay no-cook to fit five minutes");
}
if (line.indexOf("crushed peanuts") < line.indexOf("cottage cheese")) {
  fail("crunchy topping must come after the creamy base");
}

const outDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "./out";
mkdirSync(outDir, { recursive: true });
const outPath: string = join(outDir, "entry.txt");
writeFileSync(outPath, line + "\n", "utf8");

// Read back and verify byte-for-byte before printing.
if (readFileSync(outPath, "utf8") !== line + "\n") {
  fail("entry.txt readback does not match the line");
}

console.log(line);
