import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import type { Card, GameConfig, GameSession } from './types/game';
import { ALL_DECKS, THEMATIC_DECKS } from './data/decks';
import { useGameSession } from './hooks/useGameSession';
import { useSoundEffects } from './hooks/useSoundEffects';
import { useWakeLock } from './hooks/useWakeLock';
import {
  loadPreferences,
  loadRecentPlayers,
  savePreferences,
  saveRecentPlayers,
} from './storage/sessionStorage';
import { ConfirmDialog } from './components/ConfirmDialog';
import { PwaUpdateBanner } from './components/PwaUpdateBanner';
import { LobbyScreen } from './screens/LobbyScreen';
import { SetupScreen, type PlayerDraftProfile } from './screens/SetupScreen';
import { TableScreen } from './screens/TableScreen';
import { RecapScreen } from './screens/RecapScreen';

type AppScreen = 'lobby' | 'setup' | 'playing' | 'recap';

const DEFAULT_CONFIG: GameConfig = {
  catalogVersion: 5,
  selectedDeckIds: THEMATIC_DECKS.map((deck) => deck.id),
  truthOrDareMode: true,
  pairingMode: 'off',
  heatLevels: [1, 2],
  includeWildcards: false,
  progressiveDeepTalk: false,
  soundEnabled: true,
  vibrationEnabled: true,
  gameLength: 60,
};

function loadInitialConfig(): { config: GameConfig; wakeLockPref: boolean } {
  const prefs = loadPreferences();
  if (!prefs) {
    return { config: DEFAULT_CONFIG, wakeLockPref: true };
  }
  const validDeckIds = THEMATIC_DECKS.map((deck) => deck.id);
  const validHeats =
    prefs.lastConfig?.heatLevels && prefs.lastConfig.heatLevels.length > 0
      ? prefs.lastConfig.heatLevels
      : DEFAULT_CONFIG.heatLevels;

  return {
    config: {
      catalogVersion: 5,
      selectedDeckIds: validDeckIds,
      truthOrDareMode: true,
      pairingMode: 'off',
      heatLevels: validHeats,
      includeWildcards: false,
      progressiveDeepTalk: false,
      soundEnabled: prefs.soundEnabled,
      vibrationEnabled: prefs.vibrationEnabled,
      gameLength: prefs.lastConfig?.gameLength ?? 60,
    },
    wakeLockPref: prefs.wakeLockPreferred,
  };
}

