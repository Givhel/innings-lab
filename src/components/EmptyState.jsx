import { motion } from 'framer-motion';

/**
 * Empty state — shown when no players exist
 */
export default function EmptyState({ onAddPlayer }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center justify-center py-24 px-6"
    >
      {/* Lab flask animation */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="mb-6"
      >
        <div
          className="w-28 h-28 rounded-3xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgba(57,255,20,0.1), rgba(0,212,255,0.08))',
            border: '1px solid rgba(57,255,20,0.15)',
            boxShadow: '0 20px 60px rgba(57,255,20,0.05)',
          }}
        >
          <span className="text-5xl">🧪</span>
        </div>
      </motion.div>

      <h2
        className="text-2xl font-bold mb-3 text-center"
        style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}
      >
        The Lab is Empty
      </h2>
      <p
        className="text-center max-w-md mb-8 leading-relaxed"
        style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}
      >
        Add your first player to begin tracking cricket experiments.
        Transform casual hostel cricket into a data-driven competition.
      </p>

      <button onClick={onAddPlayer} className="btn-primary" style={{ padding: '14px 28px', fontSize: '1rem' }}>
        <span className="text-lg">+</span>
        Add First Player
      </button>

      {/* Subtle decorative dots */}
      <div className="flex gap-1.5 mt-12">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ opacity: [0.2, 0.6, 0.2] }}
            transition={{ duration: 2, delay: i * 0.3, repeat: Infinity }}
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: 'var(--color-neon-green)' }}
          />
        ))}
      </div>
    </motion.div>
  );
}
