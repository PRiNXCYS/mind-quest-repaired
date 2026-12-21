// Web Audio API Procedural Chiptune Synthesizer & Sound FX Engine
// Generates authentic 8-bit / 16-bit cyber audio with zero external audio assets!

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.masterGain = null;
    this.isMuted = false;
    this.musicPlaying = false;
    this.currentMusicTimer = null;
    this.stepIndex = 0;
    this.isBossMusic = false;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.8, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.45, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.init();
    this.isMuted = !this.isMuted;
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.8, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  // Play a simple frequency note with envelope
  playTone(freq, type = 'square', duration = 0.1, gainVal = 0.3) {
    if (this.isMuted) return;
    this.init();
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  // Sound FX
  playClick() {
    this.playTone(880, 'square', 0.04, 0.2);
  }

  playSelect() {
    this.playTone(440, 'triangle', 0.05, 0.3);
    setTimeout(() => this.playTone(660, 'triangle', 0.07, 0.3), 50);
  }

  playScan() {
    if (this.isMuted) return;
    this.init();
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(1200, this.ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.15);
    } catch (e) {}
  }

  playCorrect() {
    // Triumphant 3-note arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'triangle', 0.25, 0.35);
      }, idx * 75);
    });
  }

  playError() {
    // Low retro buzz
    if (this.isMuted) return;
    this.init();
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(110, this.ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    } catch (e) {}
  }

  playReward() {
    // Shimmering coin/star chime
    const notes = [800, 1000, 1200, 1600];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'sine', 0.15, 0.25);
      }, idx * 60);
    });
  }

  playLevelUp() {
    // Fanfare
    const notes = [392, 523.25, 659.25, 783.99, 659.25, 783.99, 1046.50];
    const delays = [0, 100, 200, 300, 450, 550, 700];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'square', idx === 6 ? 0.6 : 0.15, 0.3);
      }, delays[idx]);
    });
  }

  playBossHit() {
    // Heavy crunch / explosion
    if (this.isMuted) return;
    this.init();
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.35);
    } catch (e) {}
  }

  // Procedural Cyberpunk Chiptune Music Generator
  toggleMusic(forceBoss = false) {
    this.init();
    if (this.musicPlaying) {
      this.stopMusic();
      return false;
    } else {
      this.startMusic(forceBoss);
      return true;
    }
  }

  startMusic(bossMode = false) {
    this.init();
    this.stopMusic();
    this.musicPlaying = true;
    this.isBossMusic = bossMode;
    this.stepIndex = 0;

    const tempo = bossMode ? 140 : 116; // BPM
    const stepDuration = (60 / tempo) / 4; // 16th notes

    // Bassline and lead patterns
    const normalBass = [
      130.81, 0, 130.81, 0, 155.56, 0, 174.61, 0, // C, Eb, F
      130.81, 0, 130.81, 0, 196.00, 0, 174.61, 0  // C, G, F
    ];
    const normalLead = [
      523.25, 0, 659.25, 783.99, 0, 659.25, 0, 523.25,
      587.33, 0, 698.46, 0, 783.99, 880.00, 783.99, 0
    ];

    const bossBass = [
      110.00, 110.00, 0, 110.00, 123.47, 0, 130.81, 146.83,
      110.00, 110.00, 0, 110.00, 164.81, 0, 146.83, 130.81
    ];
    const bossLead = [
      440.00, 493.88, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88,
      440.00, 0, 659.25, 0, 587.33, 659.25, 880.00, 0
    ];

    const bassLine = bossMode ? bossBass : normalBass;
    const leadLine = bossMode ? bossLead : normalLead;

    const playStep = () => {
      if (!this.musicPlaying || this.isMuted) return;

      const currentStep = this.stepIndex % 16;

      // Bass note
      const bassFreq = bassLine[currentStep];
      if (bassFreq > 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(bassFreq, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.22, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + stepDuration * 1.5);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start();
        osc.stop(this.ctx.currentTime + stepDuration * 1.5);
      }

      // Lead note
      const leadFreq = leadLine[currentStep];
      if (leadFreq > 0 && Math.random() > 0.15) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(leadFreq, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.005, this.ctx.currentTime + stepDuration * 1.2);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start();
        osc.stop(this.ctx.currentTime + stepDuration * 1.2);
      }

      // Subtle hi-hat / snare noise burst on backbeats
      if (currentStep % 4 === 2) {
        this.playDrumSnare(stepDuration * 0.8);
      } else if (currentStep % 2 === 0) {
        this.playDrumHat(stepDuration * 0.4);
      }

      this.stepIndex++;
    };

    this.currentMusicTimer = setInterval(playStep, stepDuration * 1000);
  }

  playDrumHat(duration) {
    if (!this.ctx || this.isMuted) return;
    try {
      const bufferSize = this.ctx.sampleRate * duration;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 7000;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);

      whiteNoise.start();
    } catch (e) {}
  }

  playDrumSnare(duration) {
    if (!this.ctx || this.isMuted) return;
    try {
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + duration);
      oscGain.gain.setValueAtTime(0.1, this.ctx.currentTime);
      oscGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
      osc.connect(oscGain);
      oscGain.connect(this.musicGain);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {}
  }

  stopMusic() {
    if (this.currentMusicTimer) {
      clearInterval(this.currentMusicTimer);
      this.currentMusicTimer = null;
    }
    this.musicPlaying = false;
  }
}

window.soundEngine = new SoundEngine();
