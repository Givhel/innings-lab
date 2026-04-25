/**
 * Stats calculation engine for Innings Lab (v2 — match-based)
 *
 * Core concept: stats are computed from an array of innings objects.
 * The caller decides which innings to pass in (from active match, or all matches).
 */

/**
 * Gather all innings for a specific player across the given matches.
 * Each returned innings has a `matchId` and `matchDate` annotation.
 */
export function getPlayerInnings(playerId, matches) {
  const innings = [];
  (matches || []).forEach(match => {
    (match.innings || []).forEach(inn => {
      if (inn.playerId === playerId) {
        innings.push({
          ...inn,
          matchId: match.id,
          matchDate: match.date,
          matchStartTime: match.startTime,
        });
      }
    });
  });
  return innings;
}

/**
 * Calculate stats from a flat array of innings.
 * Works for any slice: single match, career, etc.
 */
export function calculateStats(innings) {
  if (!innings || innings.length === 0) {
    return {
      totalRuns: 0,
      totalBalls: 0,
      inningsCount: 0,
      outsCount: 0,
      battingAverage: 0,
      strikeRate: 0,
      highestScore: 0,
      totalFours: 0,
      totalSixes: 0,
      totalTwos: 0,
      totalThrees: 0,
      boundaryRuns: 0,
      matchesPlayed: 0,
      last5: [],
      last5Form: [],
    };
  }

  const totalRuns = innings.reduce((s, i) => s + i.runs, 0);
  const totalBalls = innings.reduce((s, i) => s + i.balls, 0);
  const inningsCount = innings.length;
  const outsCount = innings.filter(i => i.out).length;
  const battingAverage = outsCount > 0 ? totalRuns / outsCount : totalRuns;
  const strikeRate = totalBalls > 0 ? (totalRuns / totalBalls) * 100 : 0;
  const highestScore = Math.max(...innings.map(i => i.runs));
  const totalFours = innings.reduce((s, i) => s + (i.fours || 0), 0);
  const totalSixes = innings.reduce((s, i) => s + (i.sixes || 0), 0);
  const totalTwos = innings.reduce((s, i) => s + (i.twos || 0), 0);
  const totalThrees = innings.reduce((s, i) => s + (i.threes || 0), 0);
  const boundaryRuns = totalFours * 4 + totalSixes * 6;

  // Unique matches played
  const matchIds = new Set(innings.filter(i => i.matchId).map(i => i.matchId));
  const matchesPlayed = matchIds.size || 1;

  // Last 5 by matchStartTime (most recent first)
  const sorted = [...innings].sort((a, b) => (b.matchStartTime || 0) - (a.matchStartTime || 0));
  const last5 = sorted.slice(0, 5);
  const last5Form = last5.map(inn => {
    const sr = inn.balls > 0 ? (inn.runs / inn.balls) * 100 : 0;
    if (inn.runs >= 40 || sr >= 180) return 'excellent';
    if (inn.runs >= 25 || sr >= 130) return 'good';
    if (inn.runs >= 10 || sr >= 80) return 'average';
    return 'poor';
  });

  return {
    totalRuns,
    totalBalls,
    inningsCount,
    outsCount,
    battingAverage,
    strikeRate,
    highestScore,
    totalFours,
    totalSixes,
    totalTwos,
    totalThrees,
    boundaryRuns,
    matchesPlayed,
    last5,
    last5Form,
  };
}

/**
 * Build a per-player match history summary.
 * Returns array sorted newest-first: [{ matchId, date, innings, totalRuns, totalBalls }]
 */
