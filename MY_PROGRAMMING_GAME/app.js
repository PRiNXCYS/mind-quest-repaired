// Main Application Controller for Mind Quest: World 6 - Debugging Zone
// Coordinates state, sound, UI views, feedback, mission advancement, and leveling!

class MindQuestApp {
  constructor() {
    this.missions = window.MISSIONS_DATA;
    this.currentMissionId = 2; // Default starting on Mission 2: Logic Error as in user screenshot!
    this.currentLanguage = 'java'; // 'java' | 'python' | 'javascript'
    this.solutionMode = 'quiz'; // 'quiz' | 'code'
    this.selectedOptionIndex = null;
    this.userEditedCode = '';
    this.submissionPending = false;

    // Player Progress State
    this.playerLevel = 3;
    this.playerXp = 350;
    this.xpForNextLevel = 500;
    this.levelTitle = "Bug Hunter";
    this.stars = 3;
    this.streakDays = 5;

    // Components
    this.worldMap = null;
    this.flowchart = null;
    this.toolsController = null;

    this.loadState();
  }

  init() {
    // Initialize Sub-components
    this.worldMap = new window.WorldMapCanvas('worldMapCanvas');
    this.worldMap.start();

    this.flowchart = new window.FlowchartController('flowchartContainer');
    this.toolsController = new window.ToolsController();

    this.bindDomEvents();
    this.renderAll();

    // Set initial flowchart step
    this.flowchart.setStep('read_problem');

    console.log("Mind Quest initialized successfully!");
  }

  get currentMission() {
    return this.missions.find(m => m.id === this.currentMissionId) || this.missions[0];
  }

  get currentLangData() {
    return this.currentMission.languages[this.currentLanguage];
  }

