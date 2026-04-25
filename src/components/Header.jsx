import { motion } from 'framer-motion';

/**
 * Header / Navbar for Innings Lab
 */
export default function Header({
  onAddPlayer,
  soundEnabled,
  onToggleSound,
  playerCount,
  activeMatch,
  onStartMatch,
  onEndMatch,
  onShowHistory,
  matchCount,
}) {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-50 glass-card-static"
      style={{
        borderRadius: 0,
        borderTop: 'none',
        borderLeft: 'none',
        borderRight: 'none',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        padding: '14px 24px',
      }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 flex-wrap">
        {/* Logo / Brand */}
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center w-10 h-10 rounded-xl"
            style={{
              background: 'linear-gradient(135deg, rgba(57,255,20,0.2), rgba(0,212,255,0.15))',
              border: '1px solid rgba(57,255,20,0.3)',
            }}
          >
            <span className="text-xl">🧪</span>
          </div>
          <div>
            <h1
              className="text-lg font-bold tracking-tight"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}
            >
              Innings Lab
            </h1>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)', marginTop: '-2px' }}>
              Cricket Analytics Dashboard
            </p>
          </div>
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            className="btn-ghost"
            style={{ padding: '8px 12px', fontSize: '0.8rem' }}
            title={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
            id="sound-toggle"
          >
            {soundEnabled ? '🔊' : '🔇'}
          </button>

          {/* Match History */}
          {matchCount > 0 && (
            <button
              onClick={onShowHistory}
              className="btn-ghost"
              style={{ padding: '8px 14px', fontSize: '0.8rem' }}
              id="match-history-btn"
            >
              📋 History
              <span
                className="text-xs ml-1 px-1.5 py-0.5 rounded-md"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  color: 'var(--color-text-muted)',
                  fontSize: '0.65rem',
                }}
              >
                {matchCount}
              </span>
            </button>
          )}

          {/* Add Player */}
          <button
            onClick={onAddPlayer}
            className="btn-ghost"
            style={{ padding: '8px 14px', fontSize: '0.8rem' }}
            id="add-player-btn"
          >
            <span style={{ fontSize: '1rem' }}>+</span>
            Add Player
          </button>

          {/* Start / End Match */}
          {activeMatch ? (
            <button
              onClick={onEndMatch}
              className="btn-danger"
              style={{ padding: '8px 14px', fontSize: '0.8rem' }}
              id="end-match-btn"
            >
              🏁 End Match
            </button>
          ) : (
            <button
              onClick={onStartMatch}
              className="btn-primary"
              id="start-match-btn"
            >
              🏏 Start Match
            </button>
          )}
        </div>
      </div>
    </motion.header>
  );
}
