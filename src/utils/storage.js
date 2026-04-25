/**
 * localStorage persistence layer for Innings Lab
 * 
 * Data model (v2 — match-based):
 *   players: [{ id, name, image }]
 *   matches: [{ id, date, startTime, endTime, status, innings: [{ playerId, runs, balls, fours, sixes, twos, threes, out }] }]
 */

const PLAYERS_KEY = 'innings_lab_players_v2';
const MATCHES_KEY = 'innings_lab_matches';
const SOUND_KEY = 'innings_lab_sound';
const LEGACY_KEY = 'innings_lab_players'; // v1 format

// ===== PLAYERS =====

export function loadPlayers() {
  try {
    const data = localStorage.getItem(PLAYERS_KEY);
    if (data) return JSON.parse(data);

    // Attempt migration from v1 format
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const v1Players = JSON.parse(legacy);
      if (v1Players.length > 0) {
        return migrateV1Data(v1Players).players;
      }
    }
    return [];
  } catch {
    return [];
  }
}

export function savePlayers(players) {
  try {
    localStorage.setItem(PLAYERS_KEY, JSON.stringify(players));
  } catch (e) {
    console.error('Failed to save players:', e);
  }
}

// ===== MATCHES =====

export function loadMatches() {
  try {
    const data = localStorage.getItem(MATCHES_KEY);
    if (data) return JSON.parse(data);

    // Attempt migration from v1 format
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const v1Players = JSON.parse(legacy);
      if (v1Players.length > 0) {
        return migrateV1Data(v1Players).matches;
      }
    }
    return [];
  } catch {
    return [];
  }
}

export function saveMatches(matches) {
  try {
    localStorage.setItem(MATCHES_KEY, JSON.stringify(matches));
  } catch (e) {
    console.error('Failed to save matches:', e);
  }
}

// ===== MIGRATION =====

/**
 * Migrate v1 player-centric data to v2 match-based structure.
 * Groups all innings by day into synthetic match sessions.
 */
function migrateV1Data(v1Players) {
  const players = v1Players.map(p => ({
    id: p.id,
    name: p.name,
    image: p.image || null,
  }));

  // Collect ALL innings across all players, tagged with playerId
  const allInnings = [];
  v1Players.forEach(p => {
    (p.innings || []).forEach(inn => {
      allInnings.push({
        playerId: p.id,
        runs: inn.runs || 0,
        balls: inn.balls || 0,
        fours: inn.fours || 0,
        sixes: inn.sixes || 0,
        twos: inn.twos || 0,
        threes: inn.threes || 0,
        out: !!inn.out,
        _timestamp: inn.date || Date.now(),
      });
    });
  });

  // Group innings by date (YYYY-MM-DD)
  const dayMap = {};
  allInnings.forEach(inn => {
    const d = new Date(inn._timestamp);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!dayMap[key]) dayMap[key] = { date: key, innings: [], timestamps: [] };
    dayMap[key].innings.push({
      playerId: inn.playerId,
      runs: inn.runs,
      balls: inn.balls,
      fours: inn.fours,
      sixes: inn.sixes,
      twos: inn.twos,
      threes: inn.threes,
      out: inn.out,
    });
    dayMap[key].timestamps.push(inn._timestamp);
  });

  // Create match objects for each day
  const matches = Object.values(dayMap).map(day => {
    const startTime = Math.min(...day.timestamps);
    const endTime = Math.max(...day.timestamps);
    return {
      id: generateId(),
      date: day.date,
      startTime,
      endTime,
      status: 'completed',
      innings: day.innings,
    };
  }).sort((a, b) => a.startTime - b.startTime);

  // Save migrated data
  savePlayers(players);
  saveMatches(matches);

  // Clear legacy key so migration doesn't repeat
  try { localStorage.removeItem(LEGACY_KEY); } catch {}

  return { players, matches };
}

// ===== SOUND =====

export function getSoundEnabled() {
  try {
    const val = localStorage.getItem(SOUND_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled) {
  try {
    localStorage.setItem(SOUND_KEY, String(enabled));
  } catch (e) {
    console.error('Failed to save sound pref:', e);
  }
}

// ===== UTILS =====

export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
