import db from './db.js';
import { requireAuth } from './auth.js';

/**
 * Compute Borda count scores.
 * @param {string[][]} ballots - Array of ordered name arrays (first = most preferred)
 * @returns {{ scores: Record<string, number>, winner: string }}
 */
export function computeBorda(ballots) {
  if (!ballots || ballots.length === 0) return { scores: {}, winner: null };

  const allNames = [...new Set(ballots.flat())];
  const n = allNames.length;
  const scores = {};

  for (const name of allNames) {
    scores[name] = 0;
  }

  for (const ballot of ballots) {
    const ballotLength = ballot.length;
    for (let i = 0; i < ballot.length; i++) {
      const name = ballot[i];
      // 1st place = n points, last place = 1 point
      scores[name] = (scores[name] || 0) + (n - i);
    }
  }

  return { scores, winner: null }; // winner determined with tie-breaking later
}

/**
 * Compute IRV (Instant Runoff Voting).
 * @param {string[][]} ballots - Array of ordered name arrays
 * @returns {{ winner: string, rounds: Array<{eliminated: string, votes: Record<string, number>}> }}
 */
export function computeIRV(ballots) {
  if (!ballots || ballots.length === 0) return { winner: null, rounds: [] };

  const allNames = [...new Set(ballots.flat())];
  let remaining = new Set(allNames);
  const rounds = [];

  // Work with copies of ballots filtered to remaining candidates
  let currentBallots = ballots.map(b => [...b]);

  while (remaining.size > 1) {
    // Count first-place votes
    const votes = {};
    for (const name of remaining) votes[name] = 0;

    for (const ballot of currentBallots) {
      const top = ballot.find(n => remaining.has(n));
      if (top) votes[top]++;
    }

    // Find minimum votes
    const minVotes = Math.min(...Object.values(votes));
    const maxVotes = Math.max(...Object.values(votes));

    // Check for winner (majority or last one standing)
    const total = Object.values(votes).reduce((a, b) => a + b, 0);
    const winner = [...remaining].find(n => votes[n] > total / 2);
    if (winner) {
      rounds.push({ eliminated: null, votes: { ...votes } });
      return { winner, rounds };
    }

    // Eliminate the name(s) with fewest votes
    const toEliminate = [...remaining].filter(n => votes[n] === minVotes);

    // If all names are tied, it's a full tie — return null winner
    if (toEliminate.length === remaining.size) {
      rounds.push({ eliminated: null, votes: { ...votes } });
      return { winner: null, rounds };
    }

    // Eliminate one (alphabetically first for determinism, will be resolved by Borda tiebreak)
    const eliminated = toEliminate[0];
    remaining.delete(eliminated);
    rounds.push({ eliminated, votes: { ...votes } });
  }

  const winner = [...remaining][0] || null;
  return { winner, rounds };
}

/**
 * Break ties using min-rank and seeded random.
 */
function tieBreak(tied, ballots, seed) {
  if (tied.length === 1) return tied[0];

  // Highest min rank across voters (lower rank index = better)
  const minRanks = {};
  for (const name of tied) {
    const ranks = ballots.map(b => {
      const idx = b.indexOf(name);
      return idx === -1 ? Infinity : idx;
    });
    minRanks[name] = Math.min(...ranks);
  }
  const bestMinRank = Math.min(...tied.map(n => minRanks[n]));
  const stillTied = tied.filter(n => minRanks[n] === bestMinRank);

  if (stillTied.length === 1) return stillTied[0];

  // Seeded random — simple LCG
  let state = seed;
  function seededRandom() {
    state = (state * 1664525 + 1013904223) & 0xffffffff;
    return (state >>> 0) / 0xffffffff;
  }

  // Shuffle stillTied with seeded random and pick first
  const arr = [...stillTied];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(seededRandom() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr[0];
}

/**
 * Compute full results from two ballots.
 */
export function computeResults(ballot1, ballot2) {
  const ballots = [ballot1, ballot2];
  const seed = Date.now();

  // Borda
  const { scores } = computeBorda(ballots);
  const sortedBorda = Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .map(([name, score]) => ({ name, score }));

  // Find Borda winner with tie-breaking
  const topScore = sortedBorda[0]?.score ?? 0;
  const bordaTied = sortedBorda.filter(e => e.score === topScore).map(e => e.name);
  const bordaWinner = tieBreak(bordaTied, ballots, seed);

  // IRV
  const { winner: irvRawWinner, rounds } = computeIRV(ballots);
  let irvWinner = irvRawWinner;
  if (!irvWinner) {
    // Full tie — use seeded random
    const allNames = [...new Set(ballots.flat())];
    irvWinner = tieBreak(allNames, ballots, seed);
  }

  return {
    borda_winner: bordaWinner,
    irv_winner: irvWinner,
    borda_scores: sortedBorda,
    irv_rounds: rounds,
    ballots: { user1: ballot1, user2: ballot2 },
    tie_seed: seed,
  };
}

export async function resultsRoutes(fastify) {
  // GET /api/results
  fastify.get('/api/results', { preHandler: requireAuth }, async (request, reply) => {
    const modeSetting = db.prepare("SELECT value FROM app_settings WHERE key = 'mode'").get();
    if (!modeSetting || modeSetting.value !== 'complete') {
      return reply.status(403).send({ error: 'Results not available yet' });
    }

    const result = db.prepare('SELECT * FROM results ORDER BY computed_at DESC LIMIT 1').get();
    if (!result) {
      return reply.status(404).send({ error: 'No results computed' });
    }

    return reply.send(JSON.parse(result.data_json));
  });
}
