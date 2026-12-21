using Godot;
using MindQuest.Core;
using MindQuest.Debugging;
using MindQuest.Missions;

namespace MindQuest.UI
{
    /// <summary>
    /// Master UI Manager for Godot. Toggles screens, binds input forms, and coordinates views.
    /// </summary>
    public partial class UIManager : Control
    {
        [Export] public Control? LoginScreen;
        [Export] public Control? CharacterCreationScreen;
        [Export] public Control? WorldMapScreen;
        [Export] public Control? DebuggingArenaScreen;
        [Export] public Control? BossBattleScreen;
        [Export] public Control? SkillTreeScreen;
        [Export] public Control? InventoryScreen;
        [Export] public Control? ProfileScreen;

        // HUD Elements
        [Export] public Label? LevelLabel;
        [Export] public Label? XpLabel;
        [Export] public Label? GoldLabel;
        [Export] public Label? TitleLabel;
        [Export] public ProgressBar? XpProgressBar;

        private LineEdit? _emailEdit;
        private LineEdit? _passwordEdit;
        private Label? _authStatus;
        private Label? _mapStatus;
        private Button? _nextMissionButton;

        public override void _Ready()
        {
            if (GameManager.Instance != null)
            {
                GameManager.Instance.OnGameStateChanged += UpdateViewForState;
                GameManager.Instance.OnLevelUp += HandleLevelUpNotification;
                GameManager.Instance.OnDebuggingCompleted += _ => UpdateHUD();
                BindLoginControls();
                BuildWorldMapControls();
                UpdateHUD();
                UpdateViewForState(GameManager.Instance.CurrentState);
            }
        }

        public void UpdateViewForState(GameState state)
        {
            if (LoginScreen != null) LoginScreen.Visible = state == GameState.AccountLogin;
            if (CharacterCreationScreen != null) CharacterCreationScreen.Visible = state == GameState.CharacterCreation;
            if (WorldMapScreen != null) WorldMapScreen.Visible = state == GameState.WorldMap;
            if (DebuggingArenaScreen != null) DebuggingArenaScreen.Visible = state == GameState.DebuggingArena;
            if (BossBattleScreen != null) BossBattleScreen.Visible = state == GameState.BossBattle;
            if (SkillTreeScreen != null) SkillTreeScreen.Visible = state == GameState.SkillTree;
            if (InventoryScreen != null) InventoryScreen.Visible = state == GameState.Inventory;
            if (ProfileScreen != null) ProfileScreen.Visible = state == GameState.Profile;

            if (state == GameState.WorldMap) UpdateWorldMapControls();
            if ((state == GameState.DebuggingArena || state == GameState.BossBattle) && DebuggingArenaScreen is CodeEditorController editor)
            {
                editor.LoadActiveMission();
            }

            UpdateHUD();
        }

        public void UpdateHUD()
        {
            if (GameManager.Instance == null || GameManager.Instance.SaveSys == null) return;
            var player = GameManager.Instance.SaveSys.CurrentData;

            if (LevelLabel != null) LevelLabel.Text = $"Lv. {player.Level}";
            if (GoldLabel != null) GoldLabel.Text = $"💰 {player.Gold:N0}";
            if (TitleLabel != null) TitleLabel.Text = $"[{player.CurrentTitle}]";

            long reqXp = Progression.ProgressionSystem.GetXpRequiredForLevel(player.Level);
            if (XpLabel != null) XpLabel.Text = $"XP: {player.CurrentXP:N0} / {reqXp:N0}";
            if (XpProgressBar != null)
            {
                XpProgressBar.MaxValue = reqXp;
                XpProgressBar.Value = player.CurrentXP;
            }
        }

        private void HandleLevelUpNotification(int newLevel, string newTitle)
        {
            GD.Print($"🎉 LEVEL UP! Reached Level {newLevel} - Title: {newTitle}");
            UpdateHUD();
        }