  bindDomEvents() {
    // Sound & Music Toggles
    const sfxBtn = document.getElementById('toggleSfxBtn');
    const musicBtn = document.getElementById('toggleMusicBtn');
    if (sfxBtn) {
      sfxBtn.addEventListener('click', () => {
        const isMuted = window.soundEngine.toggleMute();
        sfxBtn.classList.toggle('muted', isMuted);
        sfxBtn.title = isMuted ? "Sound: MUTED" : "Sound: ON";
      });
    }
    if (musicBtn) {
      musicBtn.addEventListener('click', () => {
        const playing = window.soundEngine.toggleMusic(this.currentMission.isBoss);
        musicBtn.classList.toggle('active', playing);
        musicBtn.textContent = playing ? "🎵 Music: ON" : "🎵 Music: OFF";
      });
    }

    // Language Selector Buttons
    const langBtns = document.querySelectorAll('.lang-btn');
    langBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        langBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentLanguage = btn.dataset.lang;
        this.selectedOptionIndex = null;
        if (window.soundEngine) window.soundEngine.playSelect();
        this.renderGameplayArea();
      });
    });

    // Solution Mode Toggles (Multiple Choice vs Edit Code)
    const modeQuizBtn = document.getElementById('modeQuizBtn');
    const modeCodeBtn = document.getElementById('modeCodeBtn');
    if (modeQuizBtn && modeCodeBtn) {
      modeQuizBtn.addEventListener('click', () => {
        this.solutionMode = 'quiz';
        modeQuizBtn.classList.add('active');
        modeCodeBtn.classList.remove('active');
        if (window.soundEngine) window.soundEngine.playClick();
        this.renderGameplayArea();
      });
      modeCodeBtn.addEventListener('click', () => {
        this.solutionMode = 'code';
        modeCodeBtn.classList.add('active');
        modeQuizBtn.classList.remove('active');
        if (window.soundEngine) window.soundEngine.playClick();
        this.renderGameplayArea();
      });
    }

    // Submit Solution Button
    const submitBtn = document.getElementById('submitSolutionBtn');
    if (submitBtn) {
      submitBtn.addEventListener('click', () => this.handleSolutionSubmit());
    }

    // Continue Button on Feedback Card
    const continueBtn = document.getElementById('feedbackContinueBtn');
    if (continueBtn) {
      continueBtn.addEventListener('click', () => this.advanceToNextMission());
    }

    // CRT Scanlines Toggle
    const crtBtn = document.getElementById('toggleCrtBtn');
    if (crtBtn) {
      crtBtn.addEventListener('click', () => {
        document.body.classList.toggle('crt-active');
        crtBtn.classList.toggle('active');
      });
    }

    // Reset Progress Button
    const resetBtn = document.getElementById('resetProgressBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm("Reset all game progress and rewards back to World 6 start?")) {
          localStorage.removeItem('mind_quest_state');
          location.reload();
        }
      });
    }

    // Sandbox / Custom Bug Creator
    const sandboxBtn = document.getElementById('openSandboxBtn');
    if (sandboxBtn) {
      sandboxBtn.addEventListener('click', () => this.openSandboxModal());
    }
  }

  selectMission(id) {
    if (this.submissionPending) return;
    const mission = this.missions.find(m => m.id === id);
    if (!mission) return;

    if (!mission.unlocked) {
      if (window.soundEngine) window.soundEngine.playError();
      alert(`🔒 Mission ${id} is locked! Complete preceding missions to unlock.`);
      return;
    }

    this.currentMissionId = id;
    this.selectedOptionIndex = null;
    this.userEditedCode = '';

    // Hide feedback card if open
    this.hideFeedback();

    // Move player on map
    this.worldMap.moveToMission(id);

    // Update flowchart
    this.flowchart.setStep('read_problem');

    // Boss fight check
    if (mission.isBoss && window.bossBattleEngine) {
      window.bossBattleEngine.startBossEncounter();
    }

    this.renderAll();
  }

  renderAll() {
    this.renderStatsHeader();
    this.renderMissionList();
    this.renderGameplayArea();
  }

  renderStatsHeader() {
    const lvlText = document.getElementById('playerLevelText');
    const xpBar = document.getElementById('playerXpBar');
    const xpText = document.getElementById('playerXpText');
    const starCount = document.getElementById('playerStarCount');
    const streakCount = document.getElementById('playerStreakCount');

    if (lvlText) lvlText.textContent = `Lv. ${this.playerLevel} - ${this.levelTitle} 🏆`;
    if (xpBar) {
      const pct = Math.min(100, Math.round((this.playerXp / this.xpForNextLevel) * 100));
      xpBar.style.width = `${pct}%`;
    }
    if (xpText) xpText.textContent = `${this.playerXp} / ${this.xpForNextLevel} XP`;
    if (starCount) starCount.textContent = `${this.stars} ⭐`;
    if (streakCount) streakCount.textContent = `${this.streakDays} 🔥`;
  }

  renderMissionList() {
    const container = document.getElementById('missionListContainer');
    if (!container) return;

    let html = '';
    this.missions.forEach(m => {
      const isSelected = m.id === this.currentMissionId;
      const isLocked = !m.unlocked;
      const isDone = m.completed;

      let icon = isDone ? '⭐' : (isLocked ? '🔒' : '</>');
      if (m.isBoss) icon = isDone ? '👑' : (isLocked ? '🔒' : '☠️');

      const itemClass = [
        'mission-item',
        isSelected ? 'selected' : '',
        isLocked ? 'locked' : '',
        isDone ? 'completed' : ''
      ].filter(Boolean).join(' ');

      html += `
        <div class="${itemClass}" data-mission-id="${m.id}">
          <div class="m-icon-box">${icon}</div>
          <div class="m-info">
            <div class="m-title">${m.shortTitle}</div>
            <div class="m-meta">
              <span class="m-tag tag-${m.category.toLowerCase()}">${m.category}</span>
              <span class="m-xp">+${m.xpReward} XP</span>
            </div>
          </div>
          ${isDone ? '<span class="done-check">✓</span>' : ''}
        </div>
      `;
    });

    container.innerHTML = html;

    // Attach click events
    container.querySelectorAll('.mission-item').forEach(el => {
      el.addEventListener('click', () => {
        const id = parseInt(el.dataset.missionId, 10);
        this.selectMission(id);
      });
    });
  }

  renderGameplayArea() {
    const mission = this.currentMission;
    const data = this.currentLangData;

    // Robot Assistant Message
    const robotMsgEl = document.getElementById('robotSpeechText');
    if (robotMsgEl) {
      robotMsgEl.textContent = mission.robotMsg;
    }

    // Code Editor lines
    const codeContainer = document.getElementById('codeEditorLines');
    if (codeContainer) {
      const lines = data.code.split('\n');
      let linesHtml = '';
      lines.forEach((line, idx) => {
        const lineNum = idx + 1;
        const isBuggy = lineNum === data.buggyLine;
        linesHtml += `
          <div class="editor-line ${isBuggy ? 'buggy-highlight' : ''}" data-line="${lineNum}">
            <span class="line-number">${lineNum}</span>
            <span class="line-content">${this.highlightSyntax(line, this.currentLanguage)}</span>
            ${isBuggy ? '<span class="bug-tag" title="Buggy line!">⚠️</span>' : ''}
          </div>
        `;
      });
      codeContainer.innerHTML = linesHtml;
    }

    // Multiple Choice Options or Code Fix Mode
    const choicesContainer = document.getElementById('optionsContainer');
    const codeEditContainer = document.getElementById('codeEditModeContainer');

    if (this.solutionMode === 'quiz') {
      if (choicesContainer) choicesContainer.style.display = 'grid';
      if (codeEditContainer) codeEditContainer.style.display = 'none';

      let optionsHtml = '';
      data.options.forEach((opt, idx) => {
        const isChecked = this.selectedOptionIndex === idx;
        optionsHtml += `
          <div class="option-card ${isChecked ? 'selected' : ''}" data-index="${idx}">
            <div class="option-letter">${String.fromCharCode(65 + idx)}</div>
            <div class="option-text">${opt.text.replace(/^[A-D]\.\s*/, '')}</div>
          </div>
        `;
      });
      if (choicesContainer) {
        choicesContainer.innerHTML = optionsHtml;
        choicesContainer.querySelectorAll('.option-card').forEach(card => {
          card.addEventListener('click', () => {
            const idx = parseInt(card.dataset.index, 10);
            this.selectedOptionIndex = idx;
            if (window.soundEngine) window.soundEngine.playClick();
            choicesContainer.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            this.flowchart.setStep('apply_fix');
          });
        });
      }
    } else {
      // Live Code Edit Mode
      if (choicesContainer) choicesContainer.style.display = 'none';
      if (codeEditContainer) {
        codeEditContainer.style.display = 'block';
        codeEditContainer.innerHTML = `
          <div class="code-edit-prompt">
            <span class="badge-edit">DIRECT CODE FIX</span> Type or paste the corrected statement for line ${data.buggyLine}:
          </div>
          <div class="input-editor-wrapper">
            <textarea id="liveCodeFixInput" class="live-code-input" rows="3" placeholder="e.g. ${data.tryThis}">${this.userEditedCode || ''}</textarea>
            <button class="action-btn-small" id="quickInsertFixBtn" style="margin-top: 6px;">⚡ Autofill Clue</button>
          </div>
        `;
        const inputArea = document.getElementById('liveCodeFixInput');
        inputArea.addEventListener('input', (e) => {
          this.userEditedCode = e.target.value;
          this.flowchart.setStep('apply_fix');
        });
        const quickBtn = document.getElementById('quickInsertFixBtn');
        if (quickBtn) {
          quickBtn.addEventListener('click', () => {
            inputArea.value = data.tryThis;
            this.userEditedCode = data.tryThis;
            if (window.soundEngine) window.soundEngine.playClick();
          });
        }
      }
    }

    // Terminal Output Console
    const consoleEl = document.getElementById('terminalOutputText');
    if (consoleEl) {
      consoleEl.textContent = data.errorConsole;
    }
  }

  highlightSyntax(line, lang) {
    let escaped = this.escapeHtml(line);

    // Keywords
    const keywords = ['public', 'class', 'static', 'void', 'main', 'int', 'String', 'const', 'let', 'def', 'return', 'if', 'else', 'for', 'while', 'boolean', 'true', 'false', 'null'];
    const kwRegex = new RegExp(`\\b(${keywords.join('|')})\\b`, 'g');
    escaped = escaped.replace(kwRegex, '<span class="syn-kw">$1</span>');

    // Numbers
    escaped = escaped.replace(/\b(\d+)\b/g, '<span class="syn-num">$1</span>');

    // Strings
    escaped = escaped.replace(/(".*?"|'.*?')/g, '<span class="syn-str">$1</span>');

    // Comments
    escaped = escaped.replace(/(\/\/.*|#.*)/g, '<span class="syn-comment">$1</span>');

    return escaped;
  }

  escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  handleSolutionSubmit() {
    if (this.submissionPending) return;

    const data = this.currentLangData;
    let isCorrect = false;

    if (this.solutionMode === 'quiz') {
      if (this.selectedOptionIndex === null) {
        alert("Please select an answer option (A, B, C, or D) first!");
        return;
      }
      isCorrect = data.options[this.selectedOptionIndex]?.correct || false;
    } else {
      // Code fix mode check
      const input = (this.userEditedCode || '').trim();
      const target = data.fixCode.trim();
      const altTry = data.tryThis.trim();
      // Allow minor spacing differences
      const normalize = s => s.replace(/\s+/g, ' ').replace(/;$/, '');
      isCorrect = (normalize(input) === normalize(target)) || (normalize(input) === normalize(altTry));
    }

    // Evaluate
    this.submissionPending = true;
    const submitBtn = document.getElementById('submitSolutionBtn');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Checking...';
    }
    this.flowchart.setStep('run_test');
    setTimeout(() => {
      this.submissionPending = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit ▶';
      }
      if (isCorrect) {
        this.onSolutionSuccess(data);
      } else {
        this.onSolutionFailure(data);
      }
    }, 250);
  }

  onSolutionSuccess(data) {
    if (window.soundEngine) {
      window.soundEngine.playCorrect();
    }

    this.flowchart.setStep('reward');

    const firstCompletion = !this.currentMission.completed;
    if (firstCompletion) {
      this.currentMission.completed = true;

      // Reward XP & Stars once, even if a completed mission is replayed.
      this.playerXp += this.currentMission.xpReward;
      this.stars += 1;
      this.triggerFloatingXp(`+${this.currentMission.xpReward} XP ⭐`);

      if (this.playerXp >= this.xpForNextLevel) {
        this.levelUp();
      }

      const nextMission = this.missions.find(m => m.id === this.currentMissionId + 1);
      if (nextMission) {
        nextMission.unlocked = true;
      }

      if (this.currentMission.isBoss && window.bossBattleEngine) {
        window.bossBattleEngine.damageBoss(1000);
      }

      this.saveState();
    }

    this.worldMap.celebrate();
    if (firstCompletion) this.triggerConfetti();

    // Render feedback card
    this.showFeedback(true, data);

    this.renderStatsHeader();
    this.renderMissionList();
  }

  onSolutionFailure(data) {
    if (window.soundEngine) {
      window.soundEngine.playError();
    }

    this.flowchart.setStep('feedback');
    this.showFeedback(false, data);
  }

  showFeedback(isSuccess, data) {
    const card = document.getElementById('feedbackCard');
    if (!card) return;

    card.classList.remove('state-correct', 'state-error');
    card.classList.add(isSuccess ? 'state-correct' : 'state-error');

    const statusBadge = document.getElementById('fbStatusBadge');
    const explanationEl = document.getElementById('fbExplanationText');
    const tryCodeEl = document.getElementById('fbTryCode');
    const tipEl = document.getElementById('fbTipText');
    const cheerMsg = document.getElementById('fbCheerMsg');

    if (isSuccess) {
      statusBadge.innerHTML = `✓ Correct!`;
      explanationEl.textContent = data.explanation;
      tryCodeEl.textContent = data.tryThis;
      tipEl.textContent = data.tip;
      cheerMsg.textContent = "Great Debugging!";
    } else {
      statusBadge.innerHTML = `✗ Try Again!`;
      explanationEl.textContent = "That wasn't the root cause. Inspect the operators and variable values with Dry Run or Trace Code!";
      tryCodeEl.textContent = data.tryThis;
      tipEl.textContent = "Hint: " + data.tip;
      cheerMsg.textContent = "Keep Trying!";
    }

    card.style.display = 'block';
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  hideFeedback() {
    const card = document.getElementById('feedbackCard');
    if (card) card.style.display = 'none';
  }

  advanceToNextMission() {
    this.hideFeedback();

    const nextId = this.currentMissionId + 1;
    const nextMission = this.missions.find(m => m.id === nextId);

    if (nextMission && nextMission.unlocked) {
      this.selectMission(nextId);
    } else if (this.currentMissionId === 6 && this.currentMission.completed) {
      alert("🏆 VICTORY! You have conquered all of World 6: Debugging Zone! Mind Quest World 7 unlocked!");
    } else {
      // Re-render
      this.renderAll();
    }
  }

  levelUp() {
    this.playerLevel += 1;
    this.playerXp -= this.xpForNextLevel;
    this.xpForNextLevel = Math.round(this.xpForNextLevel * 1.5);

    const titles = [
      "Syntax Rookie",
      "Logic Apprentice",
      "Bug Hunter",
      "Code Detective",
      "Memory Architect",
      "Quantum Debugger",
      "Grandmaster Architect"
    ];
    this.levelTitle = titles[Math.min(this.playerLevel - 1, titles.length - 1)];

    if (window.soundEngine) {
      window.soundEngine.playLevelUp();
    }

    alert(`🎉 LEVEL UP! You reached Level ${this.playerLevel} - ${this.levelTitle}!`);
  }

  triggerFloatingXp(text) {
    const floater = document.createElement('div');
    floater.className = 'floating-xp-particle';
    floater.textContent = text;
    document.body.appendChild(floater);

    setTimeout(() => {
      floater.remove();
    }, 1500);
  }

  triggerConfetti() {
    for (let i = 0; i < 40; i++) {
      const conf = document.createElement('div');
      conf.className = 'confetti-bit';
      conf.style.left = `${Math.random() * 100}vw`;
      conf.style.backgroundColor = ['#00f0ff', '#ff0077', '#ffcc00', '#00ff88', '#a855f7'][Math.floor(Math.random() * 5)];
      conf.style.animationDuration = `${1.2 + Math.random() * 1.5}s`;
      document.body.appendChild(conf);

      setTimeout(() => conf.remove(), 2500);
    }
  }

  // LocalStorage Persistence
  saveState() {
    const payload = {
      currentMissionId: this.currentMissionId,
      playerLevel: this.playerLevel,
      playerXp: this.playerXp,
      xpForNextLevel: this.xpForNextLevel,
      levelTitle: this.levelTitle,
      stars: this.stars,
      streakDays: this.streakDays,
      unlockedMissions: this.missions.map(m => ({ id: m.id, unlocked: m.unlocked, completed: m.completed }))
    };
    try {
      localStorage.setItem('mind_quest_state', JSON.stringify(payload));
    } catch (e) {}
  }

  loadState() {
    try {
      const saved = localStorage.getItem('mind_quest_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        this.currentMissionId = parsed.currentMissionId || 2;
        this.playerLevel = parsed.playerLevel || 3;
        this.playerXp = parsed.playerXp || 350;
        this.xpForNextLevel = parsed.xpForNextLevel || 500;
        this.levelTitle = parsed.levelTitle || "Bug Hunter";
        this.stars = parsed.stars || 3;
        this.streakDays = parsed.streakDays || 5;

        if (parsed.unlockedMissions) {
          parsed.unlockedMissions.forEach(savedM => {
            const m = this.missions.find(item => item.id === savedM.id);
            if (m) {
              m.unlocked = savedM.unlocked;
              m.completed = savedM.completed;
            }
          });
        }
      }
    } catch (e) {}
  }

  openSandboxModal() {
    const modal = document.getElementById('sandboxModal');
    if (modal) {
      modal.classList.add('visible');
      const closeBtn = document.getElementById('closeSandboxModal');
      closeBtn.onclick = () => modal.classList.remove('visible');
    }
  }
}

// Instantiate on DOM load
window.addEventListener('DOMContentLoaded', () => {
  window.app = new MindQuestApp();
  window.app.init();
});
