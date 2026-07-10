import { useState } from 'react';
import { GamePhase, GameSettings, PlayerState, BossState } from './types';
import MainMenu from './components/MainMenu';
import GameCanvas from './components/GameCanvas';
import GameUI from './components/GameUI';

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('MENU');
  
  const [settings, setSettings] = useState<GameSettings>({
    bindings: {
      jump: ' ',
      slide: 's',
      attack: 'p',
      skill: 'o',
    },
    soundVolume: 0.5,
  });

  const [player, setPlayer] = useState<PlayerState>({
    y: 0,
    velocityY: 0,
    hp: 5,
    maxHp: 5,
    isGrounded: true,
    jumpCount: 0,
    isSliding: false,
    slideTimer: 0,
    isAttacking: false,
    attackTimer: 0,
    skillCooldown: 0,
    isInvulnerable: false,
    invulnerableTimer: 0,
    score: 0,
    distance: 0,
    actionState: 'RUN',
    shieldActive: false,
    shieldTimer: 0,
  });

  const [boss, setBoss] = useState<BossState>({
    x: 12,
    y: 2.2,
    z: 0,
    hp: 15,
    maxHp: 15,
    state: 'HOVER',
    stateTimer: 0,
    scale: 1.0,
    isActive: false,
    isDead: false,
    deathTimer: 0,
  });

  const handleRestart = () => {
    setPlayer({
      y: 0,
      velocityY: 0,
      hp: 5,
      maxHp: 5,
      isGrounded: true,
      jumpCount: 0,
      isSliding: false,
      slideTimer: 0,
      isAttacking: false,
      attackTimer: 0,
      skillCooldown: 0,
      isInvulnerable: false,
      invulnerableTimer: 0,
      score: 0,
      distance: 0,
      actionState: 'RUN',
      shieldActive: false,
      shieldTimer: 0,
    });
    setBoss({
      x: 12,
      y: 2.2,
      z: 0,
      hp: 15,
      maxHp: 15,
      state: 'HOVER',
      stateTimer: 0,
      scale: 1.0,
      isActive: false,
      isDead: false,
      deathTimer: 0,
    });
    setPhase('PLAYING');
  };

  const handleQuit = () => {
    setPhase('MENU');
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans" id="app-viewport">
      {phase === 'MENU' ? (
        <MainMenu
          settings={settings}
          setSettings={setSettings}
          onStartGame={handleRestart}
        />
      ) : (
        <div className="relative w-full h-full" id="game-active-container">
          {/* Live R3F 3D Game View */}
          <GameCanvas
            settings={settings}
            onUpdatePlayer={setPlayer}
            onUpdateBoss={setBoss}
            onVictory={() => setPhase('ENDING')}
            onGameOver={() => setPhase('GAMEOVER')}
            isPaused={phase !== 'PLAYING'}
          />

          {/* Interactive Game HUD and overlays (Pause, Gameover, Ending) */}
          <GameUI
            phase={phase}
            player={player}
            boss={boss}
            bindings={settings.bindings}
            onRestart={handleRestart}
            onQuit={handleQuit}
          />
        </div>
      )}
    </div>
  );
}