        private void BindLoginControls()
        {
            if (LoginScreen == null || GameManager.Instance == null) return;
            _emailEdit = LoginScreen.GetNodeOrNull<LineEdit>("CenterContainer/VBoxContainer/EmailEdit");
            _passwordEdit = LoginScreen.GetNodeOrNull<LineEdit>("CenterContainer/VBoxContainer/PasswordEdit");
            _authStatus = LoginScreen.GetNodeOrNull<Label>("CenterContainer/VBoxContainer/AuthStatus");

            var login = LoginScreen.GetNodeOrNull<Button>("CenterContainer/VBoxContainer/LoginBtn");
            var register = LoginScreen.GetNodeOrNull<Button>("CenterContainer/VBoxContainer/RegisterBtn");
            var guest = LoginScreen.GetNodeOrNull<Button>("CenterContainer/VBoxContainer/GuestBtn");
            var google = LoginScreen.GetNodeOrNull<Button>("CenterContainer/VBoxContainer/GoogleBtn");

            GameManager.Instance.AccountMgr.OnStatusMessage += message =>
            {
                if (_authStatus != null) _authStatus.Text = message;
            };
            if (login != null) login.Pressed += () => _ = Authenticate(false);
            if (register != null) register.Pressed += () => _ = Authenticate(true);
            if (guest != null) guest.Pressed += PlayOffline;
            if (google != null)
            {
                google.Disabled = true;
                google.TooltipText = "Google sign-in is not configured yet. Use offline play or email login.";
            }
        }

        private async System.Threading.Tasks.Task Authenticate(bool register)
        {
            if (GameManager.Instance == null || _emailEdit == null || _passwordEdit == null) return;
            string email = _emailEdit.Text.Trim();
            string password = _passwordEdit.Text;
            if (string.IsNullOrWhiteSpace(email) || string.IsNullOrEmpty(password))
            {
                if (_authStatus != null) _authStatus.Text = "Enter your email and password, or choose offline play.";
                return;
            }

            bool success = register
                ? await GameManager.Instance.AccountMgr.RegisterAsync(email.Split('@')[0], email, password)
                : await GameManager.Instance.AccountMgr.LoginAsync(email, password);
            if (success)
            {
                GameManager.Instance.ChangeState(GameState.WorldMap);
                _ = GameManager.Instance.SaveSys.SaveGameAsync(GameManager.Instance.Firebase);
            }
        }

        private void PlayOffline()
        {
            if (GameManager.Instance == null) return;
            GameManager.Instance.AccountMgr.PlayAsGuest();
            _ = GameManager.Instance.SaveSys.SaveGameAsync();
            GameManager.Instance.ChangeState(GameState.WorldMap);
        }

        private void BuildWorldMapControls()
        {
            if (WorldMapScreen == null) return;
            var panel = new VBoxContainer
            {
                Alignment = BoxContainer.AlignmentMode.Center,
                CustomMinimumSize = new Vector2(560, 140),
                AnchorLeft = 0.5f,
                AnchorRight = 0.5f,
                AnchorTop = 0.5f,
                AnchorBottom = 0.5f,
                OffsetLeft = -280,
                OffsetRight = 280,
                OffsetTop = -70,
                OffsetBottom = 70
            };
            panel.AddThemeConstantOverride("separation", 14);
            _mapStatus = new Label { HorizontalAlignment = HorizontalAlignment.Center };
            _nextMissionButton = new Button { CustomMinimumSize = new Vector2(500, 56) };
            _nextMissionButton.Pressed += StartNextMission;
            panel.AddChild(_mapStatus);
            panel.AddChild(_nextMissionButton);
            WorldMapScreen.AddChild(panel);
        }

        private void UpdateWorldMapControls()
        {
            if (GameManager.Instance == null || GameManager.Instance.SaveSys == null || _mapStatus == null || _nextMissionButton == null) return;
            int level = GameManager.Instance.SaveSys.CurrentData.Level;
            int nextId = GameManager.Instance.SaveSys.CurrentData.HighestMissionCleared + 1;
            MissionData mission = GameManager.Instance.MissionMgr.GetMission(nextId);
            _mapStatus.Text = $"Level {level}  •  Next mission {nextId}";
            _nextMissionButton.Text = $"START: {mission.Title}";
        }

        private void StartNextMission()
        {
            if (GameManager.Instance == null || GameManager.Instance.SaveSys == null) return;
            int nextId = GameManager.Instance.SaveSys.CurrentData.HighestMissionCleared + 1;
            GameManager.Instance.StartMission(nextId);
        }
    }
}
