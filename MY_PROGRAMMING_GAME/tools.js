// Learning Techniques Tools Engine
// Implements Dry Run, Trace Code, Find Bug Scanner, Test Cases, and Optimize!

class ToolsController {
  constructor() {
    this.modal = document.getElementById('toolModal');
    this.modalTitle = document.getElementById('toolModalTitle');
    this.modalBody = document.getElementById('toolModalBody');
    this.activeTool = null;
    this.traceIndex = 0;
    this.traceTimer = null;

    this.init();
  }

  init() {
    // Bottom dock buttons
    const dockBtns = document.querySelectorAll('.dock-btn');
    dockBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const tool = btn.dataset.tool;
        this.openTool(tool);
      });
    });

    // Close button
    const closeBtn = document.getElementById('closeToolModal');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    // Backdrop click
    if (this.modal) {
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal) this.close();
      });
    }
  }

  getCurrentMissionData() {
    if (!window.app) return null;
    const mission = window.app.currentMission;
    const lang = window.app.currentLanguage;
    return mission ? mission.languages[lang] : null;
  }

  openTool(toolName) {
    this.activeTool = toolName;
    if (window.soundEngine) {
      window.soundEngine.playSelect();
    }

    const data = this.getCurrentMissionData();
    if (!data) return;

    this.modal.classList.add('visible');

    switch (toolName) {
      case 'dry_run':
        this.renderDryRun(data);
        break;
      case 'trace':
        this.renderTrace(data);
        break;
      case 'find_bug':
        this.renderFindBug(data);
        break;
      case 'test_case':
        this.renderTestCase(data);
        break;
      case 'optimize':
        this.renderOptimize(data);
        break;
    }

    if (window.app && window.app.flowchart) {
      window.app.flowchart.setStep('choose_method');
    }
  }

  close() {
    this.modal.classList.remove('visible');
    if (this.traceTimer) {
      clearInterval(this.traceTimer);
      this.traceTimer = null;
    }
  }

  // 1. DRY RUN
  renderDryRun(data) {
    this.modalTitle.innerHTML = `<span class="tool-icon">🔍</span> Dry Run: Step-by-Step State Tracking`;

    let rowsHtml = '';
    data.dryRun.forEach(r => {
      const isBad = r.status.includes('WRONG') || r.status.includes('FAIL') || r.status.includes('CRASH') || r.status.includes('ERROR');
      rowsHtml += `
        <tr class="${isBad ? 'row-alert' : ''}">
          <td><span class="step-badge">Step ${r.step}</span></td>
          <td>Line ${r.line}</td>
          <td><code>${r.vars}</code></td>
          <td><span class="status-pill ${isBad ? 'pill-fail' : 'pill-ok'}">${r.status}</span></td>
        </tr>
      `;
    });

    this.modalBody.innerHTML = `
      <div class="tool-view-content">
        <p class="tool-desc">
          <strong>Dry Run Technique:</strong> Manually trace variable state step-by-step through execution without running the CPU to pinpoint exactly where variables diverge from intended logic.
        </p>
        <div class="table-container">
          <table class="dry-run-table">
            <thead>
              <tr>
                <th>Step</th>
                <th>Code Line</th>
                <th>Variable State (Memory)</th>
                <th>Evaluation</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
        <div class="tool-tip-banner">
          💡 <strong>Observation:</strong> Notice how the value state diverges from expected mathematical outcome on the highlighted row!
        </div>
      </div>
    `;
  }

  // 2. TRACE CODE
  renderTrace(data) {
    this.modalTitle.innerHTML = `<span class="tool-icon">🔀</span> Trace Code: Line-by-Line Execution Flow`;

    const lines = data.code.split('\n');
    let codeHtml = lines.map((l, idx) => {
      const lineNum = idx + 1;
      const isSuspicious = data.scannerSuspicious.includes(lineNum);
      return `
        <div class="trace-code-line" id="traceLine-${lineNum}">
          <span class="ln">${lineNum}</span>
          <span class="code-txt">${this.escapeHtml(l)}</span>
          <span class="trace-pointer">👉</span>
        </div>
      `;
    }).join('');

    this.modalBody.innerHTML = `
      <div class="tool-view-content">
        <p class="tool-desc">
          <strong>Trace Execution:</strong> Step through program instruction pointer as the virtual machine reads and executes each statement.
        </p>
        <div class="trace-grid">
          <div class="trace-code-viewer">
            ${codeHtml}
          </div>
          <div class="trace-sidebar">
            <h4>CPU Instruction Log</h4>
            <div id="traceLogBox" class="trace-log-box">
              <p class="text-muted">Click "Step Next" or "Auto Play" to begin stepping.</p>
            </div>
            <div class="trace-controls">
              <button class="action-btn-small" id="traceStepBtn">▶ Step Next</button>
              <button class="action-btn-small" id="traceAutoBtn">⚡ Auto Play</button>
              <button class="action-btn-small btn-secondary" id="traceResetBtn">↺ Reset</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.traceIndex = 0;
    const stepBtn = document.getElementById('traceStepBtn');
    const autoBtn = document.getElementById('traceAutoBtn');
    const resetBtn = document.getElementById('traceResetBtn');

    stepBtn.addEventListener('click', () => this.stepTrace(data));
    resetBtn.addEventListener('click', () => this.resetTrace(data));
    autoBtn.addEventListener('click', () => {
      if (this.traceTimer) {
        clearInterval(this.traceTimer);
        this.traceTimer = null;
        autoBtn.textContent = '⚡ Auto Play';
      } else {
        autoBtn.textContent = '⏸ Pause';
        this.traceTimer = setInterval(() => {
          if (this.traceIndex >= data.trace.length) {
            clearInterval(this.traceTimer);
            this.traceTimer = null;
            autoBtn.textContent = '⚡ Auto Play';
          } else {
            this.stepTrace(data);
          }
        }, 900);
      }
    });
  }

  stepTrace(data) {
    if (this.traceIndex >= data.trace.length) {
      this.traceIndex = 0;
    }
    const stepInfo = data.trace[this.traceIndex];
    if (!stepInfo) return;

    if (window.soundEngine) {
      window.soundEngine.playClick();
    }

    // Remove active pointers
    document.querySelectorAll('.trace-code-line').forEach(el => el.classList.remove('active-line'));

    const lineEl = document.getElementById(`traceLine-${stepInfo.line}`);
    if (lineEl) {
      lineEl.classList.add('active-line');
      lineEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    const logBox = document.getElementById('traceLogBox');
    if (logBox) {
      logBox.innerHTML += `
        <div class="log-entry">
          <span class="log-line">Line ${stepInfo.line}:</span> ${stepInfo.note}
        </div>
      `;
      logBox.scrollTop = logBox.scrollHeight;
    }

    this.traceIndex++;
  }

  resetTrace(data) {
    this.traceIndex = 0;
    if (this.traceTimer) {
      clearInterval(this.traceTimer);
      this.traceTimer = null;
    }
    document.querySelectorAll('.trace-code-line').forEach(el => el.classList.remove('active-line'));
    const logBox = document.getElementById('traceLogBox');
    if (logBox) logBox.innerHTML = '<p class="text-muted">Trace reset. Ready to step.</p>';
  }

  // 3. FIND BUG SCANNER
  renderFindBug(data) {
    this.modalTitle.innerHTML = `<span class="tool-icon">🐛</span> Find Bug: AI Cyber Diagnostic Scanner`;

    this.modalBody.innerHTML = `
      <div class="tool-view-content">
        <p class="tool-desc">
          <strong>Static Bug Diagnostic:</strong> Syntactic and semantic AST pattern analysis scanning for anomalies, operators, bounds, and unhandled branches.
        </p>

        <div class="scanner-arena">
          <div class="scanner-beam" id="scannerBeam"></div>
          <div class="scanner-radar">
            <div class="radar-sweep"></div>
            <div class="radar-blip" style="top: 45%; left: 55%;"></div>
          </div>
          <div class="scanner-terminal" id="scannerTerminal">
            <div class="scanner-text">> Initiating Neural Bug Analysis...</div>
            <div class="scanner-text">> Reading Abstract Syntax Tree (AST)...</div>
          </div>
        </div>

        <button class="action-btn" id="runBugScanBtn" style="margin-top: 15px;">🔍 Run Neural Diagnostic Scan</button>
      </div>
    `;

    const scanBtn = document.getElementById('runBugScanBtn');
    scanBtn.addEventListener('click', () => {
      if (window.soundEngine) {
        window.soundEngine.playScan();
      }
      scanBtn.disabled = true;
      scanBtn.textContent = 'Scanning code...';

      const terminal = document.getElementById('scannerTerminal');
      terminal.innerHTML += `<div>> Scanning tokens across ${data.code.split('\n').length} lines...</div>`;

      setTimeout(() => {
        terminal.innerHTML += `<div style="color: #fbbf24;">> Anomaly detected at Line ${data.buggyLine}!</div>`;
      }, 500);

      setTimeout(() => {
        terminal.innerHTML += `
          <div class="bug-detected-box">
            <h4>⚠️ Bug Pattern Identified!</h4>
            <p><strong>Suspicious Line:</strong> Line ${data.buggyLine}</p>
            <p><strong>Diagnosis:</strong> ${data.explanation}</p>
            <p><strong>Remedy Suggestion:</strong> <code>${data.tryThis}</code></p>
          </div>
        `;
        scanBtn.disabled = false;
        scanBtn.textContent = 'Scan Complete! ✓';
        if (window.soundEngine) {
          window.soundEngine.playReward();
        }
      }, 1100);
    });
  }

  // 4. TEST CASE RUNNER
  renderTestCase(data) {
    this.modalTitle.innerHTML = `<span class="tool-icon">🧪</span> Test Case Runner`;

    let casesHtml = '';
    data.testCases.forEach((tc, idx) => {
      casesHtml += `
        <div class="test-card">
          <div class="test-header">
            <span class="tc-name">Test #${idx + 1}</span>
            <span class="status-pill pill-fail" id="tcStatus-${idx}">FAIL ✗</span>
          </div>
          <div class="test-body">
            <div><strong>Input:</strong> <code>${tc.input}</code></div>
            <div><strong>Expected:</strong> <code class="expected-code">${tc.expected}</code></div>
            <div><strong>Actual Buggy:</strong> <code class="actual-code" id="tcActual-${idx}">${tc.buggy}</code></div>
          </div>
        </div>
      `;
    });

    this.modalBody.innerHTML = `
      <div class="tool-view-content">
        <p class="tool-desc">
          <strong>Automated Verification Suite:</strong> Runs inputs against expected assertions. Tests will pass once you submit the correct fix!
        </p>
        <div class="test-suite-list">
          ${casesHtml}
        </div>
        <button class="action-btn" id="runAllTestsBtn" style="margin-top: 15px;">▶ Run All Test Assertions</button>
      </div>
    `;

    const runBtn = document.getElementById('runAllTestsBtn');
    runBtn.addEventListener('click', () => {
      if (window.soundEngine) {
        window.soundEngine.playClick();
      }
      runBtn.textContent = 'Testing inputs...';
      setTimeout(() => {
        if (window.app && window.app.currentMission.completed) {
          data.testCases.forEach((tc, idx) => {
            const statusEl = document.getElementById(`tcStatus-${idx}`);
            const actualEl = document.getElementById(`tcActual-${idx}`);
            if (statusEl) {
              statusEl.className = 'status-pill pill-ok';
              statusEl.textContent = 'PASS ✓';
            }
            if (actualEl) actualEl.textContent = tc.expected;
          });
          runBtn.textContent = 'All Tests Passed! (100%)';
          if (window.soundEngine) window.soundEngine.playCorrect();
        } else {
          runBtn.textContent = 'Tests Failed (0/1 Passed) - Apply fix to pass!';
          if (window.soundEngine) window.soundEngine.playError();
        }
      }, 400);
    });
  }

  // 5. OPTIMIZE
  renderOptimize(data) {
    this.modalTitle.innerHTML = `<span class="tool-icon">⚙️</span> Code Optimization & Best Practices`;

    this.modalBody.innerHTML = `
      <div class="tool-view-content">
        <p class="tool-desc">
          <strong>Engineering Quality Checklist:</strong> Analysis of algorithmic complexity, clean code practices, and security patterns.
        </p>
        <div class="optimize-metrics-grid">
          <div class="metric-card">
            <span class="m-title">Time Complexity</span>
            <span class="m-val text-green">O(1)</span>
            <span class="m-sub">Constant Time execution</span>
          </div>
          <div class="metric-card">
            <span class="m-title">Space Complexity</span>
            <span class="m-val text-green">O(1)</span>
            <span class="m-sub">Negligible stack allocation</span>
          </div>
          <div class="metric-card">
            <span class="m-title">Readability Score</span>
            <span class="m-val text-cyan">A+</span>
            <span class="m-sub">Clear variable nomenclature</span>
          </div>
        </div>

        <div class="tips-accordion" style="margin-top: 15px;">
          <div class="tip-item">
            <h4>💡 Principle of Least Astonishment</h4>
            <p>Code should behave in the manner that least surprises the reader. Naming variables meaningfully (e.g. <code>totalPrice</code> vs <code>t</code>) prevents operator confusion.</p>
          </div>
          <div class="tip-item">
            <h4>🛡️ Defensive Boundary Checking</h4>
            <p>Always validate that inputs are non-null and within expected numeric ranges before evaluating expressions.</p>
          </div>
        </div>
      </div>
    `;
  }

  escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
}

window.ToolsController = ToolsController;
