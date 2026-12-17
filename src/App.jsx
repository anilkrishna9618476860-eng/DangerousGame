import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Clock, Heart, Loader2, RotateCcw } from 'lucide-react';
import GlassBridge3D from './components/GlassBridge3D';
import Navbar from './components/Navbar';
import HowToPlayPage from './components/HowToPlayPage';
import AboutPage from './components/AboutPage';
import GameOverModal from './components/GameOverModal';
import VictoryModal from './components/VictoryModal';
import ExitWarningModal from './components/ExitWarningModal';
import GameFeedbackModal from './components/GameFeedbackModal';
import CodingChallengePanel from './components/CodingChallengePanel';
import GoogleFormGate from './components/GoogleFormGate';
import { buildChallenges, TOTAL_BRIDGE_ROWS } from './data/challenges';
import { soundEngine } from './utils/sound';
import {
  LOCKED_REGISTRATION_MESSAGE,
  STARTING_FORM_URL,
  readStoredRegistrationSession,
  verifyStoredRegistrationSession,
} from './utils/registrationVerification';

const TOTAL_ROWS = TOTAL_BRIDGE_ROWS;
const INITIAL_LIVES = 3;
const INITIAL_TIME_SECONDS = 45 * 60;

function formatTimer(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function App() {
  const [verifiedSession, setVerifiedSession] = useState(null);
  const [isCheckingSavedSession, setIsCheckingSavedSession] = useState(() =>
    Boolean(readStoredRegistrationSession())
  );
  const [registrationError, setRegistrationError] = useState('');
  const [hasSubmittedWinnerForm, setHasSubmittedWinnerForm] = useState(false);
  const [activePage, setActivePage] = useState('home'); // 'home' | 'how-to-play' | 'about' | 'game'
  const [isMuted, setIsMuted] = useState(false);
  const hasRegisteredParticipant = Boolean(
    verifiedSession &&
      verifiedSession.verificationToken &&
      verifiedSession.email &&
      verifiedSession.rollNumber
  );

  // Game state
  const [challenges, setChallenges] = useState(() => buildChallenges());
  const [currentRow, setCurrentRow] = useState(0);
  const [playerRow, setPlayerRow] = useState(-1); // -1 = start platform
  const [playerSide, setPlayerSide] = useState('left');
  const [brokenPanels, setBrokenPanels] = useState({});
  const [revealedSafe, setRevealedSafe] = useState({});
  const [isFalling, setIsFalling] = useState(false);
  const [gameStatus, setGameStatus] = useState('playing'); // 'playing' | 'eliminated' | 'victory'
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [lives, setLives] = useState(INITIAL_LIVES);
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME_SECONDS);
  const [gameOverReason, setGameOverReason] = useState('lives'); // 'lives' | 'timeout' | 'exit'
  const [activeExitWarning, setActiveExitWarning] = useState(null); // null | 1 | 2
  const [feedbackDismissed, setFeedbackDismissed] = useState(false);
  const gameTimersRef = useRef([]);
  const timeExpiredHandledRef = useRef(false);
  const exitCountRef = useRef(0);
  const isAwayRef = useRef(false);
  const exitEliminatedRef = useRef(false);

  const clearGameTimers = useCallback(() => {
    gameTimersRef.current.forEach((id) => clearTimeout(id));
    gameTimersRef.current = [];
  }, []);

  useEffect(() => clearGameTimers, [clearGameTimers]);

  // Re-verify any saved session token against the backend on load/refresh (never trust client storage alone)
  useEffect(() => {
    if (!isCheckingSavedSession) return undefined;
    let cancelled = false;

    verifyStoredRegistrationSession().then((result) => {
      if (cancelled) return;
      if (result.verified && result.session) {
        setVerifiedSession(result.session);
        setRegistrationError('');
      } else {
        setVerifiedSession(null);
        setActivePage('home');
        if (result.hasStoredSession) {
          setRegistrationError(result.detail || '');
        }
      }
      setIsCheckingSavedSession(false);
    });

    return () => {
      cancelled = true;
    };
  }, [isCheckingSavedSession]);

  // Block direct game URLs, hashes, query params, and back/forward navigation while unverified
  useEffect(() => {
    if (hasRegisteredParticipant) return undefined;

    const basePath = import.meta.env.BASE_URL || '/';
    const enforceLockedRoute = () => {
      setActivePage('home');
      if (
        window.location.pathname !== basePath ||
        window.location.search ||
        window.location.hash
      ) {
        window.history.replaceState(null, '', basePath);
      }
    };

    enforceLockedRoute();
    window.addEventListener('popstate', enforceLockedRoute);
    window.addEventListener('hashchange', enforceLockedRoute);

    return () => {
      window.removeEventListener('popstate', enforceLockedRoute);
      window.removeEventListener('hashchange', enforceLockedRoute);
    };
  }, [hasRegisteredParticipant]);

  const handleToggleMute = () => {
    soundEngine.playClick();
    const next = !isMuted;
    setIsMuted(next);
    soundEngine.setMuted(next);
  };

  const resetGame = useCallback(() => {
    clearGameTimers();
    timeExpiredHandledRef.current = false;
    exitCountRef.current = 0;
    isAwayRef.current = false;
    exitEliminatedRef.current = false;
    setChallenges(buildChallenges());
    setCurrentRow(0);
    setPlayerRow(-1);
    setPlayerSide('left');
    setBrokenPanels({});
    setRevealedSafe({});
    setIsFalling(false);
    setGameStatus('playing');
    setIsTransitioning(false);
    setLives(INITIAL_LIVES);
    setTimeLeft(INITIAL_TIME_SECONDS);
    setGameOverReason('lives');
    setActiveExitWarning(null);
    setFeedbackDismissed(false);
  }, [clearGameTimers]);

  const registerExitViolation = useCallback(
    ({ staysInWindow = false } = {}) => {
      if (
        activePage !== 'game' ||
        gameStatus !== 'playing' ||
        playerRow >= TOTAL_ROWS ||
        timeExpiredHandledRef.current ||
        exitEliminatedRef.current
      ) {
        return;
      }
      if (!staysInWindow && isAwayRef.current) {
        return;
      }
      if (!staysInWindow) {
        isAwayRef.current = true;
      }

      exitCountRef.current += 1;
      const count = exitCountRef.current;

      if (count === 1) {
        setActiveExitWarning(1);
      } else if (count === 2) {
        setActiveExitWarning(2);
      } else {
        exitEliminatedRef.current = true;
        setActiveExitWarning(null);
        clearGameTimers();
        setIsTransitioning(true);

        const fallRow = playerRow >= 0 ? playerRow : currentRow;
        setBrokenPanels((prev) => ({ ...prev, [`${fallRow}-${playerSide}`]: true }));
        soundEngine.playGlassBreak();
        setIsFalling(true);

        const tElim = setTimeout(() => {
          soundEngine.playElimination();
          soundEngine.stopSuspenseBGM();
          setGameOverReason('exit');
          setGameStatus('eliminated');
          setIsTransitioning(false);
        }, 1050);
        gameTimersRef.current.push(tElim);
      }
    },
    [activePage, gameStatus, playerRow, currentRow, playerSide, clearGameTimers]
  );

  const handleNavigate = (page) => {
    if (!hasRegisteredParticipant) {
      setActivePage('home');
      return;
    }
    soundEngine.playClick();
    if (
      activePage === 'game' &&
      page !== 'game' &&
      gameStatus === 'playing' &&
      playerRow < TOTAL_ROWS &&
      !timeExpiredHandledRef.current &&
      !exitEliminatedRef.current
    ) {
      registerExitViolation({ staysInWindow: true });
      return;
    }
    if (page !== 'game') {
      soundEngine.stopSuspenseBGM();
    }
    setActivePage(page);
  };

  const handleStartGame = () => {
    if (!hasRegisteredParticipant) {
      setActivePage('home');
      return;
    }
    soundEngine.playClick();
    soundEngine.startSuspenseBGM();
    resetGame();
    setActivePage('game');
  };

  const handleSelectPanel = useCallback(
    (rowIdx, side) => {
      if (
        activePage !== 'game' ||
        gameStatus !== 'playing' ||
        activeExitWarning !== null ||
        isFalling ||
        isTransitioning ||
        timeLeft <= 0 ||
        rowIdx !== currentRow ||
        brokenPanels[`${rowIdx}-${side}`]
      ) {
        return;
      }

      const activeChallenge = challenges[rowIdx];
      if (!activeChallenge || !activeChallenge.unlocked || !activeChallenge.correctSide) {
        return;
      }

      setIsTransitioning(true);
      const isSafe = activeChallenge.correctSide === side;
      const prevPlayerRow = playerRow;
      const prevPlayerSide = playerSide;

      setPlayerRow(rowIdx);
      setPlayerSide(side);

      if (isSafe) {
        soundEngine.playSafeStep();
        setRevealedSafe((prev) => ({ ...prev, [`${rowIdx}-${side}`]: true }));

        if (rowIdx + 1 >= TOTAL_ROWS) {
          const tLaunch = setTimeout(() => {
            setPlayerRow(TOTAL_ROWS);
          }, 550);
          const tLand = setTimeout(() => {
            soundEngine.playVictory();
            soundEngine.stopSuspenseBGM();
          }, 1900);
          const tModal = setTimeout(() => {
            setGameStatus('victory');
            setIsTransitioning(false);
          }, 3400);
          gameTimersRef.current.push(tLaunch, tLand, tModal);
        } else {
          setChallenges((prev) =>
            prev.map((c, idx) => (idx === rowIdx + 1 ? { ...c, unlocked: true } : c))
          );
          const tNext = setTimeout(() => {
            setCurrentRow(rowIdx + 1);
            setIsTransitioning(false);
          }, 380);
          gameTimersRef.current.push(tNext);
        }
      } else {
        soundEngine.playGlassBreak();
        setBrokenPanels((prev) => ({ ...prev, [`${rowIdx}-${side}`]: true }));
        setIsFalling(true);

        if (lives > 0) {
          setLives((prev) => Math.max(0, prev - 1));
          const tRecover = setTimeout(() => {
            setIsFalling(false);
            setPlayerRow(prevPlayerRow);
            setPlayerSide(prevPlayerSide);
            setIsTransitioning(false);
          }, 1050);
          gameTimersRef.current.push(tRecover);
        } else {
          const tElim = setTimeout(() => {
            soundEngine.playElimination();
            soundEngine.stopSuspenseBGM();
            setGameOverReason('lives');
            setGameStatus('eliminated');
            setIsTransitioning(false);
          }, 1050);
          gameTimersRef.current.push(tElim);
        }
      }
    },
    [
      activePage,
      gameStatus,
      activeExitWarning,
      isFalling,
      isTransitioning,
      timeLeft,
      currentRow,
      brokenPanels,
      challenges,
      playerRow,
      playerSide,
      lives,
    ]
  );

  // Detect tab switches, window minimization, app switches, and page unload during active gameplay
  useEffect(() => {
    if (
      activePage !== 'game' ||
      gameStatus !== 'playing' ||
      playerRow >= TOTAL_ROWS ||
      timeExpiredHandledRef.current ||
      exitEliminatedRef.current
    ) {
      return;
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        registerExitViolation();
      } else if (document.hasFocus()) {
        isAwayRef.current = false;
      }
    };

    const onWindowBlur = () => {
      registerExitViolation();
    };

    const onWindowFocus = () => {
      if (!document.hidden) {
        isAwayRef.current = false;
      }
    };

    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('focus', onWindowFocus);
    window.addEventListener('beforeunload', onBeforeUnload);

  return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('focus', onWindowFocus);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [activePage, gameStatus, playerRow, registerExitViolation]);

  // 45-minute countdown timer while actively playing
  useEffect(() => {
    if (activePage !== 'game' || gameStatus !== 'playing' || playerRow >= TOTAL_ROWS) {
      return;
    }
    const intervalId = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
  return () => clearInterval(intervalId);
  }, [activePage, gameStatus, playerRow]);

  // Trigger glass break, realistic fall, and TIME'S UP! Game Over when timer reaches 00:00
  useEffect(() => {
    if (
      timeLeft > 0 ||
      activePage !== 'game' ||
      gameStatus !== 'playing' ||
      playerRow >= TOTAL_ROWS ||
      timeExpiredHandledRef.current
    ) {
      return;
    }
    timeExpiredHandledRef.current = true;
    clearGameTimers();
    setIsTransitioning(true);

    const fallRow = playerRow >= 0 ? playerRow : currentRow;
    setBrokenPanels((prev) => ({ ...prev, [`${fallRow}-${playerSide}`]: true }));
    soundEngine.playGlassBreak();
    setIsFalling(true);

    const tTimeout = setTimeout(() => {
      soundEngine.playElimination();
      soundEngine.stopSuspenseBGM();
      setGameOverReason('timeout');
      setGameStatus('eliminated');
      setIsTransitioning(false);
    }, 1050);
    gameTimersRef.current.push(tTimeout);
  }, [timeLeft, activePage, gameStatus, playerRow, currentRow, playerSide, clearGameTimers]);

  // Keyboard controls in game mode (Left/Right arrows or A/D)
  useEffect(() => {
    if (
      activePage !== 'game' ||
      gameStatus !== 'playing' ||
      activeExitWarning !== null ||
      timeLeft <= 0 ||
      isFalling ||
      isTransitioning
    ) {
      return;
    }
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        handleSelectPanel(currentRow, 'left');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        handleSelectPanel(currentRow, 'right');
      }
    };
    window.addEventListener('keydown', onKeyDown);
  return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activePage,
    gameStatus,
    activeExitWarning,
    timeLeft,
    isFalling,
    isTransitioning,
    currentRow,
    handleSelectPanel,
  ]);

  if (isCheckingSavedSession) {
    return (
      <div className="relative w-full min-h-screen bg-[#050208] text-white overflow-x-hidden select-none flex items-center justify-center p-4">
        <div className="glass-panel-strong rounded-3xl p-8 border border-pink-500/40 shadow-[0_0_70px_rgba(255,42,133,0.28)] max-w-md w-full text-center flex flex-col items-center gap-4">
          <Loader2 className="w-9 h-9 text-pink-400 animate-spin" />
          <h1 className="font-display font-black text-xl tracking-wider text-white neon-text-pink">
            VERIFYING REGISTRATION
          </h1>
          <p className="font-tech text-sm text-pink-100/80 tracking-wide">
            {LOCKED_REGISTRATION_MESSAGE}
          </p>
        </div>
      </div>
    );
  }

  if (!hasRegisteredParticipant) {
    return (
      <div className="relative w-full min-h-screen bg-[#050208] text-white overflow-x-hidden select-none">
        <GoogleFormGate
          badge="PARTICIPANT REGISTRATION"
          title="REGISTER TO ENTER"
          description="Complete and submit the participant registration form below before entering the Glass Bridge."
          formUrl={STARTING_FORM_URL}
          buttonText="ENTER THE GLASS BRIDGE"
          requireVerification
          initialError={registrationError}
          onConfirm={() => {
            soundEngine.playClick();
          }}
          onVerified={(session) => {
            setVerifiedSession(session);
            setRegistrationError('');
            setActivePage('home');
          }}
        />
      </div>
    );
  }

  return (
    <div className="relative w-full min-h-screen bg-[#050208] text-white overflow-x-hidden select-none">
      {/* Persistent 3D Glass Bridge Canvas (Hero / non-game pages) */}
      {activePage !== 'game' && (
        <div className="fixed inset-0 z-0">
          <GlassBridge3D
            mode="hero"
            totalRows={TOTAL_ROWS}
            currentRow={-1}
            brokenPanels={brokenPanels}
            revealedSafe={revealedSafe}
            playerSide={playerSide}
            isFalling={isFalling}
            onSelectPanel={handleSelectPanel}
          />
        </div>
      )}

      {/* Subtle vignette overlay for readability on non-game pages */}
      {activePage !== 'game' && (
        <div className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(5,2,8,0.18)_0%,rgba(5,2,8,0.82)_100%)]" />
      )}

      {/* Top Navigation */}
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
      />

      {/* HOMEPAGE */}
      {activePage === 'home' && (
        <main className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 text-center pt-20 animate-page-in">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full glass-panel text-pink-300 font-tech tracking-[0.3em] text-xs sm:text-sm mb-6">
            <span className="w-2 h-2 rounded-full bg-pink-400 animate-ping" />
            SURVIVAL CHALLENGE
          </div>

          <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-wider text-white neon-text-pink mb-4 leading-tight">
            THE GLASS BRIDGE
          </h1>

          <p className="font-tech font-bold tracking-[0.28em] text-base sm:text-xl md:text-2xl text-pink-200/90 mb-10">
            ONE WRONG STEP. GAME OVER.
          </p>

          <button
            onClick={handleStartGame}
            className="neon-btn px-11 py-4 sm:px-14 sm:py-5 rounded-2xl font-display font-extrabold tracking-[0.22em] text-white text-base sm:text-lg cursor-pointer"
          >
            START GAME
          </button>
        </main>
      )}

      {/* HOW TO PLAY PAGE */}
      {activePage === 'how-to-play' && (
        <HowToPlayPage onStartGame={handleStartGame} />
      )}

      {/* ABOUT PAGE */}
      {activePage === 'about' && <AboutPage onStartGame={handleStartGame} />}

      {/* PLAYABLE GAME SPLIT-SCREEN (50% 3D BRIDGE / 50% CODING CHALLENGE) */}
      {activePage === 'game' && (
        <main className="relative z-10 min-h-screen w-full pt-24 pb-6 px-4 sm:px-6 flex flex-col lg:flex-row gap-5">
          {/* LEFT SIDE (50% WIDTH): 10-ROW 3D GLASS BRIDGE */}
          <div className="w-full lg:w-1/2 h-[52vh] lg:h-[calc(100vh-7.5rem)] relative rounded-3xl overflow-hidden glass-panel border border-pink-500/40 shadow-[0_0_45px_rgba(255,0,127,0.2)]">
            <GlassBridge3D
              mode="game"
              totalRows={TOTAL_ROWS}
              currentRow={playerRow === -1 ? 0 : currentRow}
              playerRow={playerRow}
              brokenPanels={brokenPanels}
              revealedSafe={revealedSafe}
              playerSide={playerSide}
              isFalling={isFalling}
              hasWonAllRows={playerRow >= TOTAL_ROWS}
              challenges={challenges}
              onSelectPanel={handleSelectPanel}
            />

            {/* Top HUD: bridge progress, 3 lives, 45:00 timer, restart */}
            <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <div className="glass-panel rounded-full px-4 py-1.5 flex items-center gap-3 pointer-events-auto">
                <span className="font-tech font-bold tracking-[0.2em] text-xs text-pink-300">
                  ROW {Math.min(currentRow + 1, TOTAL_ROWS)} / {TOTAL_ROWS}
                </span>
                <div className="w-20 sm:w-28 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-pink-500 to-fuchsia-400 transition-all duration-300"
                    style={{
                      width: `${((playerRow + 1) / TOTAL_ROWS) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pointer-events-auto">
                {/* 3 Lives Display */}
                <div
                  className="glass-panel rounded-full px-3.5 py-1.5 flex items-center gap-1.5"
                  aria-label={`Lives remaining: ${lives}`}
                  title={`Lives remaining: ${lives}`}
                >
                  {Array.from({ length: INITIAL_LIVES }, (_, idx) => {
                    const alive = idx < lives;
                  return (
                      <Heart
                        key={idx}
                        className={`w-4 h-4 transition-all duration-300 ${
                          alive
                            ? 'fill-pink-500 text-pink-400 drop-shadow-[0_0_8px_rgba(255,42,133,0.9)]'
                            : 'text-white/20'
                        }`}
                      />
                    );
                  })}
                  <span className="ml-1 font-tech font-bold text-xs tracking-wider text-pink-200">
                    {lives}
                  </span>
                </div>

                {/* 45:00 Countdown Timer */}
                <div
                  className={`glass-panel rounded-full px-3.5 py-1.5 flex items-center gap-2 border ${
                    timeLeft <= 60
                      ? 'border-red-500/70 text-red-300 animate-pulse'
                      : 'border-pink-500/35 text-pink-200'
                  }`}
                  aria-label={`Time remaining: ${formatTimer(timeLeft)}`}
                >
                  <Clock className="w-3.5 h-3.5 text-pink-400" />
                  <span className="font-mono font-bold text-xs sm:text-sm tracking-wider tabular-nums">
                    {formatTimer(timeLeft)}
                  </span>
                </div>

                <button
                  onClick={handleStartGame}
                  title="Restart Game"
                  className="p-2 rounded-full glass-panel text-white/75 hover:text-pink-300 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Bottom Left/Right Panel Controls */}
            {gameStatus === 'playing' &&
              activeExitWarning === null &&
              playerRow < TOTAL_ROWS &&
              timeLeft > 0 &&
              challenges[currentRow]?.unlocked && (
                <div className="absolute inset-x-0 bottom-4 flex flex-col items-center gap-2 pointer-events-none px-3">
                  <div className="pointer-events-auto flex items-center gap-3">
                    <button
                      onClick={() => handleSelectPanel(currentRow, 'left')}
                      disabled={
                        isFalling ||
                        isTransitioning ||
                        Boolean(brokenPanels[`${currentRow}-left`])
                      }
                      className="glass-panel-strong hover:bg-pink-500/30 hover:border-pink-400 px-4 sm:px-6 py-2.5 rounded-xl font-display font-bold tracking-[0.14em] text-xs sm:text-sm text-white flex items-center gap-2 transition-all cursor-pointer disabled:opacity-40"
                    >
                      <ArrowLeft className="w-4 h-4 text-pink-400" />
                      LEFT ({challenges[currentRow]?.leftLabel})
                    </button>
                    <button
                      onClick={() => handleSelectPanel(currentRow, 'right')}
                      disabled={
                        isFalling ||
                        isTransitioning ||
                        Boolean(brokenPanels[`${currentRow}-right`])
                      }
                      className="glass-panel-strong hover:bg-pink-500/30 hover:border-pink-400 px-4 sm:px-6 py-2.5 rounded-xl font-display font-bold tracking-[0.14em] text-xs sm:text-sm text-white flex items-center gap-2 transition-all cursor-pointer disabled:opacity-40"
                    >
                      RIGHT ({challenges[currentRow]?.rightLabel})
                      <ArrowRight className="w-4 h-4 text-pink-400" />
                    </button>
                  </div>
                </div>
              )}
          </div>

          {/* RIGHT SIDE (50% WIDTH): PROGRAMMING QUESTION & PROGRAM */}
          <div className="w-full lg:w-1/2 lg:h-[calc(100vh-7.5rem)]">
            <CodingChallengePanel
              challenge={challenges[currentRow]}
              totalRows={TOTAL_ROWS}
            />
          </div>
        </main>
      )}

      {/* EXIT WARNING MODAL */}
      {activePage === 'game' && gameStatus === 'playing' && activeExitWarning !== null && (
        <ExitWarningModal
          warningLevel={activeExitWarning}
          onDismiss={() => {
            soundEngine.playClick();
            setActiveExitWarning(null);
          }}
        />
      )}

      {/* GAME OVER MODAL */}
      {activePage === 'game' && gameStatus === 'eliminated' && (
        <GameOverModal
          rowReached={currentRow}
          totalRows={TOTAL_ROWS}
          reason={gameOverReason}
          onTryAgain={handleStartGame}
        />
      )}

      {/* FRIENDLY GAME FEEDBACK POPUP (only on zero lives or timer expiry) */}
      {activePage === 'game' &&
        gameStatus === 'eliminated' &&
        (gameOverReason === 'lives' || gameOverReason === 'timeout') &&
        !feedbackDismissed && (
          <GameFeedbackModal
            reason={gameOverReason}
            rowReached={currentRow}
            totalRows={TOTAL_ROWS}
            onClose={() => setFeedbackDismissed(true)}
          />
        )}

      {/* VICTORY FLOW: WINNER REGISTRATION FORM -> FINAL CONGRATULATIONS */}
      {activePage === 'game' && gameStatus === 'victory' && !hasSubmittedWinnerForm && (
        <GoogleFormGate
          badge="WINNER REGISTRATION"
          title="CLAIM YOUR VICTORY"
          description="You conquered all 10 rows! Please complete and submit the winner registration form below to view your final congratulations."
          formUrl="https://docs.google.com/forms/d/1okD_BVX2hKS7h95fd38eoHkYrsBmFrZ3ofFuZMI7nvk/viewform"
          buttonText="CONTINUE TO CONGRATULATIONS"
          onConfirm={() => {
            soundEngine.playClick();
            setHasSubmittedWinnerForm(true);
          }}
        />
      )}

      {activePage === 'game' && gameStatus === 'victory' && hasSubmittedWinnerForm && (
        <VictoryModal />
      )}
    </div>
  );
}
