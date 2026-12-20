/* AudioManager (Web Audio API)
   Dimuat sebagai script klasik berurutan (lihat index.html); semua nama top-level bersifat global bersama. */
'use strict';

/* ------------------------------------------------------------------------
   4. AUDIO MANAGER (UI CLICK + BELL CHIME + MISSION FANFARE)
   ------------------------------------------------------------------------ */
class AudioManager {
  constructor(soundState) {
    this.state = soundState;
    this.ctx = null;
    this.speakerOsc = null;
    this.speakerGain = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        // Limiter lembut agar suara lantang & jernih di speaker laptop tanpa pecah (clipping)
        if (typeof this.ctx.createDynamicsCompressor === 'function') {
          this.masterOut = this.ctx.createDynamicsCompressor();
          this.masterOut.threshold.value = -8;
          this.masterOut.knee.value = 12;
          this.masterOut.ratio.value = 6;
          this.masterOut.attack.value = 0.003;
          this.masterOut.release.value = 0.15;
          this.masterOut.connect(this.ctx.destination);
        } else {
          this.masterOut = this.ctx.destination;
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => { });
    }
  }

  playTone(freq, duration, type = 'triangle', volMul = 0.26, delay = 0) {
    if (this.state.muted || this.state.sfxVolume <= 0) return;
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const start = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const vol = Math.max(0.002, (this.state.sfxVolume / 100) * volMul);

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(vol, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      osc.connect(gain);
      gain.connect(this.masterOut || this.ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.015);
    } catch {
      // Fallback aman
    }
  }

  playUiClick(pitch = 580) {
    this.playTone(pitch, 0.085, 'triangle', 0.26, 0);
  }

  playProbeLock() {
    this.playTone(740, 0.09, 'sine', 0.22, 0);
    this.playTone(1046.5, 0.12, 'triangle', 0.18, 0.045);
  }

  playBellChime() {
    this.playTone(880, 0.5, 'sine', 0.44, 0);
    this.playTone(1320, 0.38, 'triangle', 0.25, 0.01);
    this.playTone(1760, 0.24, 'sine', 0.14, 0.02);
  }

  playSensorPing() {
    this.playTone(660, 0.2, 'triangle', 0.34, 0);
    this.playTone(990, 0.26, 'sine', 0.3, 0.08);
  }

  playRopeWhoosh() {
    if (this.state.muted || this.state.sfxVolume <= 0) return;
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const vol = Math.max(0.002, (this.state.sfxVolume / 100) * 0.36);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.11);
      osc.frequency.exponentialRampToValueAtTime(195, now + 0.26);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.masterOut || this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.29);
    } catch {
      // Fallback aman
    }
  }

  playSpringPush() {
    if (this.state.muted || this.state.sfxVolume <= 0) return;
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const vol = Math.max(0.002, (this.state.sfxVolume / 100) * 0.34);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(330, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(290, now + 0.24);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(this.masterOut || this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.27);
    } catch {
      // Fallback aman
    }
  }

  playGuitarPluck(freqHz = 329.63, ampScale = 1.0) {
    const f = Math.max(95, Math.min(960, freqHz));
    const s = Math.max(0.25, Math.min(1.3, ampScale));
    this.playTone(f, 0.7, 'triangle', 0.36 * s, 0);
    this.playTone(f * 2, 0.42, 'sine', 0.17 * s, 0.004);
    this.playTone(f * 3, 0.24, 'sine', 0.08 * s, 0.008);
  }

  playSoundSample(freqHz = 330, ampNorm = 0.6) {
    // Bunyi uji singkat 0,65 detik yang jelas & hangat (termasuk Bass agar tetap lantang di speaker laptop!)
    const f = Math.max(130, Math.min(820, freqHz));
    const bassBoost = f < 260 ? 1.55 : f < 380 ? 1.2 : 1.0;
    const vol = Math.min(0.68, (0.2 + Math.max(0, Math.min(1, ampNorm)) * 0.3) * bassBoost);
    this.playTone(f, 0.65, 'triangle', vol, 0);
    this.playTone(f * 2, 0.48, 'sine', vol * (f < 260 ? 0.52 : 0.3), 0.005);
    if (f < 260) {
      this.playTone(f * 3, 0.32, 'sine', vol * 0.22, 0.01);
    }
  }

  setSpeakerTone(active, freqHz = 330, ampNorm = 0.5) {
    if (!active || this.state.muted || this.state.sfxVolume <= 0) {
      if (this.speakerGain && this.ctx) {
        try {
          const now = this.ctx.currentTime;
          this.speakerGain.gain.cancelScheduledValues(now);
          this.speakerGain.gain.setTargetAtTime(0.0001, now, 0.03);
        } catch {}
      }
      if (this.speakerOsc) {
        const oldOsc = this.speakerOsc;
        this.speakerOsc = null;
        this.speakerGain = null;
        setTimeout(() => { try { oldOsc.stop(); oldOsc.disconnect(); } catch {} }, 120);
      }
      return;
    }
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const targetVol = Math.max(0.01, (this.state.sfxVolume / 100) * (0.06 + ampNorm * 0.28));
      const f = Math.max(110, Math.min(900, freqHz));
      if (!this.speakerOsc) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(targetVol, now + 0.05);
        osc.connect(gain);
        gain.connect(this.masterOut || this.ctx.destination);
        osc.start(now);
        this.speakerOsc = osc;
        this.speakerGain = gain;
      } else {
        this.speakerOsc.frequency.setTargetAtTime(f, now, 0.04);
        this.speakerGain.gain.setTargetAtTime(targetVol, now, 0.04);
      }
    } catch {
      // Fallback aman
    }
  }

  playWaterDrop() {
    if (this.state.muted || this.state.sfxVolume <= 0) return;
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const vol = Math.max(0.002, (this.state.sfxVolume / 100) * 0.34);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.13);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(this.masterOut || this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    } catch {
      // Fallback aman
    }
  }

  playMediaAction(mediaId) {
    if (mediaId === 'guitar') this.playGuitarPluck();
    else if (mediaId === 'water') this.playWaterDrop();
    else if (mediaId === 'ultrasonic') this.playSensorPing();
    else if (mediaId === 'sound') this.playTone(260, 0.22, 'sine', 0.32, 0);
    else if (mediaId === 'slinky') this.playSpringPush();
    else this.playRopeWhoosh();
  }

  playMissionResult(success) {
    if (success) {
      this.playTone(523.25, 0.2, 'triangle', 0.34, 0);
      this.playTone(659.25, 0.2, 'triangle', 0.34, 0.12);
      this.playTone(783.99, 0.36, 'triangle', 0.38, 0.24);
    } else {
      this.playTone(349.23, 0.24, 'triangle', 0.32, 0);
      this.playTone(293.66, 0.35, 'triangle', 0.32, 0.18);
    }
  }

  toggleMute() {
    this.state.muted = !this.state.muted;
    if (this.state.muted) this.setSpeakerTone(false);
    savePersistedState(persisted);
    this.syncUI();
    if (!this.state.muted) this.playUiClick(620);
  }

  setBgmVolume(val) {
    this.state.bgmVolume = Number(val);
    savePersistedState(persisted);
    this.syncUI();
  }

  setSfxVolume(val) {
    this.state.sfxVolume = Number(val);
    savePersistedState(persisted);
    this.syncUI();
  }

  syncUI() {
    const muted = this.state.muted;
    const icoSvg = muted
      ? '<svg class="ui-ico"><use href="#ico-mute"></use></svg>'
      : '<svg class="ui-ico"><use href="#ico-sound"></use></svg>';
    document.querySelectorAll('.js-sound-icon').forEach((el) => {
      el.innerHTML = icoSvg;
    });
    const muteBtn = document.getElementById('btn-master-mute');
    if (muteBtn) muteBtn.innerHTML = `${icoSvg} ${muted ? 'Dibisukan' : 'Aktif'}`;
    const sfxInput = document.getElementById('sound-sfx');
    const sfxVal = document.getElementById('sound-sfx-val');
    if (sfxInput && sfxVal) {
      sfxInput.value = this.state.sfxVolume;
      sfxVal.textContent = `${this.state.sfxVolume}%`;
    }
  }
}

const audio = new AudioManager(persisted.sound);
