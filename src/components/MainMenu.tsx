import React, { useState, useEffect } from 'react';
import { GameSettings, KeyBindings } from '../types';
import { sound } from './SoundManager';
import { Settings, Play, ArrowLeft, RotateCcw, Volume2, Sparkles } from 'lucide-react';

interface MainMenuProps {
  settings: GameSettings;
  setSettings: React.Dispatch<React.SetStateAction<GameSettings>>;
  onStartGame: () => void;
}

export default function MainMenu({ settings, setSettings, onStartGame }: MainMenuProps) {
  const [showOptions, setShowOptions] = useState(false);
  const [activeBindingKey, setActiveBindingKey] = useState<keyof KeyBindings | null>(null);

  useEffect(() => {
    sound.init();
  }, []);

  const handleStart = () => {
    sound.playCollect();
    onStartGame();
  };

  const handlePreset = (preset: 'SPACE_S' | 'W_S' | 'UP_DOWN') => {
    sound.playCollect();
    let newBindings: KeyBindings;
    if (preset === 'SPACE_S') {
      newBindings = {
        jump: ' ',
        slide: 's',
        attack: 'p',
        skill: 'o',
      };
    } else if (preset === 'W_S') {
      newBindings = {
        jump: 'w',
        slide: 's',
        attack: 'p',
        skill: 'o',
      };
    } else {
      newBindings = {
        jump: 'ArrowUp',
        slide: 'ArrowDown',
        attack: 'p',
        skill: 'o',
      };
    }
    setSettings(prev => ({
      ...prev,
      bindings: newBindings,
    }));
  };

  const startListeningForKey = (e: React.MouseEvent<HTMLButtonElement>, bindingKey: keyof KeyBindings) => {
    sound.playAttack();
    e.currentTarget.blur();
    setActiveBindingKey(bindingKey);
  };

  useEffect(() => {
    if (!activeBindingKey) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      let key = e.key;
      // Normalize letters to lowercase for easier comparisons
      if (key.length === 1) {
        key = key.toLowerCase();
      }

      setSettings(prev => ({
        ...prev,
        bindings: {
          ...prev.bindings,
          [activeBindingKey]: key,
        },
      }));
      setActiveBindingKey(null);
      sound.playCollect();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeBindingKey, setSettings]);

  const resetToDefault = () => {
    sound.playCollect();
    setSettings({
      bindings: {
        jump: ' ',
        slide: 's',
        attack: 'p',
        skill: 'o',
      },
      soundVolume: 0.5,
    });
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setSettings(prev => ({ ...prev, soundVolume: vol }));
    sound.setVolume(vol);
    if (Math.random() < 0.2) {
      sound.playEnemyHit();
    }
  };

  const formatKeyName = (key: string) => {
    if (key === ' ') return 'SPACE';
    if (key.startsWith('Arrow')) return key.replace('Arrow', '↑ ');
    return key.toUpperCase();
  };

  return (
    <div 
      className="relative w-full h-screen bg-slate-950 flex flex-col items-center justify-center overflow-hidden font-sans select-none"
      id="main-menu-container"
    >
      {/* Animated Background Grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#111827_1px,transparent_1px),linear-gradient(to_bottom,#111827_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-40"></div>
      
      {/* Radiant Glow */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-violet-600/10 blur-[120px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>

      {!showOptions ? (
        <div className="z-10 flex flex-col items-center max-w-lg px-6 text-center animate-fade-in" id="menu-primary-view">
          {/* Main Logo from Cloudinary */}
          <div className="relative mb-8 group" id="logo-wrapper">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 opacity-30 blur-xl group-hover:opacity-50 transition duration-1000"></div>
            <img 
              src="https://res.cloudinary.com/dsucg33fv/image/upload/v1782709347/logo_i8827v.png" 
              alt="Logo" 
              className="w-80 h-auto object-contain relative rounded-lg transform hover:scale-105 transition duration-300 drop-shadow-[0_10px_20px_rgba(139,92,246,0.3)]"
              referrerPolicy="no-referrer"
              id="game-logo-image"
            />
          </div>

          <p className="text-violet-300/80 tracking-widest uppercase font-mono text-xs mb-8 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400 animate-pulse" />
            Cookie Run x Shoot Action
          </p>

          <div className="flex flex-col gap-4 w-64" id="menu-buttons">
            <button
              onClick={handleStart}
              className="group relative px-8 py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold rounded-xl shadow-lg hover:shadow-violet-500/25 border border-violet-400/20 hover:scale-105 transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer"
              id="btn-start-game"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>START RUNNING</span>
            </button>

            <button
              onClick={() => { sound.playCollect(); setShowOptions(true); }}
              className="group px-8 py-3 bg-slate-900/80 hover:bg-slate-800 text-violet-200 hover:text-white font-semibold rounded-xl border border-slate-800 hover:border-slate-700 hover:scale-105 transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer"
              id="btn-options"
            >
              <Settings className="w-5 h-5" />
              <span>CONTROLS & AUDIO</span>
            </button>
          </div>

          <div className="mt-12 text-slate-500 font-mono text-[11px] bg-slate-950/80 p-3 rounded-lg border border-slate-900" id="quick-controls">
            Jump: <span className="text-violet-400">Space / W</span> | Slide: <span className="text-violet-400">S</span> | Shoot: <span className="text-violet-400">P</span> | Skill: <span className="text-violet-400">O</span>
          </div>
        </div>
      ) : (
        <div className="z-10 flex flex-col w-full max-w-xl px-6 animate-fade-in" id="menu-options-view">
          <div className="flex items-center gap-4 mb-8" id="options-header">
            <button
              onClick={() => { sound.playCollect(); setShowOptions(false); }}
              className="p-2 bg-slate-900 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white border border-slate-800 transition cursor-pointer"
              id="btn-back-menu"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-2xl font-bold text-white tracking-wide">SETTINGS & CONTROLS</h2>
              <p className="text-slate-400 text-xs font-mono">Endless Runner configurations</p>
            </div>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-6 border border-slate-800 flex flex-col gap-6" id="options-body">
            {/* Presets */}
            <div id="presets-section">
              <h3 className="text-sm font-semibold text-violet-300 uppercase tracking-wider mb-3 font-mono">Presets</h3>
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => handlePreset('SPACE_S')}
                  className="px-4 py-2 bg-slate-800/80 hover:bg-slate-700/80 text-white text-xs font-semibold rounded-lg border border-slate-700/50 hover:border-violet-500 transition cursor-pointer"
                  id="preset-space-s"
                >
                  SPACE & S
                </button>
                <button
                  onClick={() => handlePreset('W_S')}
                  className="px-4 py-2 bg-slate-800/80 hover:bg-slate-700/80 text-white text-xs font-semibold rounded-lg border border-slate-700/50 hover:border-violet-500 transition cursor-pointer"
                  id="preset-w-s"
                >
                  W & S Keys
                </button>
                <button
                  onClick={() => handlePreset('UP_DOWN')}
                  className="px-4 py-2 bg-slate-800/80 hover:bg-slate-700/80 text-white text-xs font-semibold rounded-lg border border-slate-700/50 hover:border-violet-500 transition cursor-pointer"
                  id="preset-up-down"
                >
                  Arrow Keys
                </button>
              </div>
            </div>

            {/* Custom Bindings */}
            <div id="bindings-section">
              <h3 className="text-sm font-semibold text-violet-300 uppercase tracking-wider mb-3 font-mono">Customise Key Bindings</h3>
              <p className="text-slate-500 text-xs mb-4">Click any action to rebind, then press your desired key.</p>
              
              <div className="grid grid-cols-2 gap-4" id="bindings-grid">
                {[
                  { label: 'Jump (Double Jump)', key: 'jump' as keyof KeyBindings },
                  { label: 'Slide / Duck', key: 'slide' as keyof KeyBindings },
                  { label: 'Shoot / Fire', key: 'attack' as keyof KeyBindings },
                  { label: 'Cleansing Skill', key: 'skill' as keyof KeyBindings },
                ].map(({ label, key }) => (
                  <div key={key} className="flex items-center justify-between p-3 bg-slate-950/40 rounded-xl border border-slate-800/60">
                    <span className="text-slate-300 text-sm">{label}</span>
                    <button
                      onClick={(e) => startListeningForKey(e, key)}
                      className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition min-w-[85px] text-center border cursor-pointer ${
                        activeBindingKey === key
                          ? 'bg-violet-600 border-violet-400 text-white animate-pulse'
                          : 'bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-violet-400 hover:text-violet-300'
                      }`}
                      id={`bind-btn-${key}`}
                    >
                      {activeBindingKey === key ? 'Press key...' : formatKeyName(settings.bindings[key])}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Sound Level */}
            <div className="border-t border-slate-800/80 pt-5" id="audio-settings-section">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-300 text-sm flex items-center gap-2 font-mono">
                  <Volume2 className="w-4 h-4 text-violet-400" />
                  SOUND VOLUME
                </span>
                <span className="text-violet-400 font-bold text-sm font-mono">{Math.round(settings.soundVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.soundVolume}
                onChange={handleVolumeChange}
                className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-violet-500"
                id="volume-slider"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-between items-center" id="options-footer">
            <button
              onClick={resetToDefault}
              className="text-xs text-slate-500 hover:text-violet-400 flex items-center gap-1.5 py-1 transition cursor-pointer"
              id="btn-reset-defaults"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to Defaults
            </button>
            <button
              onClick={() => { sound.playCollect(); setShowOptions(false); }}
              className="px-6 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl border border-violet-500/20 shadow-md transition cursor-pointer"
              id="btn-save-options"
            >
              Save Settings
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
