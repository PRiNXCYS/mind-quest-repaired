using Godot;
using MindQuest.Core;

namespace MindQuest.Debugging
{
    /// <summary>
    /// Controls the Real Interactive In-Engine Code Editor.
    /// Provides syntax gutters, line numbering, compiler terminal output, and test execution.
    /// </summary>
    public partial class CodeEditorController : Control
    {
        [Export] public CodeEdit? EditorInput;
        [Export] public Label? MissionTitleLabel;
        [Export] public Label? MissionDescriptionLabel;
        [Export] public Label? LanguageBadgeLabel;
        [Export] public RichTextLabel? TerminalOutput;
        [Export] public Button? SubmitButton;
        [Export] public Button? HintButton;
        [Export] public Button? BackToMapButton;

        public override void _Ready()
        {
            if (SubmitButton != null) SubmitButton.Pressed += OnSubmitCodePressed;
            if (HintButton != null) HintButton.Pressed += OnHintPressed;
            if (BackToMapButton != null) BackToMapButton.Pressed += () => GameManager.Instance.ChangeState(GameState.WorldMap);

            if (GameManager.Instance != null)
            {
                GameManager.Instance.OnDebuggingCompleted += HandleDebuggingResult;
                LoadActiveMission();
            }
        }

        public void LoadActiveMission()
        {
            var mission = GameManager.Instance.ActiveMission;
            if (mission == null) return;

            if (MissionTitleLabel != null) MissionTitleLabel.Text = $"Mission {mission.MissionId}: {mission.Title}";
            if (MissionDescriptionLabel != null) MissionDescriptionLabel.Text = mission.Description;
            if (LanguageBadgeLabel != null) LanguageBadgeLabel.Text = $"[{mission.Language.ToString().ToUpper()}]";

            if (EditorInput != null)
            {
                EditorInput.Text = mission.BuggyCode;
                EditorInput.GuttersDrawLineNumbers = true;
                EditorInput.CodeCompletionEnabled = true;
                EditorInput.IndentSize = 4;
            }

            if (TerminalOutput != null)
            {
                TerminalOutput.Text = $"[color=#00ffff]⚡ [MIND QUEST COMPILER v4.3] Initialized.[/color]\n" +
                                     $"[color=#ffaa00]⚠ Detected {mission.BugCount} syntax / logic corruption(s) in codebase.[/color]\n" +
                                     $"[color=#888888]> Inspect the code editor above and submit your corrected logic.[/color]";
            }
        }

        private void OnSubmitCodePressed()
        {
            if (EditorInput == null) return;
            string code = EditorInput.Text;

            if (TerminalOutput != null)
            {
                TerminalOutput.Text += $"\n[color=#ffffff]> Validating solution with Execution Tracer...[/color]";
            }

            GameManager.Instance.SubmitCodeFix(code);
        }

        private void OnHintPressed()
        {
            string hint = GameManager.Instance.RequestProgressiveHint();
            if (TerminalOutput != null)
            {
                TerminalOutput.Text += $"\n[color=#00d2ff]💡 HINT TOKEN USED:[/color] [color=#e0e0e0]{hint}[/color]";
            }
        }

        private void HandleDebuggingResult(DebugResult result)
        {
            if (TerminalOutput == null) return;

            if (result.IsCorrect)
            {
                TerminalOutput.Text += $"\n[color=#00ff66]✔ {result.Title}[/color]\n" +
                                       $"[color=#aaffaa]{result.DiagnosticMessage}[/color]";
                if (result.RewardsGranted)
                {
                    TerminalOutput.Text += $"\n[color=#ffd700]Rewards: +{GameManager.Instance.ActiveMission?.XpReward} XP, +{GameManager.Instance.ActiveMission?.GoldReward} Gold![/color]";
                }
            }
            else
            {
                TerminalOutput.Text += $"\n[color=#ff3366]❌ {result.Title}[/color]\n" +
                                       $"[color=#ff8899]{result.DiagnosticMessage}[/color]";

                if (!string.IsNullOrEmpty(result.SuggestedHint))
                {
                    TerminalOutput.Text += $"\n[color=#ffaa00]Tip: {result.SuggestedHint}[/color]";
                }
            }
        }
    }
}
