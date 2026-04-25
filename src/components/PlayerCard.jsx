import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAnimatedCounter } from '../hooks/useAnimations';
import { calculateStats, calculateTags } from '../utils/stats';

/**
 * SVG Crown icon for Run Leader badge
 */
function CrownIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}>
      <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5z" />
      <path d="M5 19h14a1 1 0 0 1 0 2H5a1 1 0 0 1 0-2z" />
    </svg>
  );
}

/**
 * Player avatar component with image or initials fallback
 */
function PlayerAvatar({ player, size = 36, isTopPlayer = false }) {
  const initials = player.name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const sizeStyle = { width: size, height: size, minWidth: size, minHeight: size };

  if (player.image) {
    return (
      <div className={`player-avatar ${isTopPlayer ? 'player-avatar-glow' : ''}`} style={sizeStyle}>
        <img
          src={player.image}
          alt={player.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
        />
      </div>
    );
  }

  return (
    <div
      className={`player-avatar player-avatar-initials ${isTopPlayer ? 'player-avatar-glow' : ''}`}
      style={{
        ...sizeStyle,
        fontFamily: 'var(--font-display)',
        fontSize: size * 0.38,
        fontWeight: 700,
        color: 'var(--color-neon-green)',
      }}
    >
      {initials}
    </div>
  );
}

function AnimatedStat({ label, value, suffix = '', color = 'var(--color-neon-green)', isDecimal = false }) {
  const animated = useAnimatedCounter(value, 700);
  const display = isDecimal ? animated.toFixed(1) : animated;

  return (
    <div className="flex flex-col items-center">
      <span className="text-xl font-bold tabular-nums" style={{ fontFamily: 'var(--font-mono)', color }}>
        {display}{suffix}
      </span>
      <span className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>
        {label}
      </span>
    </div>
  );
}

function DeleteConfirmation({ playerName, onConfirm, onCancel }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-[20px]"
      style={{ background: 'rgba(10, 10, 15, 0.92)', backdropFilter: 'blur(8px)', padding: '24px' }}
    >
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--color-danger)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 12 }}>
        <path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        <line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" />
      </svg>
      <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-display)' }}>
        Delete {playerName}?
      </p>
      <p className="text-xs mb-5 text-center" style={{ color: 'var(--color-text-muted)', maxWidth: 220 }}>
        This will remove the player and all their innings across all matches.
      </p>
      <div className="flex gap-2 w-full max-w-[240px]">
        <button onClick={onCancel} className="btn-ghost flex-1 justify-center" style={{ padding: '8px 14px', fontSize: '0.8rem' }}>Cancel</button>
        <button onClick={onConfirm} className="btn-danger flex-1 justify-center" style={{ padding: '8px 14px', fontSize: '0.8rem' }}>Delete</button>
      </div>
    </motion.div>
  );
}

/**
 * Player card — match-aware
 */
