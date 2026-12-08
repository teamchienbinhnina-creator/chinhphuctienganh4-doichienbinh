import type { AppSettings } from '../types/curriculum';

class SoundService {
  private ctx: AudioContext | null = null;
  private settings: AppSettings = {
    soundEnabled: true,
    soundVolume: 0.7,
    reducedMotion: false,
    voiceAccent: 'en-GB',
    speechRate: 0.92,
  };

  updateSettings(settings: AppSettings) {
    this.settings = settings;
  }

  private getContext(): AudioContext | null {
    if (!this.settings.soundEnabled) return null;
    if (typeof window === 'undefined') return null;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    delay = 0,
    gainScale = 0.22
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const volume = Math.max(0.02, Math.min(1, this.settings.soundVolume)) * gainScale;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(540, 0.06, 'triangle', 0, 0.14);
  }

  playCorrect() {
    this.playTone(523.25, 0.13, 'triangle', 0, 0.22); // C5
    this.playTone(659.25, 0.15, 'triangle', 0.09, 0.22); // E5
    this.playTone(783.99, 0.22, 'triangle', 0.18, 0.24); // G5
  }

  // Gentle, non-scary encouraging sound for wrong answers
  playWrong() {
    this.playTone(330, 0.16, 'sine', 0, 0.18);
    this.playTone(277.18, 0.24, 'sine', 0.12, 0.16);
  }

  playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.2, 'triangle', idx * 0.1, 0.24);
    });
  }

  playComplete() {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.18, 'triangle', idx * 0.09, 0.22);
    });
  }

  playPop() {
    this.playTone(680, 0.055, 'sine', 0, 0.2);
    this.playTone(960, 0.07, 'triangle', 0.03, 0.18);
  }

  playCardFlip() {
    this.playTone(460, 0.05, 'triangle', 0, 0.12);
    this.playTone(620, 0.06, 'sine', 0.035, 0.12);
  }

  playBoost() {
    this.playTone(440, 0.08, 'triangle', 0, 0.18);
    this.playTone(587.33, 0.09, 'triangle', 0.06, 0.2);
    this.playTone(880, 0.14, 'triangle', 0.12, 0.22);
  }

  playBell() {
    this.playTone(987.77, 0.28, 'sine', 0, 0.22); // B5
    this.playTone(1479.98, 0.35, 'triangle', 0.04, 0.16); // F#6 shimmer
  }

  playHit() {
    this.playTone(220, 0.09, 'sawtooth', 0, 0.16);
    this.playTone(523.25, 0.12, 'triangle', 0.05, 0.22);
    this.playTone(783.99, 0.15, 'triangle', 0.1, 0.2);
  }

  playBossAttack() {
    this.playTone(260, 0.14, 'sawtooth', 0, 0.12);
    this.playTone(195, 0.18, 'sine', 0.1, 0.15);
  }

  playBossDefeat() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    fanfare.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', idx * 0.09, 0.24);
    });
  }

  speakEnglish(text: string, rateMultiplier = 1) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const preferredLang = this.settings.voiceAccent;
      const matchedVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith(preferredLang.toLowerCase())) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));

      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
      utterance.lang = preferredLang;
      utterance.rate = Math.max(0.55, Math.min(1.4, this.settings.speechRate * rateMultiplier));
      utterance.volume = this.settings.soundEnabled ? this.settings.soundVolume : 0.8;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Fail gracefully if speech synthesis is unavailable
    }
  }
}

export const soundService = new SoundService();
