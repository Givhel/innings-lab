import { useState, useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

// Components
import Header from './components/Header';
import PlayerCard from './components/PlayerCard';
import AddPlayerModal from './components/AddPlayerModal';
import LogExperimentModal from './components/LogExperimentModal';
import AnalysisView from './components/AnalysisView';
import AwardsBar from './components/AwardsBar';
import InsightsToast from './components/InsightsToast';
import EmptyState from './components/EmptyState';
import SkeletonCards from './components/SkeletonCards';
import MatchHistory from './components/MatchHistory';

// Utils
import {
  loadPlayers, savePlayers,
  loadMatches, saveMatches,
  generateId,
  getSoundEnabled, setSoundEnabled,
} from './utils/storage';
import {
  calculateAwards, generateInsights,
  getPlayerInnings,
} from './utils/stats';
import { playSuccessSound, playMilestoneSound, playClickSound } from './utils/sounds';

function App() {
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [soundEnabled, setSoundEnabledState] = useState(true);
  const [insights, setInsights] = useState([]);
  const [viewMode, setViewMode] = useState('career'); // 'match' | 'career'

  // Modal / panel states
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [showLogExperiment, setShowLogExperiment] = useState(false);
  const [logExperimentPlayerId, setLogExperimentPlayerId] = useState(null);
  const [analysisPlayerId, setAnalysisPlayerId] = useState(null);
  const [showMatchHistory, setShowMatchHistory] = useState(false);

  // ===== COMPUTED =====

  const activeMatch = useMemo(
    () => matches.find(m => m.status === 'active') || null,
    [matches]
  );

  const completedMatches = useMemo(
    () => matches.filter(m => m.status === 'completed').sort((a, b) => b.startTime - a.startTime),
    [matches]
  );

  // Flatten innings based on current view mode
  const viewInnings = useMemo(() => {
    if (viewMode === 'match' && activeMatch) {
      return (activeMatch.innings || []).map(inn => ({
        ...inn,
        matchId: activeMatch.id,
        matchDate: activeMatch.date,
        matchStartTime: activeMatch.startTime,
      }));
    }
    // Career: all matches
    const all = [];
    matches.forEach(m => {
      (m.innings || []).forEach(inn => {
        all.push({
          ...inn,
          matchId: m.id,
          matchDate: m.date,
          matchStartTime: m.startTime,
        });
      });
    });
    return all;
  }, [matches, viewMode, activeMatch]);

  const awards = useMemo(
    () => calculateAwards(players, viewInnings),
    [players, viewInnings]
  );

  // ===== LIFECYCLE =====

  useEffect(() => {
    const timer = setTimeout(() => {
      setPlayers(loadPlayers());
      setMatches(loadMatches());
      setSoundEnabledState(getSoundEnabled());
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loading) savePlayers(players);
  }, [players, loading]);

  useEffect(() => {
    if (!loading) saveMatches(matches);
  }, [matches, loading]);

  // Auto-switch to match view when a match starts
  useEffect(() => {
    if (activeMatch) setViewMode('match');
  }, [activeMatch?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ===== MATCH HANDLERS =====

  const handleStartMatch = useCallback(() => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const newMatch = {
      id: generateId(),
      date: dateStr,
      startTime: Date.now(),
      endTime: null,
      status: 'active',
      innings: [],
    };
    setMatches(prev => [...prev, newMatch]);
    setViewMode('match');
    if (soundEnabled) playMilestoneSound();
  }, [soundEnabled]);

  const handleEndMatch = useCallback(() => {
    if (!activeMatch) return;
    setMatches(prev =>
      prev.map(m =>
        m.id === activeMatch.id
          ? { ...m, status: 'completed', endTime: Date.now() }
          : m
      )
    );
    setViewMode('career');
    if (soundEnabled) playClickSound();
  }, [activeMatch, soundEnabled]);

  const handleDeleteMatch = useCallback((matchId) => {
    setMatches(prev => prev.filter(m => m.id !== matchId));
    if (soundEnabled) playClickSound();
  }, [soundEnabled]);

  // ===== PLAYER HANDLERS =====

  const handleAddPlayer = useCallback((name, image = null) => {
    const newPlayer = {
      id: generateId(),
      name,
      image,
    };
    setPlayers(prev => [...prev, newPlayer]);
    if (soundEnabled) playSuccessSound();
  }, [soundEnabled]);

  const handleDeletePlayer = useCallback((playerId) => {
    setPlayers(prev => prev.filter(p => p.id !== playerId));
    // Also remove their innings from all matches
    setMatches(prev =>
      prev.map(m => ({
        ...m,
        innings: m.innings.filter(inn => inn.playerId !== playerId),
      }))
    );
    setAnalysisPlayerId(prev => prev === playerId ? null : prev);
    if (soundEnabled) playClickSound();
  }, [soundEnabled]);

  // ===== INNINGS HANDLERS =====

  const handleLogExperiment = useCallback((playerId, inningsData) => {
    if (!activeMatch) return;

    const innings = {
      playerId,
      runs: inningsData.runs,
      balls: inningsData.balls,
      fours: inningsData.fours,
      sixes: inningsData.sixes,
      twos: inningsData.twos,
      threes: inningsData.threes,
      out: inningsData.out,
    };

    setMatches(prev =>
      prev.map(m =>
        m.id === activeMatch.id
          ? { ...m, innings: [...m.innings, innings] }
          : m
      )
    );

    // Generate insights — gather all career innings for this player + the new one
    const allPlayerInnings = getPlayerInnings(playerId, matches);
    allPlayerInnings.push({ ...innings, matchId: activeMatch.id, matchDate: activeMatch.date, matchStartTime: activeMatch.startTime });
    const newInsights = generateInsights(allPlayerInnings, innings);
    setInsights(newInsights);
    setTimeout(() => setInsights([]), 5000);

    // Milestone checks
    if (innings.runs >= 50) {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#39ff14', '#00d4ff', '#ff6b35', '#a855f7', '#f59e0b'],
      });
      if (soundEnabled) playMilestoneSound();
    } else {
      if (soundEnabled) playSuccessSound();
    }
  }, [activeMatch, matches, soundEnabled]);

  const handleDeleteInnings = useCallback((matchId, inningsIndex) => {
    setMatches(prev =>
      prev.map(m => {
        if (m.id !== matchId) return m;
        const updated = [...m.innings];
        updated.splice(inningsIndex, 1);
        return { ...m, innings: updated };
      })
    );
  }, []);

  const handleOpenLogExperiment = useCallback((playerId) => {
    if (!activeMatch) {
      // Prompt user — can't log without active match
      return;
    }
    setLogExperimentPlayerId(playerId || null);
    setShowLogExperiment(true);
    if (soundEnabled) playClickSound();
  }, [activeMatch, soundEnabled]);

  const handleViewAnalysis = useCallback((playerId) => {
    setAnalysisPlayerId(playerId);
    if (soundEnabled) playClickSound();
  }, [soundEnabled]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabledState(prev => {
      const next = !prev;
      setSoundEnabled(next);
      return next;
    });
  }, []);

  const handleDismissInsights = useCallback(() => setInsights([]), []);

  const analysisPlayer = analysisPlayerId ? players.find(p => p.id === analysisPlayerId) : null;

  return (
    <div className="min-h-screen">
      <Header
        onAddPlayer={() => { setShowAddPlayer(true); if (soundEnabled) playClickSound(); }}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        playerCount={players.length}
        activeMatch={activeMatch}
        onStartMatch={handleStartMatch}
        onEndMatch={handleEndMatch}
        onShowHistory={() => { setShowMatchHistory(true); if (soundEnabled) playClickSound(); }}
        matchCount={completedMatches.length}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {loading ? (
          <SkeletonCards count={3} />
        ) : players.length === 0 ? (
          <EmptyState onAddPlayer={() => setShowAddPlayer(true)} />
        ) : (
          <>
            {/* Active Match Banner */}
            {activeMatch && (
              <div className="match-banner active mb-6" id="active-match-banner">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="match-live-dot" />
                  <div>
                    <p className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-neon-green)' }}>
                      Match In Progress
                    </p>
                    <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                      {activeMatch.date} · {activeMatch.innings.length} innings logged
                    </p>
                  </div>
                </div>
                <button onClick={handleEndMatch} className="btn-danger" style={{ padding: '6px 14px', fontSize: '0.78rem' }}>
                  🏁 End Match
                </button>
              </div>
            )}

            {/* No active match prompt */}
            {!activeMatch && (
              <div className="match-banner idle mb-6" id="no-match-banner">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><polyline points="12,6 12,12 16,14" />
                  </svg>
                  <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                    No active match. Start a match to log innings.
                  </p>
                </div>
                <button onClick={handleStartMatch} className="btn-primary" style={{ padding: '6px 14px', fontSize: '0.78rem' }}>
                  🏏 Start Match
                </button>
              </div>
            )}

            {/* View Mode Toggle */}
            <div className="flex items-center justify-center mb-8">
              <div className="view-mode-toggle" id="view-mode-toggle">
                <button
                  className={`view-mode-btn ${viewMode === 'match' ? 'active' : ''}`}
                  onClick={() => setViewMode('match')}
                  disabled={!activeMatch}
                  style={!activeMatch ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
                  id="view-mode-match"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                  </svg>
                  Current Match
                </button>
                <button
                  className={`view-mode-btn ${viewMode === 'career' ? 'active' : ''}`}
                  onClick={() => setViewMode('career')}
                  id="view-mode-career"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><polyline points="12,6 12,12 16,14" />
                  </svg>
                  Career
                </button>
              </div>
            </div>

            {/* Awards */}
            <AwardsBar awards={awards} viewMode={viewMode} />

            {/* Section label */}
            <div className="flex items-center justify-between mb-5">
              <h2
                className="text-sm font-semibold flex items-center gap-2"
                style={{
                  color: 'var(--color-text-muted)',
                  fontFamily: 'var(--font-display)',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                }}
              >
                <span style={{ color: 'var(--color-electric-blue)' }}>◆</span>
                Lab Subjects ({players.length})
                {viewMode === 'match' && activeMatch && (
                  <span className="badge badge-green" style={{ fontSize: '0.6rem', padding: '2px 8px', textTransform: 'none' }}>
                    Live
                  </span>
                )}
              </h2>
            </div>

            {/* Player cards grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <AnimatePresence mode="popLayout">
                {players.map((player, i) => (
                  <PlayerCard
                    key={player.id}
                    player={player}
                    players={players}
                    matches={matches}
                    viewInnings={viewInnings}
                    awards={awards}
                    activeMatch={activeMatch}
                    onLogExperiment={handleOpenLogExperiment}
                    onViewAnalysis={handleViewAnalysis}
                    onDeletePlayer={handleDeletePlayer}
                    viewMode={viewMode}
                    index={i}
                  />
                ))}
              </AnimatePresence>
            </div>
          </>
        )}
      </main>

      {/* Modals */}
      <AddPlayerModal
        isOpen={showAddPlayer}
        onClose={() => setShowAddPlayer(false)}
        onAdd={handleAddPlayer}
      />

      <LogExperimentModal
        isOpen={showLogExperiment}
        onClose={() => { setShowLogExperiment(false); setLogExperimentPlayerId(null); }}
        players={players}
        onSubmit={handleLogExperiment}
        preselectedPlayerId={logExperimentPlayerId}
      />

      {analysisPlayer && (
        <AnalysisView
          player={analysisPlayer}
          matches={matches}
          isOpen={!!analysisPlayer}
          onClose={() => setAnalysisPlayerId(null)}
          onDeleteInnings={handleDeleteInnings}
        />
      )}

      {showMatchHistory && (
        <MatchHistory
          matches={completedMatches}
          players={players}
          isOpen={showMatchHistory}
          onClose={() => setShowMatchHistory(false)}
          onDeleteMatch={handleDeleteMatch}
        />
      )}

      {/* Insights toasts */}
      <InsightsToast insights={insights} onDismiss={handleDismissInsights} />

      {/* Footer */}
      <footer className="text-center py-8 mt-12" style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          Innings Lab — Cricket Analytics Dashboard 🧪🏏
        </p>
      </footer>
    </div>
  );
}

export default App;