export function App() {
  const initial = useMemo(() => loadInitialConfig(), []);
  const [screen, setScreen] = useState<AppScreen>('lobby');
  const [config, setConfig] = useState<GameConfig>(initial.config);
  const [playerNamesDraft, setPlayerNamesDraft] = useState<string[]>([]);
  const [playerProfiles, setPlayerProfiles] = useState<Record<string, PlayerDraftProfile>>({});
  const [customCardsDraft, setCustomCardsDraft] = useState<Card[]>([]);
  const [recentPlayers, setRecentPlayers] = useState<string[]>(() => loadRecentPlayers());
  const [recapTarget, setRecapTarget] = useState<GameSession | null>(null);

  const game = useGameSession();
  const resumableV5 = game.hasResumableSession && game.session?.config.catalogVersion === 5 && game.session.deckQueue.every(card => card.type === 'truth' || card.type === 'dare');

  // Derive active audio/vibration prefs from active session while playing, else lobby config
  const effectiveSoundEnabled =
    screen === 'playing' && game.session
      ? game.session.config.soundEnabled
      : config.soundEnabled;
  const effectiveVibrationEnabled =
    screen === 'playing' && game.session
      ? game.session.config.vibrationEnabled
      : config.vibrationEnabled;

  const sound = useSoundEffects(effectiveSoundEnabled, effectiveVibrationEnabled);

  const persistPrefs = useCallback(
    (nextCfg: GameConfig, wakeLockPreferred: boolean) => {
      savePreferences({
        soundEnabled: nextCfg.soundEnabled,
        vibrationEnabled: nextCfg.vibrationEnabled,
        wakeLockPreferred,
        lastConfig: {
          catalogVersion: 5,
          selectedDeckIds: nextCfg.selectedDeckIds,
          heatLevels: nextCfg.heatLevels,
          includeWildcards: nextCfg.includeWildcards,
          progressiveDeepTalk: nextCfg.progressiveDeepTalk,
          gameLength: nextCfg.gameLength,
          truthOrDareMode: nextCfg.truthOrDareMode,
          pairingMode: nextCfg.pairingMode,
        },
      });
    },
    [],
  );

  const wakeLock = useWakeLock(screen === 'playing', initial.wakeLockPref, (requested) => {
    persistPrefs(config, requested);
  });

  const handleChangeConfig = useCallback(
    (next: GameConfig) => {
      setConfig(next);
      persistPrefs(next, wakeLock.isRequested);
    },
    [persistPrefs, wakeLock.isRequested],
  );

  // Automatically navigate to Recap when an active playing session finishes
  useEffect(() => {
    if (screen === 'playing' && game.session && game.session.status === 'finished') {
      setRecapTarget(game.session);
      setScreen('recap');
    }
  }, [screen, game.session]);

  const handleStartSkipNames = useCallback(() => {
    sound.unlockAudio();
    game.startNewSession({
      config: { ...config, pairingMode: 'off' },
      allDecks: ALL_DECKS,
      playerNames: [],
      customCards: [],
    });
    sound.playCardFlip();
    setScreen('playing');
  }, [config, game, sound]);

  const handleStartWithSetup = useCallback(() => {
    sound.unlockAudio();
    if (playerNamesDraft.length > 0) {
      saveRecentPlayers(playerNamesDraft);
      setRecentPlayers(playerNamesDraft);
    }
    game.startNewSession({
      config,
      allDecks: ALL_DECKS,
      playerNames: playerNamesDraft,
      playerProfiles: playerNamesDraft.map((name) => ({ name, ...playerProfiles[name] })),
      customCards: customCardsDraft,
    });
    sound.playCardFlip();
    setScreen('playing');
  }, [config, customCardsDraft, game, playerNamesDraft, playerProfiles, sound]);

  const handleResumeSession = useCallback(() => {
    if (!resumableV5) return;
    sound.unlockAudio();
    setScreen('playing');
  }, [resumableV5, sound]);

  const handlePlayAgainFromRecap = useCallback(() => {
    const source = recapTarget ?? game.session ?? game.lastRecapSession;
    const reuseConfig: GameConfig = { ...(source?.config ?? config), catalogVersion: 5, truthOrDareMode: true, includeWildcards: false, progressiveDeepTalk: false, selectedDeckIds: THEMATIC_DECKS.map(d => d.id) };
    const reusePlayers = source ? source.players.map((p) => p.name) : [];
    const reuseCustom = source ? source.customCards : [];

    sound.unlockAudio();
    game.startNewSession({
      config: reuseConfig,
      allDecks: ALL_DECKS,
      playerNames: reusePlayers,
      playerProfiles: source?.players.map(({ name, gender, pairingConsent }) => ({ name, gender, pairingConsent })),
      customCards: reuseCustom,
    });
    setRecapTarget(null);
    sound.playCardFlip();
    setScreen('playing');
  }, [config, game, recapTarget, sound]);

  const handleToggleSound = useCallback(() => {
    const nextSound = !effectiveSoundEnabled;
    const nextCfg = { ...config, soundEnabled: nextSound };
    setConfig(nextCfg);
    persistPrefs(nextCfg, wakeLock.isRequested);
    game.updateSessionPrefs({ soundEnabled: nextSound });
  }, [config, effectiveSoundEnabled, game, persistPrefs, wakeLock.isRequested]);

  const handleToggleVibration = useCallback(() => {
    const nextVib = !effectiveVibrationEnabled;
    const nextCfg = { ...config, vibrationEnabled: nextVib };
    setConfig(nextCfg);
    persistPrefs(nextCfg, wakeLock.isRequested);
    game.updateSessionPrefs({ vibrationEnabled: nextVib });
  }, [config, effectiveVibrationEnabled, game, persistPrefs, wakeLock.isRequested]);

  const activeRecapSession = recapTarget ?? game.session ?? game.lastRecapSession;

  return (
    <MotionConfig reducedMotion="user">
      <div className="tabletop-bg app-shell-height text-slate-50">
        {screen === 'lobby' && (
          <LobbyScreen
            allDecks={ALL_DECKS}
            config={config}
            customCardsDraft={customCardsDraft}
            resumableSession={resumableV5 ? game.session : null}
            legacySessionPending={game.hasResumableSession && !resumableV5}
            onChangeConfig={handleChangeConfig}
            onProceedToSetup={() => setScreen('setup')}
            onResumeSession={handleResumeSession}
            onDiscardSession={game.discardActiveSession}
          />
        )}

        {screen === 'setup' && (
          <SetupScreen
            allDecks={ALL_DECKS}
            config={config}
            playerNamesDraft={playerNamesDraft}
            customCardsDraft={customCardsDraft}
            recentPlayers={recentPlayers}
            hasExistingActiveSession={game.hasResumableSession}
            playerProfiles={playerProfiles}
            onChangePlayerProfile={(name, profile) => setPlayerProfiles((prev) => ({...prev, [name]: profile}))}
            onChangePairingMode={(pairingMode) => handleChangeConfig({...config, pairingMode})}
            onChangePlayerNames={(names) => {
              setPlayerNamesDraft(names);
              setPlayerProfiles((prev) => Object.fromEntries(Object.entries(prev).filter(([name]) => names.includes(name))));
            }}
            onChangeCustomCards={setCustomCardsDraft}
            onBackToLobby={() => setScreen('lobby')}
            onStartSkipNames={handleStartSkipNames}
            onStartWithSetup={handleStartWithSetup}
          />
        )}

        {screen === 'playing' && game.session && game.session.status === 'playing' && (
          <TableScreen
            session={game.session}
            allDecks={ALL_DECKS}
            notices={game.notices}
            storageWarning={game.storageWarning}
            sound={sound}
            wakeLock={wakeLock}
            onDismissNotice={game.dismissNotice}
            onStartTimer={game.startTimer}
            onExpireTimer={game.expireTimer}
            onAdvanceCard={game.advanceCard}
            onChooseCard={game.chooseCard}
            availableChoiceTypes={game.availableChoiceTypes}
            onRedrawCard={game.redrawCard}
            canRedraw={game.canRedraw}
            onUndoLast={game.undoLast}
            onToggleBookmark={game.toggleBookmark}
            onToggleSound={handleToggleSound}
            onToggleVibration={handleToggleVibration}
            onPauseToLobby={() => setScreen('lobby')}
            onEndSessionEarly={() => {
              game.endSessionEarly();
            }}
          />
        )}

        {screen === 'recap' && activeRecapSession && (
          <RecapScreen
            session={activeRecapSession}
            allDecks={ALL_DECKS}
            onPlayAgain={handlePlayAgainFromRecap}
            onGoHome={() => setScreen('lobby')}
          />
        )}

        {/* Safe SW update banner (only shown outside active gameplay) */}
        <PwaUpdateBanner canPromptUpdate={screen === 'lobby' || screen === 'recap'} />

        {/* Multi-tab conflict guard */}
        <ConfirmDialog
          open={game.multiTabConflict}
          title="Phiên chơi vừa thay đổi ở tab khác"
          description="Trò chơi chỉ hỗ trợ chạy trên một tab cùng lúc để tránh ghi đè dữ liệu ván. Bạn muốn tải lại trạng thái mới nhất từ máy không?"
          onClose={game.dismissMultiTabConflict}
          actions={[
            {
              label: 'Giữ tab hiện tại',
              variant: 'secondary',
              onClick: game.dismissMultiTabConflict,
            },
            {
              label: 'Tải trạng thái mới nhất',
              variant: 'primary',
              onClick: () => {
                game.reloadFromAnotherTab();
                setScreen('lobby');
              },
            },
          ]}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
