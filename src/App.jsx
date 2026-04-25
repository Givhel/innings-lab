import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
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
  const [viewMode, setViewMode] = useState('career');

  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [showLogExperiment, setShowLogExperiment] = useState(false);
  const [logExperimentPlayerId, setLogExperimentPlayerId] = useState(null);
  const [analysisPlayerId, setAnalysisPlayerId] = useState(null);
  const [showMatchHistory, setShowMatchHistory] = useState(false);

  // Ref: prevents save effects from firing on initial Firestore load
  const dataLoaded = useRef(false);

  const activeMatch = useMemo(
    () => matches.find(m => m.status === 'active') || null,
    [matches]
  );

  const completedMatches = useMemo(
    () => matches.filter(m => m.status === 'completed').sort((a, b) => b.startTime - a.startTime),
    [matches]
  );

  const viewInnings = useMemo(() => {
    if (viewMode === 'match' && activeMatch) {
      return (activeMatch.innings || []).map(inn => ({
        ...inn,
        matchId: activeMatch.id,
        matchDate: activeMatch.date,
        matchStartTime: activeMatch.startTime,
      }));
    }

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

  // ===== FIREBASE ASYNC LOAD =====
  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      try {
        const [playersData, matchesData] = await Promise.all([
          loadPlayers(),
          loadMatches(),
        ]);
        if (cancelled) return;
        setPlayers(playersData);
        setMatches(matchesData);
        setSoundEnabledState(getSoundEnabled());
      } catch (e) {
        console.error('Failed to load data from Firebase:', e);
      } finally {
        if (!cancelled) {
          setLoading(false);
          // Flip the ref AFTER React processes the state updates
          // so the save effects skip the initial render
          requestAnimationFrame(() => { dataLoaded.current = true; });
        }
      }
    }
    loadData();
    return () => { cancelled = true; };
  }, []);

  // ===== SAVE TO FIREBASE (only after initial load) =====
  useEffect(() => {
    if (!dataLoaded.current) return;
    savePlayers(players);
  }, [players]);

  useEffect(() => {
    if (!dataLoaded.current) return;
    saveMatches(matches);
  }, [matches]);

  useEffect(() => {
    if (activeMatch) setViewMode('match');
  }, [activeMatch?.id]);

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
    setMatches(prev =>
      prev.map(m => ({
        ...m,
        innings: m.innings.filter(inn => inn.playerId !== playerId),
      }))
    );
    setAnalysisPlayerId(prev => prev === playerId ? null : prev);
    if (soundEnabled) playClickSound();
  }, [soundEnabled]);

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

    const allPlayerInnings = getPlayerInnings(playerId, matches);
    allPlayerInnings.push({ ...innings });

    const newInsights = generateInsights(allPlayerInnings, innings);
    setInsights(newInsights);
    setTimeout(() => setInsights([]), 5000);

    if (innings.runs >= 50) {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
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
    if (!activeMatch) return;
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
            <AwardsBar awards={awards} viewMode={viewMode} />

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

      <InsightsToast insights={insights} onDismiss={handleDismissInsights} />

      <footer className="text-center py-8 mt-12">
        <p className="text-xs">Innings Lab — Cricket Analytics Dashboard 🧪🏏</p>
      </footer>
    </div>
  );
}

export default App;