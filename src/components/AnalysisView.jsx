import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  PointElement, LineElement, Title, Tooltip, Filler,
} from 'chart.js';
import { calculateStats, getPlayerInnings, getPlayerMatchHistory } from '../utils/stats';
import { useAnimatedCounter } from '../hooks/useAnimations';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler);

function AnalysisAvatar({ player }) {
  const initials = player.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  if (player.image) {
    return (
      <div className="player-avatar player-avatar-glow" style={{ width: 48, height: 48 }}>
        <img src={player.image} alt={player.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
      </div>
    );
  }
  return (
    <div className="player-avatar player-avatar-initials player-avatar-glow"
      style={{ width: 48, height: 48, fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-electric-blue)' }}>
      {initials}
    </div>
  );
}

function StatBlock({ label, value, suffix = '', color, icon, isDecimal = false }) {
  const animated = useAnimatedCounter(value, 700);
  const display = isDecimal ? animated.toFixed(1) : animated;
  return (
    <div className="flex flex-col items-center p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border-subtle)' }}>
      <span className="text-lg mb-1">{icon}</span>
      <span className="text-2xl font-bold tabular-nums" style={{ fontFamily: 'var(--font-mono)', color }}>{display}{suffix}</span>
      <span className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>{label}</span>
    </div>
  );
}

export default function AnalysisView({ player, matches, isOpen, onClose, onDeleteInnings }) {
  // Career innings
  const allInnings = useMemo(() => getPlayerInnings(player.id, matches), [player.id, matches]);
  const careerStats = useMemo(() => calculateStats(allInnings), [allInnings]);
  const matchHistory = useMemo(() => getPlayerMatchHistory(player.id, matches), [player.id, matches]);

  const [deletingKey, setDeletingKey] = useState(null);

  // Chart data
  const chartData = useMemo(() => {
    if (allInnings.length === 0) return null;
    const sorted = [...allInnings].sort((a, b) => (a.matchStartTime || 0) - (b.matchStartTime || 0));
    const labels = sorted.map((_, i) => `Inn ${i + 1}`);
    const data = sorted.map(inn => inn.runs);
    return {
      labels,
      datasets: [{
        label: 'Runs', data, fill: true,
        borderColor: '#39ff14', backgroundColor: 'rgba(57, 255, 20, 0.08)',
        borderWidth: 2,
        pointBackgroundColor: data.map(r => r >= 50 ? '#ff6b35' : r >= 30 ? '#00d4ff' : '#39ff14'),
        pointBorderColor: 'transparent', pointRadius: 5, pointHoverRadius: 8, tension: 0.4,
      }],
    };
  }, [allInnings]);

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15,15,25,0.95)', titleColor: '#f0f0f5', bodyColor: '#9ca3af',
        borderColor: 'rgba(57,255,20,0.2)', borderWidth: 1, cornerRadius: 10, padding: 12,
        bodyFont: { family: 'Inter' },
        callbacks: {
          label: (ctx) => {
            const sorted = [...allInnings].sort((a, b) => (a.matchStartTime || 0) - (b.matchStartTime || 0));
            const inn = sorted[ctx.dataIndex];
            if (!inn) return '';
            return `${inn.runs}${inn.out ? '' : '*'} (${inn.balls}b) | SR: ${inn.balls > 0 ? ((inn.runs / inn.balls) * 100).toFixed(1) : '0.0'}`;
          },
        },
      },
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 11 } } },
      y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 11 } }, beginAtZero: true },
    },
  };

  function handleDeleteInnings(matchId, globalIdx) {
    // Find the index of this player's innings within that specific match
    const match = matches.find(m => m.id === matchId);
    if (!match) return;

    // Find the actual index in match.innings for this player's globalIdx-th innings in that match
    let playerCount = 0;
    for (let i = 0; i < match.innings.length; i++) {
      if (match.innings[i].playerId === player.id) {
        if (playerCount === globalIdx) {
          const key = `${matchId}-${i}`;
          if (deletingKey === key) {
            onDeleteInnings(matchId, i);
            setDeletingKey(null);
          } else {
            setDeletingKey(key);
            setTimeout(() => setDeletingKey(prev => prev === key ? null : prev), 3000);
          }
          return;
        }
        playerCount++;
      }
    }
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
            style={{ padding: '32px', background: 'var(--color-surface-modal)', border: '1px solid rgba(0,212,255,0.15)', maxHeight: '85vh', overflowY: 'auto' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <AnalysisAvatar player={player} />
                <div>
                  <h2 className="text-xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
                    {player.name}
                  </h2>
                  <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                    Career: {careerStats.matchesPlayed} match{careerStats.matchesPlayed !== 1 ? 'es' : ''} · {careerStats.inningsCount} innings
                  </p>
                </div>
              </div>
              <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
                style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--color-text-muted)', border: '1px solid var(--color-border-subtle)', cursor: 'pointer' }}
                id="analysis-close-btn">×</button>
            </div>

            {careerStats.inningsCount === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed var(--color-border-glass)' }}>
                <span className="text-4xl mb-3">🧪</span>
                <p style={{ color: 'var(--color-text-muted)' }}>No experiments logged yet</p>
              </div>
            ) : (
              <>
                {/* Primary stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  <StatBlock label="Total Runs" value={careerStats.totalRuns} color="var(--color-neon-green)" icon="🏏" />
                  <StatBlock label="Strike Rate" value={careerStats.strikeRate} color="var(--color-electric-blue)" icon="⚡" isDecimal />
                  <StatBlock label="Average" value={careerStats.battingAverage} color="var(--color-purple-accent)" icon="🧠" isDecimal />
                  <StatBlock label="Highest" value={careerStats.highestScore} color="var(--color-orange-cap)" icon="🏆" />
                </div>

                {/* Secondary stats */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-6">
                  <StatBlock label="Balls" value={careerStats.totalBalls} color="var(--color-text-secondary)" icon="🎾" />
                  <StatBlock label="Matches" value={careerStats.matchesPlayed} color="var(--color-text-secondary)" icon="📊" />
                  <StatBlock label="2s" value={careerStats.totalTwos} color="var(--color-text-secondary)" icon="✌️" />
                  <StatBlock label="3s" value={careerStats.totalThrees} color="var(--color-text-secondary)" icon="🤟" />
                  <StatBlock label="4s" value={careerStats.totalFours} color="var(--color-neon-green)" icon="4️⃣" />
                  <StatBlock label="6s" value={careerStats.totalSixes} color="var(--color-purple-accent)" icon="6️⃣" />
                </div>

                {/* Form */}
                <div className="flex items-center gap-3 mb-6 px-4 py-3 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border-subtle)' }}>
                  <span className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Recent Form:</span>
                  <div className="flex gap-2">
                    {careerStats.last5Form.map((form, i) => (
                      <div key={i} className={`form-dot ${form}`} title={form} style={{ width: 12, height: 12 }} />
                    ))}
                  </div>
                  <span className="text-xs ml-auto" style={{ color: 'var(--color-text-muted)' }}>
                    Last {careerStats.last5Form.length} innings
                  </span>
                </div>

                {/* Chart */}
                {chartData && (
                  <div className="mb-6 p-4 rounded-xl"
                    style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border-subtle)', height: '260px' }}>
                    <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text-secondary)', fontFamily: 'var(--font-display)' }}>
                      📈 Runs Over Time
                    </h3>
                    <div style={{ height: '200px' }}>
                      <Line data={chartData} options={chartOptions} />
                    </div>
                  </div>
                )}

                {/* Match History */}
                {matchHistory.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text-secondary)', fontFamily: 'var(--font-display)' }}>
                      🏟️ Match History
                    </h3>
                    <div className="flex flex-col gap-2">
                      {matchHistory.map((mh, i) => {
                        const sr = mh.totalBalls > 0 ? ((mh.totalRuns / mh.totalBalls) * 100).toFixed(0) : '0';
                        return (
                          <motion.div
                            key={mh.matchId}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.03 }}
                            className="innings-row"
                            style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border-subtle)' }}
                          >
                            <span className="text-xs font-medium" style={{ color: 'var(--color-electric-blue)', fontFamily: 'var(--font-mono)', minWidth: 80 }}>
                              {mh.date}
                            </span>
                            <span className="text-sm font-semibold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-neon-green)' }}>
                              {mh.totalRuns} runs
                            </span>
                            <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                              {mh.inningsCount} inn{mh.inningsCount !== 1 ? 's' : ''} · SR {sr}
                            </span>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* All Innings List */}
                <div>
                  <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text-secondary)', fontFamily: 'var(--font-display)' }}>
                    🧪 All Innings
                  </h3>
                  <div className="flex flex-col gap-2">
                    {(() => {
                      // Group innings by match, but keep track of per-match index
                      const grouped = {};
                      allInnings.forEach(inn => {
                        if (!grouped[inn.matchId]) grouped[inn.matchId] = [];
                        grouped[inn.matchId].push(inn);
                      });

                      // Flatten with match context, newest first
                      const sorted = [...allInnings].sort((a, b) => (b.matchStartTime || 0) - (a.matchStartTime || 0));

                      return sorted.map((inn, i) => {
                        const sr = inn.balls > 0 ? (inn.runs / inn.balls) * 100 : 0;
                        const isRecent = i < 5;
                        let dotColor = 'poor';
                        if (inn.runs >= 40 || sr >= 180) dotColor = 'excellent';
                        else if (inn.runs >= 25 || sr >= 130) dotColor = 'good';
                        else if (inn.runs >= 10 || sr >= 80) dotColor = 'average';

                        // Find the index of this innings within its match (for this player only)
                        const matchInnings = grouped[inn.matchId] || [];
                        const inMatchIdx = matchInnings.indexOf(inn);

                        const key = `${inn.matchId}-${inMatchIdx}`;
                        const isArmed = deletingKey === key;

                        return (
                          <motion.div
                            key={`${inn.matchId}-${i}`}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.02, duration: 0.25 }}
                            className="innings-row"
                            style={{
                              background: isArmed ? 'rgba(239, 68, 68, 0.08)' : isRecent ? 'rgba(57,255,20,0.04)' : 'rgba(255,255,255,0.02)',
                              border: `1px solid ${isArmed ? 'rgba(239, 68, 68, 0.25)' : isRecent ? 'rgba(57,255,20,0.12)' : 'var(--color-border-subtle)'}`,
                            }}
                          >
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <span className={`form-dot ${dotColor}`} style={{ width: 8, height: 8, flexShrink: 0 }} />
                              <span className="text-sm font-semibold" style={{ fontFamily: 'var(--font-mono)', color: isRecent ? 'var(--color-neon-green)' : 'var(--color-text-secondary)' }}>
                                {inn.runs}{inn.out ? '' : '*'} ({inn.balls}b)
                              </span>
                              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>SR {sr.toFixed(0)}</span>
                              <span className="text-xs hidden sm:inline" style={{ color: 'var(--color-text-muted)' }}>
                                · {inn.twos || 0}×2 {inn.threes || 0}×3 {inn.fours}×4 {inn.sixes}×6
                              </span>
                            </div>
                            <span className="text-xs shrink-0" style={{ color: 'var(--color-text-muted)' }}>
                              {inn.matchDate}
                            </span>
                            <button
                              onClick={() => handleDeleteInnings(inn.matchId, inMatchIdx)}
                              className={`innings-delete-btn ${isArmed ? 'armed' : ''}`}
                              title={isArmed ? 'Click again to confirm' : 'Delete innings'}
                            >
                              {isArmed ? (
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                              ) : (
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                              )}
                            </button>
                          </motion.div>
                        );
                      });
                    })()}
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
