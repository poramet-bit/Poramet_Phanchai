import React from 'react';
import { GamePhase, PlayerState, BossState, KeyBindings } from '../types';
import { Heart, Trophy, RefreshCw, LogOut, Sparkles, AlertTriangle, ShieldAlert, Zap, Flame } from 'lucide-react';
import { sound } from './SoundManager';

interface GameUIProps {
  phase: GamePhase;
  player: PlayerState;
  boss: BossState;
  bindings: KeyBindings;
  onRestart: () => void;
  onQuit: () => void;
}

export default function GameUI({ phase, player, boss, bindings, onRestart, onQuit }: GameUIProps) {
  
  const formatKeyName = (key: string) => {
    if (key === ' ') return 'SPACE';
    if (key.startsWith('Arrow')) return key.replace('Arrow', '↑ ');
    return key.toUpperCase();
  };

  if (phase === 'GAMEOVER') {
    return (
      <div 
        className="absolute inset-0 z-50 bg-slate-950/95 flex flex-col items-center justify-center font-sans p-6 select-none animate-fade-in"
        id="gameover-overlay"
      >
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-red-600 to-amber-600 opacity-20 blur-3xl pointer-events-none"></div>

        <div className="z-10 text-center max-w-md w-full bg-slate-900/90 border border-red-900/30 rounded-3xl p-8 backdrop-blur-md shadow-2xl animate-scale-up" id="gameover-box">
          <div className="w-16 h-16 bg-red-950/60 border border-red-500/40 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_15px_rgba(239,68,68,0.3)]">
            <ShieldAlert className="w-8 h-8 text-red-500 animate-pulse" />
          </div>

          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-amber-500 tracking-wider mb-2 font-mono">
            GAME OVER
          </h1>
          <p className="text-slate-400 text-sm mb-6">Your energy depleted on the highway.</p>

          <div className="bg-slate-950/80 rounded-2xl p-5 border border-slate-800/80 mb-8 flex items-center justify-around" id="gameover-stats">
            <div>
              <p className="text-slate-500 text-[10px] font-mono uppercase tracking-wider mb-1">SCORE</p>
              <p className="text-2xl font-bold text-white flex items-center justify-center gap-1.5 font-mono">
                <Trophy className="w-4 h-4 text-amber-500" />
                {player.score}
              </p>
            </div>
            <div className="w-px h-10 bg-slate-800"></div>
            <div>
              <p className="text-slate-500 text-[10px] font-mono uppercase tracking-wider mb-1">DISTANCE</p>
              <p className="text-2xl font-bold text-violet-400 font-mono">
                {Math.floor(player.distance)}m
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3" id="gameover-actions">
            <button
              onClick={() => {
                sound.playCollect();
                onRestart();
              }}
              className="px-6 py-3.5 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-semibold rounded-xl border border-red-500/20 hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-red-900/30"
              id="btn-retry"
            >
              <RefreshCw className="w-4 h-4" />
              RUN AGAIN
            </button>
            <button
              onClick={() => {
                sound.playCollect();
                onQuit();
              }}
              className="px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold rounded-xl border border-slate-700/50 hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
              id="btn-quit"
            >
              <LogOut className="w-4 h-4" />
              MAIN MENU
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'ENDING') {
    return (
      <div 
        className="absolute inset-0 z-50 bg-slate-950/95 flex flex-col items-center justify-center font-sans p-6 select-none animate-fade-in"
        id="ending-overlay"
      >
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 opacity-25 blur-3xl pointer-events-none"></div>

        <div className="z-10 text-center max-w-md w-full bg-slate-900/90 border border-violet-900/30 rounded-3xl p-8 backdrop-blur-md shadow-2xl animate-scale-up" id="ending-box">
          <div className="w-20 h-20 bg-violet-950/50 border border-violet-500/40 rounded-full flex items-center justify-center mx-auto mb-6 relative group shadow-[0_0_20px_rgba(139,92,246,0.4)]">
            <div className="absolute inset-0 rounded-full bg-violet-500/20 blur-xl animate-pulse"></div>
            <Sparkles className="w-10 h-10 text-violet-400 animate-spin" style={{ animationDuration: '6s' }} />
          </div>

          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400 tracking-widest mb-2 font-mono">
            VICTORY!
          </h1>
          <p className="text-slate-300 text-sm mb-6 px-4">
            You successfully defeated the giant Boss, escaped the endless loop, and stepped into the Warp Portal!
          </p>

          <div className="bg-slate-950/80 rounded-2xl p-5 border border-slate-800/80 mb-8 flex items-center justify-around" id="ending-stats">
            <div>
              <p className="text-slate-500 text-[10px] font-mono uppercase tracking-wider mb-1">FINAL SCORE</p>
              <p className="text-2xl font-bold text-green-400 font-mono">{player.score}</p>
            </div>
            <div className="w-px h-10 bg-slate-800"></div>
            <div>
              <p className="text-slate-500 text-[10px] font-mono uppercase tracking-wider mb-1">TOTAL DISTANCE</p>
              <p className="text-2xl font-bold text-white flex items-center justify-center gap-1.5 font-mono">
                {Math.floor(player.distance)}m
              </p>
            </div>
          </div>

          <p className="text-violet-300/60 text-xs font-mono mb-6 italic">
            You are the ultimate 3D Pixel cookie-runner!
          </p>

          <div className="flex flex-col gap-3" id="ending-actions">
            <button
              onClick={() => {
                sound.playCollect();
                onRestart();
              }}
              className="px-6 py-3.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold rounded-xl border border-violet-500/20 hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-violet-900/30"
              id="btn-victory-restart"
            >
              <RefreshCw className="w-4 h-4" />
              PLAY AGAIN
            </button>
            <button
              onClick={() => {
                sound.playCollect();
                onQuit();
              }}
              className="px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold rounded-xl border border-slate-700/50 hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
              id="btn-victory-quit"
            >
              <LogOut className="w-4 h-4" />
              MAIN MENU
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Active playing HUD
  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-6 select-none font-sans" id="game-hud">
      {/* HUD Top Bar */}
      <div className="flex justify-between items-start w-full" id="hud-top">
        {/* Left Side: HP and Skill Cooldown */}
        <div className="flex flex-col gap-3 pointer-events-auto" id="hud-left">
          {/* HP Bar */}
          <div className="bg-slate-900/95 border border-slate-800/85 rounded-2xl px-4 py-3 shadow-2xl backdrop-blur-md flex flex-col gap-1">
            <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              HEALTH ENERGY
            </span>
            <div className="flex items-center gap-1.5">
              {[0, 1, 2, 3, 4].map((index) => {
                const active = player.hp > index;
                return (
                  <Heart
                    key={index}
                    className={`w-6 h-6 transition-all duration-300 ${
                      active 
                        ? 'text-red-500 fill-red-500 filter drop-shadow-[0_0_4px_rgba(239,68,68,0.5)]' 
                        : 'text-slate-800 fill-slate-950'
                    }`}
                  />
                );
              })}
              <span className="ml-2 font-mono text-xs font-bold text-slate-300">({player.hp}/5)</span>
            </div>
          </div>

          {/* Skill status */}
          <div className="bg-slate-900/95 border border-slate-800/85 rounded-2xl px-4 py-2.5 shadow-2xl backdrop-blur-md flex items-center gap-3">
            <div className="relative w-8 h-8 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center font-mono text-xs font-extrabold text-violet-400">
              {formatKeyName(bindings.skill)}
              {player.skillCooldown > 0 && (
                <div 
                  className="absolute inset-0 bg-slate-950/80 rounded-lg flex items-center justify-center text-[10px] text-fuchsia-400"
                  style={{ clipPath: `inset(${(player.skillCooldown) * 100}% 0px 0px 0px)` }}
                />
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400">Cleansing Wave</span>
              <div className="flex items-center gap-2">
                <div className="w-20 h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800/60">
                  <div 
                    className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-100" 
                    style={{ width: `${Math.max(0, 1 - player.skillCooldown) * 100}%` }}
                  />
                </div>
                <span className="text-[9px] font-mono font-bold text-slate-300">
                  {player.skillCooldown > 0 ? `${Math.ceil(player.skillCooldown * 5)}s` : 'READY'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Score & Run Progress */}
        <div className="bg-slate-900/95 border border-slate-800/85 rounded-2xl px-5 py-3 shadow-2xl backdrop-blur-md flex flex-col items-center gap-1.5 pointer-events-auto" id="hud-center">
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-center">
              <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400">SCORE</span>
              <span className="text-lg font-extrabold text-amber-400 font-mono leading-none">{player.score}</span>
            </div>
            <div className="w-px h-6 bg-slate-800"></div>
            <div className="flex flex-col items-center">
              <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400">DISTANCE</span>
              <span className="text-lg font-extrabold text-white font-mono leading-none">{Math.floor(player.distance)}m</span>
            </div>
          </div>
          
          {/* Simple run progress bar towards Boss */}
          {!boss.isActive && (
            <div className="flex flex-col items-center w-full mt-1">
              <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-500 to-violet-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, (player.distance / 1000) * 100)}%` }}
                />
              </div>
              <span className="text-[8px] font-mono text-cyan-400 mt-1 uppercase tracking-widest">
                {player.distance < 1000 ? `Boss incoming in ${Math.max(0, 1000 - Math.floor(player.distance))}m` : 'Boss has Spawned!'}
              </span>
            </div>
          )}
        </div>

        {/* Right Side: Keyboard guide (now fully clickable HUD buttons) */}
        <div className="bg-slate-900/95 border border-slate-800/85 rounded-2xl p-4 shadow-2xl backdrop-blur-md flex flex-col gap-2 text-slate-400 text-xs font-mono pointer-events-auto" id="hud-right">
          <p className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1 border-b border-slate-800/60 pb-1">HUD ACTIONS</p>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('trigger-game-action', { detail: 'jump' }))}
            className="flex items-center justify-between gap-4 hover:bg-slate-800/60 hover:text-white px-2 py-1 rounded-lg transition-all cursor-pointer text-left w-full"
            id="hud-action-jump"
          >
            <span>Jump (Double):</span>
            <span className="text-violet-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800/60 font-mono">
              {formatKeyName(bindings.jump)}
            </span>
          </button>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('trigger-game-action', { detail: 'slide' }))}
            className="flex items-center justify-between gap-4 hover:bg-slate-800/60 hover:text-white px-2 py-1 rounded-lg transition-all cursor-pointer text-left w-full"
            id="hud-action-slide"
          >
            <span>Slide / Duck:</span>
            <span className="text-violet-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800/60 font-mono">
              {formatKeyName(bindings.slide)}
            </span>
          </button>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('trigger-game-action', { detail: 'attack' }))}
            className="flex items-center justify-between gap-4 hover:bg-slate-800/60 hover:text-white px-2 py-1 rounded-lg transition-all cursor-pointer text-left w-full"
            id="hud-action-shoot"
          >
            <span>Shoot Bullet:</span>
            <span className="text-violet-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800/60 font-mono">
              {formatKeyName(bindings.attack)}
            </span>
          </button>
          <button
            disabled={player.skillCooldown > 0}
            onClick={() => window.dispatchEvent(new CustomEvent('trigger-game-action', { detail: 'skill' }))}
            className="flex items-center justify-between gap-4 hover:bg-slate-800/60 hover:text-white disabled:hover:bg-transparent disabled:opacity-50 disabled:hover:text-slate-400 px-2 py-1 rounded-lg transition-all cursor-pointer text-left w-full"
            id="hud-action-skill"
          >
            <span>Blast Skill:</span>
            <span className="text-violet-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800/60 font-mono">
              {player.skillCooldown > 0 ? `${Math.ceil(player.skillCooldown * 5)}s` : formatKeyName(bindings.skill)}
            </span>
          </button>
        </div>
      </div>

      {/* On-screen Action Controls (Bottom Left for Movement, Bottom Right for Attacks) */}
      <div className="absolute bottom-6 left-6 flex gap-4 pointer-events-auto z-20" id="onscreen-controls-left">
        <button
          onClick={() => {
            window.dispatchEvent(new CustomEvent('trigger-game-action', { detail: 'jump' }));
          }}
          className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-600/90 to-fuchsia-700/90 hover:from-violet-500 hover:to-fuchsia-600 border-2 border-violet-400/40 shadow-[0_8px_24px_rgba(139,92,246,0.3)] hover:shadow-[0_8px_32px_rgba(139,92,246,0.5)] flex flex-col items-center justify-center text-white transition-all transform active:scale-90 hover:scale-105 cursor-pointer select-none"
          id="btn-touch-jump"
        >
          <span className="text-[11px] font-extrabold font-mono uppercase tracking-widest leading-none mb-1">JUMP</span>
          <span className="text-[10px] font-mono leading-none bg-black/40 px-1.5 py-0.5 rounded text-violet-200">
            {formatKeyName(bindings.jump)}
          </span>
        </button>

        <button
          onClick={() => {
            window.dispatchEvent(new CustomEvent('trigger-game-action', { detail: 'slide' }));
          }}
          className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-600/90 to-blue-700/90 hover:from-indigo-500 hover:to-blue-600 border-2 border-indigo-400/40 shadow-[0_8px_24px_rgba(79,70,229,0.3)] hover:shadow-[0_8px_32px_rgba(79,70,229,0.5)] flex flex-col items-center justify-center text-white transition-all transform active:scale-90 hover:scale-105 cursor-pointer select-none"
          id="btn-touch-slide"
        >
          <span className="text-[11px] font-extrabold font-mono uppercase tracking-widest leading-none mb-1">SLIDE</span>
          <span className="text-[10px] font-mono leading-none bg-black/40 px-1.5 py-0.5 rounded text-indigo-200">
            {formatKeyName(bindings.slide)}
          </span>
        </button>
      </div>

      <div className="absolute bottom-6 right-6 flex gap-4 pointer-events-auto z-20" id="onscreen-controls-right">
        <button
          onClick={() => {
            window.dispatchEvent(new CustomEvent('trigger-game-action', { detail: 'attack' }));
          }}
          className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-500/90 to-orange-600/90 hover:from-amber-400 hover:to-orange-500 border-2 border-amber-400/40 shadow-[0_8px_24px_rgba(245,158,11,0.3)] hover:shadow-[0_8px_32px_rgba(245,158,11,0.5)] flex flex-col items-center justify-center text-white transition-all transform active:scale-90 hover:scale-105 cursor-pointer select-none"
          id="btn-touch-shoot"
        >
          <span className="text-[11px] font-extrabold font-mono uppercase tracking-widest leading-none mb-1">SHOOT</span>
          <span className="text-[10px] font-mono leading-none bg-black/40 px-1.5 py-0.5 rounded text-amber-200">
            {formatKeyName(bindings.attack)}
          </span>
        </button>

        <button
          disabled={player.skillCooldown > 0}
          onClick={() => {
            window.dispatchEvent(new CustomEvent('trigger-game-action', { detail: 'skill' }));
          }}
          className={`w-20 h-20 rounded-full border-2 shadow-[0_8px_24px_rgba(236,72,153,0.3)] hover:shadow-[0_8px_32px_rgba(236,72,153,0.5)] flex flex-col items-center justify-center text-white transition-all transform hover:scale-105 cursor-pointer relative overflow-hidden select-none ${
            player.skillCooldown > 0
              ? 'bg-slate-950/80 border-slate-800 text-slate-600 cursor-not-allowed active:scale-100'
              : 'bg-gradient-to-br from-pink-500/90 to-fuchsia-600/90 hover:from-pink-400 hover:to-fuchsia-500 border-pink-400/40 active:scale-90'
          }`}
          id="btn-touch-skill"
        >
          {player.skillCooldown > 0 && (
            <div 
              className="absolute inset-0 bg-fuchsia-950/40 rounded-full flex items-center justify-center"
              style={{ clipPath: `inset(${(player.skillCooldown) * 100}% 0px 0px 0px)` }}
            />
          )}
          <span className={`text-[11px] font-extrabold font-mono uppercase tracking-widest leading-none mb-1 ${player.skillCooldown > 0 ? 'text-slate-500' : 'text-pink-200'}`}>BLAST</span>
          <span className="text-[10px] font-mono leading-none bg-black/40 px-1.5 py-0.5 rounded text-fuchsia-200">
            {player.skillCooldown > 0 ? `${Math.ceil(player.skillCooldown * 5)}s` : formatKeyName(bindings.skill)}
          </span>
        </button>
      </div>

      {/* Warning Flash or Boss HP Bar */}
      <div className="flex flex-col items-center gap-4 w-full mb-4 pointer-events-auto" id="hud-bottom">
        {/* Boss HP Bar */}
        {boss.isActive && (
          <div className="w-full max-w-xl bg-slate-950/90 border border-red-900/40 rounded-2xl p-4 shadow-2xl backdrop-blur-md animate-slide-up" id="boss-hp-container">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-red-400 font-bold tracking-wider text-xs font-mono flex items-center gap-2">
                <Flame className="w-4 h-4 text-red-500 animate-pulse" />
                BOSS DESTRUCTIVE CALAMITY
              </span>
              <span className="text-red-300 font-bold text-xs font-mono">{boss.hp} / {boss.maxHp} HP</span>
            </div>
            <div className="w-full h-3 bg-red-950/50 rounded-full overflow-hidden border border-red-900/30">
              <div 
                className="h-full bg-gradient-to-r from-red-600 to-amber-500 transition-all duration-300"
                style={{ width: `${(boss.hp / boss.maxHp) * 100}%` }}
              />
            </div>
            <p className="text-[10px] text-red-400/70 font-mono text-center mt-1 uppercase tracking-wide">
              {boss.state === 'PRE_ATTACK' ? '⚠️ WARNING: Boss preparing fireballs!' : 'Shoot the boss while avoiding hurdles!'}
            </p>
          </div>
        )}

        {/* Informative tips */}
        {!boss.isActive && player.distance > 800 && (
          <div className="bg-amber-950/50 border border-amber-500/20 text-amber-300 px-4 py-2 rounded-xl text-xs font-mono flex items-center gap-2 animate-bounce">
            <AlertTriangle className="w-4 h-4" />
            WARNING: PREPARE FOR ENCOUNTER. DISTANCE GREATER THAN 800m!
          </div>
        )}

        {!boss.isActive && player.distance >= 1000 && (
          <div className="bg-red-950/50 border border-red-500/20 text-red-300 px-4 py-2 rounded-xl text-xs font-mono flex items-center gap-2 animate-pulse">
            <AlertTriangle className="w-4 h-4 animate-bounce" />
            BOSS DETECTED! DESTROY THE BOSS TO UNLOCK ENDING WARP!
          </div>
        )}
      </div>
    </div>
  );
}
