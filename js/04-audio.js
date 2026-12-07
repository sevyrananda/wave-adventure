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
