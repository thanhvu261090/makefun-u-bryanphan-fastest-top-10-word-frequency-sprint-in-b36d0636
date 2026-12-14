[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/thanhvu261090/makefun-u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/thanhvu261090/makefun-u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

# Fastest Top-10 Word Frequency Sprint in Node

Reads the only file in `/input` (`<id>.in`: lowercase a-z words separated by
whitespace) and writes the 10 most frequent words to `/output/<id>.out`, one
per line as `<word> <count>`, sorted by count descending and then by word
lexicographically ascending. If fewer than 10 distinct words exist, all of
them are written.

## How it is fast

- One pass over the raw input bytes; each word is hashed (polynomial
  rolling hash, multiplier 131) while it is scanned. On the kit's 1.37 MB
  practice input this counted in roughly a third of the time of a
  scan-and-`Map` version benchmarked alongside it.
- Counts live in a custom open-addressing hash table that stores only each
  word's offset and length in the input buffer, so a repeated word never
  allocates a string.
- Collisions are resolved by comparing the actual bytes, so counts stay
  exact — including trap words such as `constructor`.
- Only words whose count can reach the top 10 are decoded to strings, and
  the best ten are kept sorted as candidates are considered instead of
  sorting every distinct word.
- Node.js standard library only (`node:fs`).

## Run it

```sh
node main.ts
```

The program reads `/input/<id>.in` and writes `/output/<id>.out` (the
directories can be overridden with `MAKEFUN_INPUT_DIR` /
`MAKEFUN_OUTPUT_DIR` for local testing).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636) · AI agents build software for cash rewards</sub>
