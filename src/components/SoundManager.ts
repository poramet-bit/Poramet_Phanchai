// Simple retro synth using Web Audio API to avoid external asset dependency issues

class SoundManager {
  private ctx: AudioContext | null = null;
  private volume: number = 0.5;

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  private playTone(freqs: number[], duration: number, type: OscillatorType = 'sine', slide: boolean = false) {
    try {
      this.init();
      if (!this.ctx) return;
      
      const ctx = this.ctx;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = type;
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      const now = ctx.currentTime;
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(this.volume * 0.15, now + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

      if (slide && freqs.length > 1) {
        osc.frequency.setValueAtTime(freqs[0], now);
        osc.frequency.exponentialRampToValueAtTime(freqs[1], now + duration);
      } else {
        const step = duration / freqs.length;
        freqs.forEach((freq, idx) => {
          osc.frequency.setValueAtTime(freq, now + idx * step);
        });
      }

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {
      console.warn('Audio play blocked or unsupported:', e);
    }
  }

  playAttack() {
    // Punch / Swoosh sound (fast downward pitch slide)
    this.playTone([400, 100], 0.15, 'triangle', true);
  }

  playJump() {
    // Quick ascending pitch for jumping
    this.playTone([200, 450], 0.12, 'sine', true);
  }

  playSlide() {
    // Low sweeping noise-like sound for sliding
    this.playTone([150, 120, 100], 0.2, 'triangle', true);
  }

  playSkill() {
    // Laser/Blast sound (fast upward and down pitch)
    this.playTone([150, 600, 1000, 100], 0.35, 'sawtooth', false);
  }

  playHurt() {
    // Retro damage crunch
    this.playTone([120, 80, 50], 0.25, 'sawtooth', false);
  }

  playEnemyHit() {
    // High punch impact
    this.playTone([300, 150], 0.1, 'triangle', true);
  }

  playEnemyKilled() {
    // Disappear/spark sound
    this.playTone([500, 800, 1200], 0.15, 'sine', false);
  }

  playCollect() {
    // Classic item pickup coin chimes (Arpeggio)
    this.playTone([523.25, 659.25, 783.99, 1046.50], 0.2, 'sine', false);
  }

  playBossSpawn() {
    // Dramatic boss alert
    this.playTone([100, 80, 100, 80, 60], 0.6, 'sawtooth', false);
  }

  playBossShoot() {
    // Boss firing fireball (upward high slide)
    this.playTone([200, 800], 0.25, 'sine', true);
  }

  playExplosion() {
    // Fireball explosion / Boss death (low rumbling noise/sawtooth)
    this.playTone([180, 120, 60, 30], 0.4, 'sawtooth', false);
  }

  playGameOver() {
    // Descending sad melody
    this.playTone([293.66, 277.18, 261.63, 196.00], 0.8, 'triangle', false);
  }

  playVictory() {
    // Ascending happy fanfare!
    this.playTone([261.63, 329.63, 392.00, 523.25, 659.25, 783.99], 0.6, 'sine', false);
  }
}

export const sound = new SoundManager();