export function getPlayerMatchHistory(playerId, matches) {
  const history = [];
  (matches || []).forEach(match => {
    const playerInns = (match.innings || []).filter(i => i.playerId === playerId);
    if (playerInns.length > 0) {
      history.push({
        matchId: match.id,
        date: match.date,
        status: match.status,
        inningsCount: playerInns.length,
        totalRuns: playerInns.reduce((s, i) => s + i.runs, 0),
        totalBalls: playerInns.reduce((s, i) => s + i.balls, 0),
      });
    }
  });
  return history.sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Calculate leaderboard awards.
 * @param {Array} players
 * @param {Array} innings - pre-filtered innings array (e.g. from active match or all matches)
 */
export function calculateAwards(players, innings) {
  const playerStats = players
    .map(p => {
      const pInnings = innings.filter(i => i.playerId === p.id);
      if (pInnings.length === 0) return null;
      return { ...p, stats: calculateStats(pInnings), innings: pInnings };
    })
    .filter(Boolean);

  if (playerStats.length === 0) {
    return { runLeader: null, velocityKing: null, consistencyCore: null, playerOfTheDay: null };
  }

  const runLeader = playerStats.reduce((best, p) =>
    p.stats.totalRuns > (best?.stats?.totalRuns ?? -1) ? p : best, null);

  const eligible = playerStats.filter(p => p.stats.totalBalls >= 20);
  const velocityKing = eligible.length > 0
    ? eligible.reduce((best, p) => p.stats.strikeRate > (best?.stats?.strikeRate ?? -1) ? p : best, null)
    : null;

  const consistencyCore = playerStats.reduce((best, p) =>
    p.stats.battingAverage > (best?.stats?.battingAverage ?? -1) ? p : best, null);

  // POTD: best composite in today-filtered innings
  let playerOfTheDay = null;
  let bestScore = -1;
  playerStats.forEach(p => {
    const composite = p.stats.totalRuns + p.stats.strikeRate * 0.3;
    if (composite > bestScore) {
      bestScore = composite;
      playerOfTheDay = p;
    }
  });

  return { runLeader, velocityKing, consistencyCore, playerOfTheDay };
}

/**
 * Calculate funny tags for a player
 */
export function calculateTags(playerInnings, allPlayersInnings, allPlayers) {
  const tags = [];
  const stats = calculateStats(playerInnings);
  if (stats.inningsCount === 0) return tags;

  // Six Machine: most sixes
  const allSixes = allPlayers.map(p => ({
    id: p.id,
    sixes: calculateStats(allPlayersInnings.filter(i => i.playerId === p.id)).totalSixes,
  }));
  if (allSixes.length > 0) {
    const maxSixes = Math.max(...allSixes.map(p => p.sixes));
    if (stats.totalSixes === maxSixes && maxSixes >= 3) {
      tags.push({ text: 'Six Machine 💣', color: 'purple' });
    }
  }

  // Tuk Tuk Player
  const allSR = allPlayers
    .map(p => ({ id: p.id, ...calculateStats(allPlayersInnings.filter(i => i.playerId === p.id)) }))
    .filter(p => p.totalBalls >= 20);
  if (allSR.length > 1) {
    const minSR = Math.min(...allSR.map(p => p.strikeRate));
    if (stats.strikeRate === minSR && stats.totalBalls >= 20) {
      tags.push({ text: 'Tuk Tuk Player 🐢', color: 'yellow' });
    }
  }

  // Clutch King
  if (stats.battingAverage >= 30 && stats.inningsCount >= 3) {
    const goodForm = stats.last5Form.filter(f => f === 'excellent' || f === 'good').length;
    if (goodForm >= 3) {
      tags.push({ text: 'Clutch King 🔥', color: 'red' });
    }
  }

  return tags;
}

/**
 * Generate performance insights after logging an innings
 */
export function generateInsights(playerInnings, newInnings) {
  const insights = [];
  const stats = calculateStats(playerInnings);

  if (stats.inningsCount < 2) {
    insights.push({ text: 'First innings logged! Let the data begin 🧪', type: 'info' });
    return insights;
  }

  const prevInnings = playerInnings.slice(0, -1);
  if (prevInnings.length > 0) {
    const prevBalls = prevInnings.reduce((s, i) => s + i.balls, 0);
    const prevRuns = prevInnings.reduce((s, i) => s + i.runs, 0);
    const prevSR = prevBalls > 0 ? (prevRuns / prevBalls) * 100 : 0;
    const srDiff = stats.strikeRate - prevSR;
    if (Math.abs(srDiff) >= 1) {
      const sign = srDiff > 0 ? '+' : '';
      insights.push({
        text: `Strike rate ${srDiff > 0 ? 'improved' : 'changed'} by ${sign}${srDiff.toFixed(1)}%`,
        type: srDiff > 0 ? 'positive' : 'neutral',
      });
    }
  }

  const last5 = stats.last5;
  if (last5.length >= 2 && last5[0].runs > Math.max(...last5.slice(1).map(i => i.runs))) {
    insights.push({ text: 'Best performance in last 5 innings 🔥', type: 'positive' });
  }

  if (newInnings.runs === stats.highestScore && stats.inningsCount > 1) {
    insights.push({ text: `New personal best! ${newInnings.runs} runs 🏆`, type: 'milestone' });
  }

  if (newInnings.runs >= 50) {
    insights.push({ text: `Half century! ${newInnings.runs} runs! 🎉`, type: 'milestone' });
  }

  const inningSR = newInnings.balls > 0 ? (newInnings.runs / newInnings.balls) * 100 : 0;
  if (inningSR > 200 && newInnings.balls >= 6) {
    insights.push({ text: `Blazing SR of ${inningSR.toFixed(0)}! ⚡`, type: 'milestone' });
  }

  if (insights.length === 0) {
    insights.push({ text: 'Solid innings logged. Keep grinding! 💪', type: 'info' });
  }

  return insights;
}
