import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Late Line, Big Laugh — one funny excuse for being late to work.
// Every candidate is a fresh line written for this bounty. Each is scored
// 0-2 on the judge's five criteria, in priority order, weights 5/4/3/2/1:
//   1. on-subject: a one-line excuse for being late to work (the gate)
//   2. twist: a sharper, funnier turn that lands inside the line itself
//   3. freshness: surprising, not a stock excuse or familiar office joke
//   4. punch: short, tight wording, easy to get in one read
//   5. straight face: believable enough that a boss might actually hear it
// Winner: highest weighted total; ties go to the shorter text, since the
// bounty tie-break favours fewer bytes and shorter reads punchier.
const WEIGHTS = [5, 4, 3, 2, 1];

type Candidate = {
  text: string;
  scores: [number, number, number, number, number];
};

// Pass 1: seven fresh candidates.
const CANDIDATES: Candidate[] = [
  {
    text: "My alarm rang at 6 AM. We both agreed that was far too early, so we went back to sleep.",
    scores: [2, 2, 2, 2, 2],
  },
  {
    text: "I set my alarm for 6 AM. It rang at 6 AM. We both agreed that was far too early and went back to sleep.",
    scores: [2, 2, 2, 1, 2],
  },
  {
    text: "My smart lock updated overnight and decided I no longer work here. It took ten minutes to change its mind.",
    scores: [2, 2, 2, 2, 1],
  },
  {
    text: "My car started fine. It just refused to drive anywhere that wasn't back to bed.",
    scores: [2, 2, 1, 2, 2],
  },
  {
    text: "I left the house at seven. My front door had other plans, and it took ten minutes to negotiate my release.",
    scores: [2, 1, 2, 2, 1],
  },
  {
    text: "The bus was on time. I was on time. We just never met, and honestly I think it's avoiding me now.",
    scores: [2, 1, 1, 2, 2],
  },
  {
    text: "Traffic was light, the train was on time, and I still managed to be late. Honestly, I'm as confused as you are.",
    scores: [2, 1, 1, 2, 2],
  },
  // Pass 2: three challengers, judged on the same criteria.
  {
    text: "My alarm went off, I hit snooze, and my phone took that as a resignation letter.",
    scores: [2, 1, 1, 2, 1],
  },
  {
    text: "I was on time until my elevator stopped between floors to reconsider its career.",
    scores: [2, 1, 2, 2, 1],
  },
  {
    text: "The GPS said eight minutes. It did not say eight minutes from where I actually was.",
    scores: [1, 1, 2, 2, 2],
  },
];

function total(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

// Ties on the weighted total break in the judge's own priority order:
// compare per-criterion scores from criterion 1 (the gate) downward, so a
// line that scores higher on the gate criterion wins the tie even if its
// later-criterion scores are weaker; only then prefer the shorter text,
// since the bounty tie-break favours fewer bytes.
const ranked = [...CANDIDATES].sort((a, b) => {
  const byTotal = total(b) - total(a);
  if (byTotal !== 0) return byTotal;
  for (let i = 0; i < WEIGHTS.length; i++) {
    if (a.scores[i] !== b.scores[i]) return b.scores[i] - a.scores[i];
  }
  return a.text.length - b.text.length;
});

for (const c of ranked) {
  console.log(`${total(c)}/30  (${c.text.length} chars)  ${c.text}`);
}

const winner = ranked[0];
console.log(`\nWinner: ${winner.text}`);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner.text, "utf8");

// Self-check the gate: UTF-8, 1-140 characters, not only whitespace, one line.
const back = readFileSync("/output/entry.txt", "utf8");
const chars = [...back].length;
const bytes = Buffer.byteLength(back, "utf8");
const ok =
  back.trim().length > 0 && chars >= 1 && chars <= 140 && !back.includes("\n");
console.log(
  `gate ${ok ? "OK" : "FAIL"}: non-blank, one line, ${chars} chars, ${bytes} bytes (<=140)`,
);
if (!ok) {
  console.error("GATE FAILED");
  process.exit(1);
}