export default function PlayerCard({
  player, players, matches, viewInnings, awards, activeMatch,
  onLogExperiment, onViewAnalysis, onDeletePlayer, viewMode, index,
}) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Get this player's innings from the current view
  const playerInnings = viewInnings.filter(i => i.playerId === player.id);
  const stats = calculateStats(playerInnings);
  const tags = calculateTags(playerInnings, viewInnings, players);

  const isRunLeader = awards.runLeader?.id === player.id;
  const isVelocityKing = awards.velocityKing?.id === player.id;
  const isConsistencyCore = awards.consistencyCore?.id === player.id;
  const isPlayerOfDay = awards.playerOfTheDay?.id === player.id;
  const isTopPlayer = isRunLeader || isVelocityKing || isConsistencyCore || isPlayerOfDay;

  const badges = [];
  if (isRunLeader) badges.push({ text: 'Run Leader', className: 'badge-orange', icon: <CrownIcon size={12} /> });
  if (isVelocityKing) badges.push({ text: '⚡ Velocity King', className: 'badge-blue' });
  if (isConsistencyCore) badges.push({ text: '🧠 Consistency Core', className: 'badge-green' });
  if (isPlayerOfDay) badges.push({ text: '🏆 Player of the Day', className: 'badge-purple' });

  tags.forEach(tag => {
    const colorMap = { purple: 'badge-purple', yellow: 'badge-yellow', red: 'badge-red' };
    badges.push({ text: tag.text, className: colorMap[tag.color] || 'badge-green' });
  });

  const isGlowing = stats.strikeRate > 200 && stats.totalBalls >= 20;
  const hasNoMatch = !activeMatch;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ delay: index * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`glass-card relative overflow-hidden ${isRunLeader ? 'run-leader-card' : ''}`}
      style={{
        padding: '24px',
        ...(isGlowing ? {
          boxShadow: '0 0 40px rgba(57,255,20,0.15), 0 0 80px rgba(57,255,20,0.05)',
          borderColor: 'rgba(57,255,20,0.3)',
        } : {}),
      }}
      id={`player-card-${player.id}`}
    >
      <AnimatePresence>
        {showDeleteConfirm && (
          <DeleteConfirmation
            playerName={player.name}
            onConfirm={() => { setShowDeleteConfirm(false); onDeletePlayer(player.id); }}
            onCancel={() => setShowDeleteConfirm(false)}
          />
        )}
      </AnimatePresence>

      {/* Top: avatar + name + badges */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 mb-2">
            <PlayerAvatar player={player} size={38} isTopPlayer={isTopPlayer} />
            <h3 className="text-base font-bold truncate" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
              {player.name}
            </h3>
          </div>
          {badges.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {badges.map((badge, i) => (
                <motion.span key={i} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 + i * 0.05 }} className={`badge ${badge.className}`}>
                  {badge.icon && <span className="badge-icon">{badge.icon}</span>}
                  {badge.text}
                </motion.span>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="text-xs font-medium px-2.5 py-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--color-text-muted)', border: '1px solid var(--color-border-subtle)' }}>
            {stats.inningsCount} inn{stats.inningsCount !== 1 ? 's' : ''}
          </div>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="card-delete-btn"
            title="Delete player"
            id={`delete-player-${player.id}`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
        </div>
      </div>

      {/* Stats grid */}
      {stats.inningsCount > 0 ? (
        <>
          <div className="grid grid-cols-4 gap-3 py-4 px-2 rounded-xl mb-2" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border-subtle)' }}>
            <AnimatedStat label="Runs" value={stats.totalRuns} color="var(--color-neon-green)" />
            <AnimatedStat label="SR" value={stats.strikeRate} isDecimal color={isGlowing ? 'var(--color-neon-green)' : 'var(--color-electric-blue)'} />
            <AnimatedStat label="Avg" value={stats.battingAverage} isDecimal color="var(--color-purple-accent)" />
            <AnimatedStat label="HS" value={stats.highestScore} color="var(--color-orange-cap)" />
          </div>
          <div className="grid grid-cols-4 gap-3 py-3 px-2 rounded-xl mb-4" style={{ background: 'rgba(255,255,255,0.015)', border: '1px solid var(--color-border-subtle)' }}>
            <AnimatedStat label="2s" value={stats.totalTwos} color="var(--color-text-secondary)" />
            <AnimatedStat label="3s" value={stats.totalThrees} color="var(--color-text-secondary)" />
            <AnimatedStat label="4s" value={stats.totalFours} color="var(--color-neon-green)" />
            <AnimatedStat label="6s" value={stats.totalSixes} color="var(--color-purple-accent)" />
          </div>
        </>
      ) : (
        <div className="flex items-center justify-center py-6 rounded-xl mb-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed var(--color-border-glass)' }}>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            {viewMode === 'match' ? 'No innings this match 🏏' : 'No innings logged yet 🧪'}
          </p>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => onLogExperiment(player.id)}
          className={`flex-1 justify-center ${hasNoMatch ? 'btn-ghost' : 'btn-primary'}`}
          disabled={hasNoMatch}
          style={hasNoMatch ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
          id={`log-experiment-${player.id}`}
          title={hasNoMatch ? 'Start a match first' : ''}
        >
          🧪 Log Innings
        </button>
        <button
          onClick={() => onViewAnalysis(player.id)}
          className="btn-secondary flex-1 justify-center"
          id={`view-analysis-${player.id}`}
        >
          📊 Profile
        </button>
      </div>

      {/* Form indicator */}
      {stats.last5Form.length > 0 && (
        <div className="flex items-center gap-1.5 mt-3 justify-center">
          <span className="text-xs mr-1" style={{ color: 'var(--color-text-muted)' }}>Form:</span>
          {stats.last5Form.map((form, i) => (
            <div key={i} className={`form-dot ${form}`} title={form} />
          ))}
        </div>
      )}
    </motion.div>
  );
}
