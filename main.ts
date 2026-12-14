// Fastest Top-10 Word Frequency Sprint in Node.
//
// Reads the only file in /input (<id>.in: lowercase a-z words separated by
// whitespace) and writes the 10 most frequent words to /output/<id>.out,
// one per line as "<word> <count>", sorted by count descending and then by
// word lexicographically ascending. Fewer than 10 distinct words: all of
// them are written.
//
// Speed: the input is scanned once as raw bytes. Each word is hashed while
// it is scanned (polynomial rolling hash, multiplier 131 — the fastest of
// the variants benchmarked on the practice input) and counted in a custom
// open-addressing hash table that stores only the word's offset and length
// in the input buffer, so repeated words never allocate a string. Hash
// collisions are resolved by comparing the actual bytes, so counts are
// exact (including words like "constructor"). Only the handful of words
// that can reach the top 10 are ever decoded to strings.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const inName = readdirSync(inputDir).find((name) => name.endsWith('.in'));
const buf = readFileSync(inputDir + '/' + inName);
const n = buf.length;

// Size the table from the input so the load factor stays low even on the
// largest inputs; it still grows on demand if distinct words surprise us.
let cap = 1024;
while (cap < n / 12) cap *= 2;
let mask = cap - 1;
let used = 0;
let starts = new Int32Array(cap).fill(-1);
let lens = new Int32Array(cap);
let counts = new Int32Array(cap);
let hashes = new Int32Array(cap);

function grow() {
  const oldStarts = starts;
  const oldLens = lens;
  const oldCounts = counts;
  const oldHashes = hashes;
  cap *= 2;
  mask = cap - 1;
  starts = new Int32Array(cap).fill(-1);
  lens = new Int32Array(cap);
  counts = new Int32Array(cap);
  hashes = new Int32Array(cap);
  for (let j = 0; j < oldStarts.length; j++) {
    if (oldStarts[j] < 0) continue;
    let idx = oldHashes[j] & mask;
    while (starts[idx] >= 0) idx = (idx + 1) & mask;
    starts[idx] = oldStarts[j];
    lens[idx] = oldLens[j];
    counts[idx] = oldCounts[j];
    hashes[idx] = oldHashes[j];
  }
}

let i = 0;
while (i < n) {
  let ch = buf[i];
  if (ch < 97 || ch > 122) {
    i++;
    continue;
  }
  const start = i;
  let h = 5381;
  while (i < n) {
    ch = buf[i];
    if (ch < 97 || ch > 122) break;
    h = Math.imul(h, 131) + ch;
    i++;
  }
  const len = i - start;
  let idx = h & mask;
  for (;;) {
    const s0 = starts[idx];
    if (s0 < 0) {
      starts[idx] = start;
      lens[idx] = len;
      counts[idx] = 1;
      hashes[idx] = h;
      used++;
      if (used * 10 > cap * 7) grow();
      break;
    }
    if (hashes[idx] === h && lens[idx] === len) {
      let eq = true;
      for (let k = 0; k < len; k++) {
        if (buf[s0 + k] !== buf[start + k]) {
          eq = false;
          break;
        }
      }
      if (eq) {
        counts[idx]++;
        break;
      }
    }
    idx = (idx + 1) & mask;
  }
}

// Keep the best ten, sorted by count descending then word ascending. A
// candidate is decoded to a string only if its count can reach the list.
const best = [];
for (let j = 0; j < cap; j++) {
  if (starts[j] < 0) continue;
  const c = counts[j];
  if (best.length === 10 && c < best[9][1]) continue;
  const w = buf.toString('latin1', starts[j], starts[j] + lens[j]);
  if (best.length === 10 && c === best[9][1] && w > best[9][0]) continue;
  let k = best.length;
  while (k > 0 && (best[k - 1][1] < c || (best[k - 1][1] === c && best[k - 1][0] > w))) k--;
  best.splice(k, 0, [w, c]);
  if (best.length > 10) best.pop();
}

let out = '';
for (const [w, c] of best) out += w + ' ' + c + '\n';

mkdirSync(outputDir, { recursive: true });
writeFileSync(outputDir + '/' + inName.slice(0, -3) + '.out', out);
process.stdout.write(out);
