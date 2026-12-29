(() => {
  "use strict";

  class QuizSoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    setEnabled(val) {
      this.enabled = Boolean(val);
    }

    isEnabled() {
      return this.enabled;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playTone({
      freq,
      endFreq = null,
      type = "sine",
      duration = 0.14,
      delay = 0,
      volume = 0.18,
      attack = 0.008,
    }) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume, start + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    }

    // UIタップ音（軽くポコッとした音）
    playClick() {
      this.playTone({
        freq: 520,
        endFreq: 640,
        type: "sine",
        duration: 0.055,
        volume: 0.09,
        attack: 0.004,
      });
    }

    // クイズ開始音
    playStart() {
      const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
      notes.forEach((f, i) => {
        this.playTone({
          freq: f,
          type: "triangle",
          duration: 0.13,
          delay: i * 0.06,
          volume: 0.14,
        });
      });
    }

    // Duolingo風の明るい2音正解チャイム（コンボで少しずつ音程が上がる）
    playCorrect(combo = 1) {
      const semitoneBoost = Math.min(Math.max(combo - 1, 0), 7);
      const ratio = Math.pow(2, semitoneBoost / 12);
      const base1 = 587.33 * ratio; // D5〜
      const base2 = 880.0 * ratio;  // A5〜

      // 1音目（クリアなアタック）
      this.playTone({ freq: base1, type: "sine", duration: 0.14, delay: 0, volume: 0.18 });
      this.playTone({ freq: base1 * 2, type: "triangle", duration: 0.1, delay: 0, volume: 0.05 });

      // 2音目（伸びやかな上昇チャイム）
      this.playTone({ freq: base2, type: "sine", duration: 0.28, delay: 0.085, volume: 0.21 });
      this.playTone({ freq: base2 * 1.5, type: "sine", duration: 0.22, delay: 0.11, volume: 0.07 });
    }

    // コンボボーナス（3, 5, 10連続など）のキラキラ音
    playComboMilestone() {
      const arp = [659.25, 783.99, 987.77, 1318.51]; // E5, G5, B5, E6
      arp.forEach((f, i) => {
        this.playTone({
          freq: f,
          type: "triangle",
          duration: 0.18,
          delay: 0.14 + i * 0.055,
          volume: 0.12,
        });
      });
    }

    // 耳に優しいDuolingo風の不正解音（柔らかい低めの2音下降）
    playWrong() {
      this.playTone({
        freq: 293.66, // D4
        endFreq: 261.63,
        type: "triangle",
        duration: 0.13,
        delay: 0,
        volume: 0.18,
      });
      this.playTone({
        freq: 220.0, // A3
        endFreq: 185.0,
        type: "triangle",
        duration: 0.24,
        delay: 0.11,
        volume: 0.19,
      });
    }

    // ブックマーク切替音
    playBookmark(active) {
      this.playTone({
        freq: active ? 783.99 : 523.25,
        endFreq: active ? 1046.5 : 440.0,
        type: "sine",
        duration: 0.11,
        volume: 0.11,
      });
    }

    // クイズ完了ファンファーレ
    playResult(pct) {
      if (pct >= 80) {
        // 勝利のファンファーレ！
        const melody = [
          { f: 523.25, d: 0.11, t: 0.0 },   // C5
          { f: 659.25, d: 0.11, t: 0.09 },  // E5
          { f: 783.99, d: 0.11, t: 0.18 },  // G5
          { f: 1046.5, d: 0.42, t: 0.28 },  // C6
        ];
        melody.forEach((n) => {
          this.playTone({ freq: n.f, type: "triangle", duration: n.d, delay: n.t, volume: 0.17 });
          this.playTone({ freq: n.f, type: "sine", duration: n.d, delay: n.t, volume: 0.13 });
        });
        // 最後の和音
        [523.25, 659.25, 783.99].forEach((f) => {
          this.playTone({ freq: f, type: "sine", duration: 0.45, delay: 0.28, volume: 0.07 });
        });
      } else {
        // お疲れさまジングル
        const notes = [440.0, 523.25, 659.25];
        notes.forEach((f, i) => {
          this.playTone({
            freq: f,
            type: "sine",
            duration: i === 2 ? 0.3 : 0.13,
            delay: i * 0.1,
            volume: 0.14,
          });
        });
      }
    }

    // レベルアップ音
    playLevelUp() {
      const notes = [523.25, 587.33, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((f, i) => {
        this.playTone({
          freq: f,
          type: "triangle",
          duration: i === notes.length - 1 ? 0.38 : 0.1,
          delay: 0.35 + i * 0.06,
          volume: 0.13,
        });
      });
    }
  }

  window.QuizSound = new QuizSoundEngine();
})();
