// Interactive Flowchart Component for Mind Quest: Debugging Zone
// Tracks game state, illuminates active debugging phases, and enables quick tool navigation!

class FlowchartController {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.currentStep = 'select_mission'; // 'start', 'enter_zone', 'select_mission', 'read_problem', 'choose_method', 'apply_fix', 'run_test', 'decision', 'feedback', 'reward', 'unlock'
    this.init();
  }

  init() {
    this.render();
  }

  setStep(step) {
    this.currentStep = step;
    this.updateActiveClasses();
  }

  render() {
    this.container.innerHTML = `
      <div class="flowchart-inner">
        <!-- Start Node -->
        <div class="fc-node fc-pill fc-start ${this.currentStep === 'start' ? 'active pulse' : ''}" data-step="start">
          <span class="fc-text">Start</span>
        </div>
        <div class="fc-arrow-down"></div>

        <!-- Enter Debugging Zone -->
        <div class="fc-node fc-box ${this.currentStep === 'enter_zone' ? 'active' : ''}" data-step="enter_zone">
          <span class="fc-text">Enter Debugging Zone<br><small>(World 6)</small></span>
        </div>
        <div class="fc-arrow-down"></div>

        <!-- Select a Mission -->
        <div class="fc-node fc-box fc-purple ${this.currentStep === 'select_mission' ? 'active' : ''}" data-step="select_mission">
          <span class="fc-text">Select a Mission<br><small>(Syntax, Logic, Runtime, etc.)</small></span>
        </div>
        <div class="fc-arrow-down"></div>

        <!-- Read the Problem -->
        <div class="fc-node fc-box ${this.currentStep === 'read_problem' ? 'active' : ''}" data-step="read_problem">
          <span class="fc-text">Read the Problem<br><small>(Code + Instructions)</small></span>
        </div>
        <div class="fc-arrow-down"></div>

        <!-- Choose a Solution Method -->
        <div class="fc-method-group ${this.currentStep === 'choose_method' ? 'active' : ''}">
          <div class="fc-group-title">Choose a Solution Method</div>
          <div class="fc-sub-tools">
            <button class="fc-sub-btn" data-tool="dry_run" title="Dry Run Table">
              <span class="tool-ico">🔍</span>
              <span class="tool-lbl">Dry<br>Run</span>
            </button>
            <button class="fc-sub-btn" data-tool="trace" title="Trace Execution">
              <span class="tool-ico">🔀</span>
              <span class="tool-lbl">Trace<br>Code</span>
            </button>
            <button class="fc-sub-btn" data-tool="find_bug" title="Find Bug Scanner">
              <span class="tool-ico">🐛</span>
              <span class="tool-lbl">Find<br>Bug</span>
            </button>
            <button class="fc-sub-btn" data-tool="test_case" title="Test Cases">
              <span class="tool-ico">🧪</span>
              <span class="tool-lbl">Test<br>Case</span>
            </button>
          </div>
        </div>
        <div class="fc-arrow-down"></div>

        <!-- Apply the Fix -->
        <div class="fc-node fc-box ${this.currentStep === 'apply_fix' ? 'active' : ''}" data-step="apply_fix">
          <span class="fc-text">Apply the Fix<br><small>(Edit Code / Choose Answer)</small></span>
        </div>
        <div class="fc-arrow-down"></div>

        <!-- Run & Test the Solution -->
        <div class="fc-node fc-box ${this.currentStep === 'run_test' ? 'active' : ''}" data-step="run_test">
          <span class="fc-text">Run & Test the Solution</span>
        </div>
        <div class="fc-arrow-down"></div>

        <!-- Decision Diamond: Is it Correct? -->
        <div class="fc-decision-container">
          <!-- Left branch: No -> Feedback -->
          <div class="fc-branch-no">
            <div class="branch-lbl">No</div>
            <div class="fc-node fc-box fc-purple fc-feedback-node ${this.currentStep === 'feedback' ? 'active pulse' : ''}" data-step="feedback">
              <span class="fc-text">Get Feedback<br><small>(Explanation + Tips)</small></span>
            </div>
            <div class="fc-loopback-arrow"></div>
          </div>

          <!-- Diamond -->
          <div class="fc-node fc-diamond ${this.currentStep === 'decision' ? 'active' : ''}">
            <div class="diamond-content">
              <span class="fc-text">Is it<br>Correct?</span>
            </div>
          </div>

          <!-- Right branch / downward: Yes -> Rewards -->
        </div>

        <div class="fc-yes-label">Yes ▼</div>

        <!-- Earn Rewards -->
        <div class="fc-node fc-box ${this.currentStep === 'reward' ? 'active pulse' : ''}" data-step="reward">
          <span class="fc-text">Earn Rewards<br><small>(Points + XP)</small></span>
        </div>
        <div class="fc-arrow-down"></div>

        <!-- Unlock Next Mission -->
        <div class="fc-node fc-box ${this.currentStep === 'unlock' ? 'active' : ''}" data-step="unlock">
          <span class="fc-text">Unlock Next Mission<br><small>(or Next World)</small></span>
        </div>
        <div class="fc-arrow-down"></div>

        <!-- Continue Button Node -->
        <div class="fc-node fc-pill fc-continue ${this.currentStep === 'unlock' ? 'active pulse' : ''}" id="fcContinueBtn">
          <span class="fc-text">Continue...</span>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    // Flowchart tool buttons
    const toolBtns = this.container.querySelectorAll('.fc-sub-btn');
    toolBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const toolName = btn.dataset.tool;
        if (window.app && window.app.toolsController) {
          window.app.toolsController.openTool(toolName);
        }
      });
    });

    // Flowchart boxes click to inspect or navigate
    const boxes = this.container.querySelectorAll('.fc-node');
    boxes.forEach(box => {
      box.addEventListener('click', () => {
        const step = box.dataset.step;
        if (step === 'select_mission' && window.app) {
          // Focus mission list
          document.querySelector('.mission-selection-card')?.scrollIntoView({ behavior: 'smooth' });
        } else if (step === 'apply_fix' || step === 'run_test') {
          document.querySelector('.gameplay-card')?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    const contBtn = this.container.querySelector('#fcContinueBtn');
    if (contBtn) {
      contBtn.addEventListener('click', () => {
        if (window.app) {
          window.app.advanceToNextMission();
        }
      });
    }
  }

  updateActiveClasses() {
    const nodes = this.container.querySelectorAll('.fc-node, .fc-method-group');
    nodes.forEach(node => {
      node.classList.remove('active', 'pulse');
    });

    const targetNode = this.container.querySelector(`[data-step="${this.currentStep}"]`);
    if (targetNode) {
      targetNode.classList.add('active');
    }
  }
}

window.FlowchartController = FlowchartController;
