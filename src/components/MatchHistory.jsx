import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Match History panel — shows all completed matches
 */
export default function MatchHistory({ matches, players, isOpen, onClose, onDeleteMatch }) {
  const [deletingId, setDeletingId] = useState(null);

  function handleDelete(matchId) {
    if (deletingId === matchId) {
      onDeleteMatch(matchId);
      setDeletingId(null);
    } else {
      setDeletingId(matchId);
      setTimeout(() => setDeletingId(prev => prev === matchId ? null : prev), 3000);
    }
  }

  function getMatchSummary(match) {
    const innings = match.innings || [];
    const totalRuns = innings.reduce((s, i) => s + i.runs, 0);
    const totalInnings = innings.length;
    const uniquePlayers = new Set(innings.map(i => i.playerId));

    // Best performer
    let bestPlayer = null;
    let bestRuns = -1;
    uniquePlayers.forEach(pid => {
      const pRuns = innings.filter(i => i.playerId === pid).reduce((s, i) => s + i.runs, 0);
      if (pRuns > bestRuns) {
        bestRuns = pRuns;
        bestPlayer = players.find(p => p.id === pid);
      }
    });

    return { totalRuns, totalInnings, playerCount: uniquePlayers.size, bestPlayer, bestRuns };
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }} className="modal-overlay" onClick={onClose}
          style={{ alignItems: 'flex-start', paddingTop: '40px' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card-static w-full max-w-2xl"
            style={{
              padding: '32px',
              background: 'var(--color-surface-modal)',
              border: '1px solid rgba(168,85,247,0.15)',
              maxHeight: '85vh',
              overflowY: 'auto',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
                  Match History 📋
                </h2>
                <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
                  {matches.length} completed match{matches.length !== 1 ? 'es' : ''}
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  color: 'var(--color-text-muted)',
                  border: '1px solid var(--color-border-subtle)',
                  cursor: 'pointer',
                }}
              >
                ×
              </button>
            </div>

            {matches.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed var(--color-border-glass)' }}>
                <span className="text-4xl mb-3">🏏</span>
                <p style={{ color: 'var(--color-text-muted)' }}>No matches completed yet</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {matches.map((match, i) => {
                  const summary = getMatchSummary(match);
                  const isArmed = deletingId === match.id;
                  const duration = match.endTime && match.startTime
                    ? Math.round((match.endTime - match.startTime) / 60000)
                    : null;

                  return (
                    <motion.div
                      key={match.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="match-history-card"
                      style={{
                        border: isArmed ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid var(--color-border-subtle)',
                        background: isArmed ? 'rgba(239, 68, 68, 0.06)' : 'rgba(255,255,255,0.02)',
                      }}
                    >
                      {/* Top row: date + delete */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-electric-blue)' }}>
                            {match.date}
                          </span>
                          {duration !== null && (
                            <span className="text-xs px-2 py-0.5 rounded-md"
                              style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--color-text-muted)' }}>
                              {duration}m
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => handleDelete(match.id)}
                          className={`innings-delete-btn ${isArmed ? 'armed' : ''}`}
                          style={{ opacity: isArmed ? 1 : 0.5 }}
                          title={isArmed ? 'Click again to confirm' : 'Delete match'}
                        >
                          {isArmed ? (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          ) : (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
                          )}
                        </button>
                      </div>

                      {/* Stats row */}
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-lg font-bold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-neon-green)' }}>
                            {summary.totalRuns}
                          </p>
                          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Total Runs</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text-secondary)' }}>
                            {summary.totalInnings}
                          </p>
                          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Innings</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text-secondary)' }}>
                            {summary.playerCount}
                          </p>
                          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Players</p>
                        </div>
                      </div>

                      {/* Best performer */}
                      {summary.bestPlayer && (
                        <div className="mt-3 pt-3 flex items-center gap-2"
                          style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--color-orange-cap)" style={{ flexShrink: 0 }}>
                            <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5z" />
                            <path d="M5 19h14a1 1 0 0 1 0 2H5a1 1 0 0 1 0-2z" />
                          </svg>
                          <span className="text-xs font-medium" style={{ color: 'var(--color-orange-cap)' }}>
                            {summary.bestPlayer.name}
                          </span>
                          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                            — {summary.bestRuns} runs
                          </span>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
