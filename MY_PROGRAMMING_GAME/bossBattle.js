// Epic Boss Battle Engine for Mission 6: The Final Bug Boss
// GLITCHZILLA - Kernel Overlord!

class BossBattleEngine {
  constructor() {
    this.bossMaxHp = 1000;
    this.bossHp = 1000;
    this.bossPhase = 1;
    this.isActive = false;
    this.glitchTimer = null;
  }

  startBossEncounter() {
    this.isActive = true;
    this.bossHp = this.bossMaxHp;
    this.bossPhase = 1;

    // Switch music to boss mode!
    if (window.soundEngine) {
      window.soundEngine.startMusic(true);
    }

    // Trigger visual alarm flash
    this.triggerScreenGlitch();
  }

  damageBoss(amount = 350) {
    this.bossHp = Math.max(0, this.bossHp - amount);

    if (window.soundEngine) {
      window.soundEngine.playBossHit();
    }

    // Update HP bar
    this.updateHpDisplay();

    // Trigger Screen Shake
    document.body.classList.add('screen-shake');
    setTimeout(() => document.body.classList.remove('screen-shake'), 400);

    if (this.bossHp <= 0) {
      this.defeatBoss();
    }
  }

  updateHpDisplay() {
    const hpBar = document.getElementById('bossHpFill');
    const hpText = document.getElementById('bossHpText');
    if (hpBar) {
      const pct = (this.bossHp / this.bossMaxHp) * 100;
      hpBar.style.width = `${pct}%`;
      if (pct < 30) {
        hpBar.style.backgroundColor = '#ef4444';
      } else if (pct < 60) {
        hpBar.style.backgroundColor = '#f59e0b';
      } else {
        hpBar.style.backgroundColor = '#dc2626';
      }
    }
    if (hpText) {
      hpText.textContent = `${this.bossHp} / ${this.bossMaxHp} HP`;
    }
  }

  triggerScreenGlitch() {
    const overlay = document.getElementById('glitchOverlay');
    if (overlay) {
      overlay.classList.add('glitch-active');
      setTimeout(() => overlay.classList.remove('glitch-active'), 800);
    }
  }

  defeatBoss() {
    this.isActive = false;
    if (window.soundEngine) {
      window.soundEngine.playLevelUp();
      setTimeout(() => window.soundEngine.playCorrect(), 600);
    }

    // Trigger fireworks / victory modal
    const victoryModal = document.getElementById('bossVictoryModal');
    if (victoryModal) {
      victoryModal.classList.add('visible');
    }
  }
}

window.bossBattleEngine = new BossBattleEngine();
