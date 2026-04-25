/**
 * Firebase Firestore persistence layer for Innings Lab
 *
 * Key design decisions:
 *  - savePlayers/saveMatches do a FULL SYNC: write current docs + delete removed ones.
 *    This prevents ghost docs from reappearing after deletion.
 *  - All public load/save functions are async and return Promises.
 *  - Sound preference stays in localStorage (trivial, no need for network).
 */

import { db } from "../firebase";
import {
  collection, getDocs, setDoc, doc, deleteDoc, writeBatch,
} from "firebase/firestore";

// ===== PLAYERS =====

export async function loadPlayers() {
  try {
    const snapshot = await getDocs(collection(db, "players"));
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.error("Failed to load players:", e);
    return [];
  }
}

/**
 * Full-sync save: writes all current players and deletes any that
 * were removed since the last load.
 */
export async function savePlayers(players) {
  try {
    const batch = writeBatch(db);
    const colRef = collection(db, "players");

    // Write current players
    players.forEach(player => {
      batch.set(doc(colRef, player.id), player);
    });

    // Delete docs that are no longer in the array
    const snapshot = await getDocs(colRef);
    const currentIds = new Set(players.map(p => p.id));
    snapshot.docs.forEach(d => {
      if (!currentIds.has(d.id)) {
        batch.delete(doc(colRef, d.id));
      }
    });

    await batch.commit();
  } catch (e) {
    console.error("Failed to save players:", e);
  }
}

// ===== MATCHES =====

export async function loadMatches() {
  try {
    const snapshot = await getDocs(collection(db, "matches"));
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.error("Failed to load matches:", e);
    return [];
  }
}

/**
 * Full-sync save: writes all current matches and deletes removed ones.
 */
export async function saveMatches(matches) {
  try {
    const batch = writeBatch(db);
    const colRef = collection(db, "matches");

    // Write current matches
    matches.forEach(match => {
      batch.set(doc(colRef, match.id), match);
    });

    // Delete removed matches
    const snapshot = await getDocs(colRef);
    const currentIds = new Set(matches.map(m => m.id));
    snapshot.docs.forEach(d => {
      if (!currentIds.has(d.id)) {
        batch.delete(doc(colRef, d.id));
      }
    });

    await batch.commit();
  } catch (e) {
    console.error("Failed to save matches:", e);
  }
}

// ===== SOUND (localStorage — no need for network) =====

const SOUND_KEY = 'innings_lab_sound';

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