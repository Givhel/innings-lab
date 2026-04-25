import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Log Experiment modal — add innings to a player
 */
export default function LogExperimentModal({ isOpen, onClose, players, onSubmit, preselectedPlayerId }) {
  const [selectedPlayer, setSelectedPlayer] = useState('');
  const [runs, setRuns] = useState('');
  const [balls, setBalls] = useState('');
  const [fours, setFours] = useState('');
  const [sixes, setSixes] = useState('');
  const [twos, setTwos] = useState('');
  const [threes, setThrees] = useState('');
  const [isOut, setIsOut] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (preselectedPlayerId) {
      setSelectedPlayer(preselectedPlayerId);
    }
  }, [preselectedPlayerId]);

  function resetForm() {
    setSelectedPlayer(preselectedPlayerId || '');
    setRuns('');
    setBalls('');
    setFours('');
    setSixes('');
    setTwos('');
    setThrees('');
    setIsOut(false);
    setErrors({});
  }

  function validate() {
    const errs = {};
    if (!selectedPlayer) errs.player = 'Select a player';
    if (runs === '' || isNaN(runs) || Number(runs) < 0) errs.runs = 'Enter valid runs';
    if (balls === '' || isNaN(balls) || Number(balls) < 0) errs.balls = 'Enter valid balls';
    if (fours !== '' && (isNaN(fours) || Number(fours) < 0)) errs.fours = 'Invalid';
    if (sixes !== '' && (isNaN(sixes) || Number(sixes) < 0)) errs.sixes = 'Invalid';
    if (twos !== '' && (isNaN(twos) || Number(twos) < 0)) errs.twos = 'Invalid';
    if (threes !== '' && (isNaN(threes) || Number(threes) < 0)) errs.threes = 'Invalid';

    // Boundary sanity check
    const runsNum = Number(runs) || 0;
    const foursNum = Number(fours) || 0;
    const sixesNum = Number(sixes) || 0;
    const twosNum = Number(twos) || 0;
    const threesNum = Number(threes) || 0;
    const computedRuns = twosNum * 2 + threesNum * 3 + foursNum * 4 + sixesNum * 6;
    if (computedRuns > runsNum) {
      errs.fours = 'Scored runs from 2s/3s/4s/6s exceed total';
    }

    const ballsNum = Number(balls) || 0;
    if (ballsNum > 0 && foursNum + sixesNum + twosNum + threesNum > ballsNum) {
      errs.sixes = 'Shot count exceeds balls';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    const innings = {
      runs: Number(runs),
      balls: Number(balls),
      fours: Number(fours) || 0,
      sixes: Number(sixes) || 0,
      twos: Number(twos) || 0,
      threes: Number(threes) || 0,
      out: isOut,
    };

    onSubmit(selectedPlayer, innings);
    resetForm();
    onClose();
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="modal-overlay"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card-static w-full max-w-lg"
            style={{
              padding: '32px',
              background: 'var(--color-surface-modal)',
              border: '1px solid rgba(57,255,20,0.15)',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2
                  className="text-xl font-bold"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}
                >
                  Log Experiment 🧪
                </h2>
                <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
                  Record a new innings
                </p>
              </div>
              <button
                onClick={handleClose}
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

            <form onSubmit={handleSubmit}>
              {/* Player select */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                  Player
                </label>
                <select
                  value={selectedPlayer}
                  onChange={(e) => { setSelectedPlayer(e.target.value); setErrors(prev => ({ ...prev, player: undefined })); }}
                  className="input-field"
                  style={{ cursor: 'pointer' }}
                  id="experiment-player-select"
                >
                  <option value="">Select a player...</option>
                  {players.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                {errors.player && <p className="text-xs mt-1" style={{ color: 'var(--color-danger)' }}>{errors.player}</p>}
              </div>

              {/* Runs & Balls */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                    Runs Scored
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={runs}
                    onChange={(e) => { setRuns(e.target.value); setErrors(prev => ({ ...prev, runs: undefined })); }}
                    placeholder="0"
                    className="input-field"
                    id="experiment-runs"
                  />
                  {errors.runs && <p className="text-xs mt-1" style={{ color: 'var(--color-danger)' }}>{errors.runs}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                    Balls Faced
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={balls}
                    onChange={(e) => { setBalls(e.target.value); setErrors(prev => ({ ...prev, balls: undefined })); }}
                    placeholder="0"
                    className="input-field"
                    id="experiment-balls"
                  />
                  {errors.balls && <p className="text-xs mt-1" style={{ color: 'var(--color-danger)' }}>{errors.balls}</p>}
                </div>
              </div>

              {/* 2s & 3s */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                    Number of 2s
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={twos}
                    onChange={(e) => { setTwos(e.target.value); setErrors(prev => ({ ...prev, twos: undefined })); }}
                    placeholder="0"
                    className="input-field"
                    id="experiment-twos"
                  />
                  {errors.twos && <p className="text-xs mt-1" style={{ color: 'var(--color-danger)' }}>{errors.twos}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                    Number of 3s
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={threes}
                    onChange={(e) => { setThrees(e.target.value); setErrors(prev => ({ ...prev, threes: undefined })); }}
                    placeholder="0"
                    className="input-field"
                    id="experiment-threes"
                  />
                  {errors.threes && <p className="text-xs mt-1" style={{ color: 'var(--color-danger)' }}>{errors.threes}</p>}
                </div>
              </div>

              {/* 4s & 6s */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                    Number of 4s
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={fours}
                    onChange={(e) => { setFours(e.target.value); setErrors(prev => ({ ...prev, fours: undefined })); }}
                    placeholder="0"
                    className="input-field"
                    id="experiment-fours"
                  />
                  {errors.fours && <p className="text-xs mt-1" style={{ color: 'var(--color-danger)' }}>{errors.fours}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                    Number of 6s
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={sixes}
                    onChange={(e) => { setSixes(e.target.value); setErrors(prev => ({ ...prev, sixes: undefined })); }}
                    placeholder="0"
                    className="input-field"
                    id="experiment-sixes"
                  />
                  {errors.sixes && <p className="text-xs mt-1" style={{ color: 'var(--color-danger)' }}>{errors.sixes}</p>}
                </div>
              </div>

              {/* Out toggle */}
              <div className="flex items-center justify-between mb-6 px-1">
                <div>
                  <span className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                    Dismissal Status
                  </span>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                    {isOut ? 'Player was Out' : 'Not Out'}
                  </p>
                </div>
                <div
                  className={`toggle-switch ${isOut ? 'active' : ''}`}
                  onClick={() => setIsOut(!isOut)}
                  role="switch"
                  aria-checked={isOut}
                  id="experiment-out-toggle"
                >
                  <div className="toggle-knob" />
                </div>
              </div>

              {/* Submit */}
              <div className="flex gap-3">
                <button type="button" onClick={handleClose} className="btn-ghost flex-1 justify-center">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1 justify-center" id="experiment-submit">
                  🧪 Log Experiment
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
