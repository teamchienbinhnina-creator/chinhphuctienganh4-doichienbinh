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
