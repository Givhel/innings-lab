import { motion, AnimatePresence } from 'framer-motion';

/**
 * SVG Crown icon for Run Leader
 */
function CrownIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
      style={{ color: 'var(--color-orange-cap)' }}
    >
      <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5z" />
      <path d="M5 19h14a1 1 0 0 1 0 2H5a1 1 0 0 1 0-2z" />
    </svg>
  );
}

/**
 * Leaderboard strip showing awards
 */
export default function AwardsBar({ awards, viewMode = 'allTime' }) {
  const items = [];

  if (awards.runLeader) {
    items.push({
      id: 'run-leader',
      icon: <CrownIcon />,
      iconIsComponent: true,
      label: 'Run Leader',
      name: awards.runLeader.name,
      value: `${awards.runLeader.stats.totalRuns} runs`,
      borderColor: 'rgba(255,107,53,0.3)',
      bgColor: 'rgba(255,107,53,0.06)',
      textColor: 'var(--color-orange-cap)',
    });
  }

  if (awards.velocityKing) {
    items.push({
      id: 'velocity-king',
      icon: '⚡',
      label: 'Velocity King',
      name: awards.velocityKing.name,
      value: `SR ${awards.velocityKing.stats.strikeRate.toFixed(1)}`,
      borderColor: 'rgba(0,212,255,0.3)',
      bgColor: 'rgba(0,212,255,0.06)',
      textColor: 'var(--color-electric-blue)',
    });
  }

  if (awards.consistencyCore) {
    items.push({
      id: 'consistency',
      icon: '🧠',
      label: 'Consistency Core',
      name: awards.consistencyCore.name,
      value: `Avg ${awards.consistencyCore.stats.battingAverage.toFixed(1)}`,
      borderColor: 'rgba(57,255,20,0.3)',
      bgColor: 'rgba(57,255,20,0.06)',
      textColor: 'var(--color-neon-green)',
    });
  }

  if (awards.playerOfTheDay) {
    items.push({
      id: 'potd',
      icon: '🏆',
      label: 'Player of the Day',
      name: awards.playerOfTheDay.name,
      value: 'Today\'s MVP',
      borderColor: 'rgba(168,85,247,0.3)',
      bgColor: 'rgba(168,85,247,0.06)',
      textColor: 'var(--color-purple-accent)',
    });
  }

  if (items.length === 0) return null;

  return (
    <div className="mb-8">
      <h2
        className="text-sm font-semibold mb-3 flex items-center gap-2"
        style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-display)', letterSpacing: '0.05em', textTransform: 'uppercase' }}
      >
        <span style={{ color: 'var(--color-neon-green)' }}>◆</span> Leaderboard
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <AnimatePresence mode="popLayout">
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ delay: i * 0.06, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="glass-elevated flex items-center gap-3 px-4 py-3"
              style={{
                border: `1px solid ${item.borderColor}`,
                background: item.bgColor,
              }}
              id={`award-${item.id}`}
            >
              {item.iconIsComponent ? (
                <span className="flex items-center justify-center" style={{ width: 32, height: 32 }}>{item.icon}</span>
              ) : (
                <span className="text-2xl">{item.icon}</span>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
                  {item.label}
                </p>
                <p
                  className="text-sm font-bold truncate"
                  style={{ color: item.textColor, fontFamily: 'var(--font-display)' }}
                >
                  {item.name}
                </p>
              </div>
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded-md shrink-0"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  color: 'var(--color-text-secondary)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {item.value}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
