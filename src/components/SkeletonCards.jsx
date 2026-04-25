import { motion } from 'framer-motion';

/**
 * Skeleton loader cards — shown during initial load
 */
export default function SkeletonCards({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.1 }}
          className="glass-card-static"
          style={{ padding: '24px' }}
        >
          {/* Name area */}
          <div className="flex items-center gap-3 mb-5">
            <div className="skeleton w-9 h-9 rounded-xl" />
            <div className="skeleton h-4 rounded-md" style={{ width: '120px' }} />
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-4 gap-3 mb-5">
            {[...Array(4)].map((_, j) => (
              <div key={j} className="flex flex-col items-center gap-2">
                <div className="skeleton h-5 w-10 rounded" />
                <div className="skeleton h-3 w-8 rounded" />
              </div>
            ))}
          </div>

          {/* Buttons */}
          <div className="flex gap-2">
            <div className="skeleton h-10 flex-1 rounded-xl" />
            <div className="skeleton h-10 flex-1 rounded-xl" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}
