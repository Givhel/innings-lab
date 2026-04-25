import { motion, AnimatePresence } from 'framer-motion';

/**
 * Performance insights toast notifications
 */
export default function InsightsToast({ insights, onDismiss }) {
  if (!insights || insights.length === 0) return null;

  const typeColors = {
    positive: { bg: 'rgba(57,255,20,0.1)', border: 'rgba(57,255,20,0.3)', text: 'var(--color-neon-green)' },
    negative: { bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', text: 'var(--color-danger)' },
    neutral: { bg: 'rgba(0,212,255,0.1)', border: 'rgba(0,212,255,0.3)', text: 'var(--color-electric-blue)' },
    milestone: { bg: 'rgba(168,85,247,0.1)', border: 'rgba(168,85,247,0.3)', text: 'var(--color-purple-accent)' },
    info: { bg: 'rgba(255,255,255,0.05)', border: 'rgba(255,255,255,0.1)', text: 'var(--color-text-secondary)' },
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm" id="insights-container">
      <AnimatePresence>
        {insights.map((insight, i) => {
          const colors = typeColors[insight.type] || typeColors.info;
          return (
            <motion.div
              key={`${insight.text}-${i}`}
              initial={{ opacity: 0, x: 40, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.9 }}
              transition={{ delay: i * 0.1, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="glass-elevated flex items-center gap-3 px-4 py-3 cursor-pointer"
              style={{
                background: colors.bg,
                border: `1px solid ${colors.border}`,
              }}
              onClick={onDismiss}
            >
              <span className="text-lg">📊</span>
              <p className="text-sm font-medium flex-1" style={{ color: colors.text }}>
                {insight.text}
              </p>
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>✕</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
