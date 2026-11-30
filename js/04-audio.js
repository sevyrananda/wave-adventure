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
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => { });
    }
  }

  playTone(freq, duration, type = 'triangle', volMul = 0.08, delay = 0) {
    if (this.state.muted || this.state.sfxVolume <= 0) return;
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const start = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const vol = (this.state.sfxVolume / 100) * volMul;

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(vol, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.01);
    } catch {
      // Fallback aman
    }
  }

  playUiClick(pitch = 540) {
    this.playTone(pitch, 0.07, 'triangle', 0.08, 0);
  }

  playBellChime() {
    this.playTone(880, 0.45, 'sine', 0.14, 0);
    this.playTone(1320, 0.35, 'triangle', 0.07, 0.01);
  }

  playSensorPing() {
    this.playTone(660, 0.18, 'sine', 0.11, 0);
    this.playTone(990, 0.22, 'sine', 0.09, 0.08);
  }

  playRopeWhoosh() {
    if (this.state.muted || this.state.sfxVolume <= 0) return;
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const vol = (this.state.sfxVolume / 100) * 0.09;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.24);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.27);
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
      const vol = (this.state.sfxVolume / 100) * 0.08;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.22);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    } catch {
      // Fallback aman
    }
  }

  playMissionResult(success) {
    if (success) {
      this.playTone(523.25, 0.18, 'triangle', 0.11, 0);
      this.playTone(659.25, 0.18, 'triangle', 0.11, 0.12);
      this.playTone(783.99, 0.32, 'triangle', 0.12, 0.24);
    } else {
      this.playTone(349.23, 0.22, 'triangle', 0.1, 0);
      this.playTone(293.66, 0.32, 'triangle', 0.1, 0.18);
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
