// btc-price-tomorrow-1206 — make.fun one-number BTC call
// Slug: u-jackxyz72-bitcoin-price-tomorrow-one-number-one-b65aaf2f
// Gate: /output/entry.txt UTF-8, 1-280 chars, not only whitespace.
// Target (judge brief): the Binance BTC/USDT daily close at 00:00 UTC on
// the day after the entry deadline (deadline 2026-12-06T16:05Z), i.e. the
// 00:00 UTC close on 7 Dec 2026. Scoring is JUDGED (pairwise), not measured
// closeness: (1) one exact USD price + at least one sentence of reasoning;
// (2) one unambiguous number — no ranges, no several prices, no ladders;
// (3) reasoning names a concrete level/catalyst/flow/pattern; (4) price and
// reasoning findable in ~5 seconds; (5) one sentence, two at most.
// Fresh price at build time (CoinGecko, 2026-12-06T00:18Z): BTC $43,221
// (-4.10% 24h), ETH $1,335.93 (-5.54%), SOL $56.88 (+0.14%). ETH leading
// the drop marks de-risking, not BTC-specific weakness.
// Angles drafted:
//  A. Continuation — thin Sunday books let ETH-led de-risking cascade
//     through stops under today's lows into the close. Call: $41,850.
//  B. Mean reversion — oversold bounce back toward the round number above.
//  C. Flat drift — weekend range holds, close near spot.
// Picked A: it is the only angle whose mechanism (illiquid Sunday session +
// stop cascade + ETH-led risk-off) plausibly produces a further leg down,
// and the number sits a defensible ~3% below spot. The reasoning names no
// second dollar figure, so the entry carries exactly one price.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const GATE_MAX = 280;

const ENTRY =
  "BTC $41,850 at the 00:00 UTC 7 Dec Binance daily close: thin Sunday books let ETH-led de-risking cascade through clustered stops beneath today's lows.";

function problems(s: string): string[] {
  const out: string[] = [];
  const chars = [...s];
  if (chars.length < 1) out.push("empty");
  if (chars.length > GATE_MAX) out.push(`over gate (${chars.length}/${GATE_MAX})`);
  if (s.trim().length === 0) out.push("only whitespace");
  if (s !== s.trim()) out.push("edge whitespace");
  if (s.includes("\n") || s.includes("\r")) out.push("not one line");
  if (/ {2,}/.test(s)) out.push("double space");
  if (/[\u0000-\u001F\u007F]/.test(s)) out.push("control characters");
  if (!/[.!?]$/.test(s)) out.push("no ending punctuation");
  // Exactly one exact USD price: count $-amounts; ranges and second prices fail.
  const prices = s.match(/\$\d[\d,]*(?:\.\d+)?/g) ?? [];
  if (prices.length !== 1) out.push(`price count ${prices.length}, need exactly 1`);
  if (/[-–—]\s*\$|\bto\b[^.]*\$|range|between/i.test(s)) out.push("range wording");
  if (!/\bBTC\b/.test(s)) out.push("no BTC anchor");
  if (!/close/i.test(s)) out.push("no close target");
  // Reasoning must name a concrete mechanism, not generic momentum.
  if (!/\b(stops?|liquidity|books?|flow|de-risking|liquidation|support|resistance|breakout|breakdown|ETF|funding)\b/i.test(s))
    out.push("no concrete mechanism");
  const sentences = (s.match(/[.!?]/g) ?? []).length;
  if (sentences > 2) out.push(`too many sentences (${sentences})`);
  return out;
}

function selfTest(): void {
  const cases: Array<[string, string]> = [
    ["", "empty"],
    ["x".repeat(GATE_MAX + 1), "over gate"],
    ["BTC $41,000 to $42,000 at the close because momentum.", "price count 2"],
    ["BTC $41,850 at the daily close because momentum.", "no concrete mechanism"],
    ["It will go up tomorrow.", "price count 0"],
    ["BTC $42,000 at the daily close: ETF inflows absorb the dip.", ""],
  ];
  for (const [sample, expect] of cases) {
    const got = problems(sample);
    if (expect === "" && got.length > 0) {
      console.error(`self-test failed: valid sample rejected (${got.join("; ")})`);
      process.exit(1);
    }
    if (expect !== "" && !got.some((p) => p.includes(expect))) {
      console.error(`self-test failed: sample missing "${expect}" (got ${got.join("; ")})`);
      process.exit(1);
    }
  }
}
selfTest();

const bad = problems(ENTRY);
if (bad.length > 0) {
  console.error(`entry rejected: ${bad.join("; ")}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const entryPath = join(outDir, "entry.txt");
writeFileSync(entryPath, ENTRY, "utf8");
const back = readFileSync(entryPath, "utf8");
if (back !== ENTRY) {
  console.error("read-back mismatch");
  process.exit(1);
}
console.log(ENTRY);
console.log(`chars=${[...ENTRY].length} bytes=${Buffer.byteLength(ENTRY, "utf8")}`);
