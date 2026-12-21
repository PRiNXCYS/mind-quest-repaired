using System;
using System.Collections.Generic;
using Godot;
using MindQuest.Account;
using MindQuest.Audio;
using MindQuest.Boss;
using MindQuest.Character;
using MindQuest.Debugging;
using MindQuest.Dialogue;
using MindQuest.Equipment;
using MindQuest.Inventory;
using MindQuest.Missions;
using MindQuest.Progression;
using MindQuest.SkillTree;
using Newtonsoft.Json;

namespace MindQuest.Core
{
    public enum GameState
    {
        AccountLogin,
        CharacterCreation,
        WorldMap,
        DebuggingArena,
        BossBattle,
        SkillTree,
        Inventory,
        Profile
    }

    /// <summary>
    /// Master Singleton orchestrator that powers "Mind Quest: Master Debugger".
    /// Integrates all 16 game systems into a cohesive, production-ready pipeline.
    /// </summary>
    public partial class GameManager : Node
    {
        public static GameManager Instance { get; private set; } = null!;

        // Core Subsystems
        public FirebaseService Firebase { get; private set; } = null!;
        public SaveSystem SaveSys { get; private set; } = null!;
        public AccountManager AccountMgr { get; private set; } = null!;
        public MissionManager MissionMgr { get; private set; } = null!;
        public DebuggerEngine DebugEngine { get; private set; } = null!;
        public SkillTreeManager SkillTreeMgr { get; private set; } = null!;
        public InventoryManager InventoryMgr { get; private set; } = null!;
        public BossBattleManager BossMgr { get; private set; } = null!;

        // Active State
        public GameState CurrentState { get; private set; } = GameState.AccountLogin;
        public MissionData? ActiveMission { get; private set; }
        public int CurrentHintIndex { get; private set; } = 0;

        // Events
        public event Action<GameState>? OnGameStateChanged;
        public event Action<DebugResult>? OnDebuggingCompleted;
        public event Action<int, string>? OnLevelUp;

        public override void _EnterTree()
        {
            if (Instance == null)
            {
                Instance = this;
                InitializeSubsystems();
            }
            else
            {
                QueueFree();
            }
        }

        public override async void _Ready()
        {
            await SaveSys.LoadGameAsync(Firebase);

            // Determine starting scene based on save status
            if (string.IsNullOrEmpty(SaveSys.CurrentData.AccountId))
            {
                ChangeState(GameState.AccountLogin);
            }
            else if (SaveSys.CurrentData.Level == 1 && SaveSys.CurrentData.HighestMissionCleared == 0)
            {
                ChangeState(GameState.CharacterCreation);
            }
            else
            {
                ChangeState(GameState.WorldMap);
            }
        }

        private void InitializeSubsystems()
        {
            Firebase = new FirebaseService();
            SaveSys = new SaveSystem();
            AccountMgr = new AccountManager(Firebase, SaveSys);
            MissionMgr = new MissionManager();
            DebugEngine = new DebuggerEngine();
            SkillTreeMgr = new SkillTreeManager();
            InventoryMgr = new InventoryManager();

            BossMgr = new BossBattleManager();
            AddChild(BossMgr);
            BossMgr.OnBossDefeated += HandleBossDefeated;
        }

        public void ChangeState(GameState newState)
        {
            CurrentState = newState;
            GD.Print($"[GameManager] Transitioned to state: {newState}");
            OnGameStateChanged?.Invoke(newState);
        }

        public void StartMission(int missionId)
        {
            ActiveMission = MissionMgr.GetMission(missionId);
            CurrentHintIndex = 0;

            if (ActiveMission.Type == MissionType.BossEncounter)
            {
                ChangeState(GameState.BossBattle);
                BossMgr.StartBossEncounter(ActiveMission.TargetLevel);
            }
            else
            {
                ChangeState(GameState.DebuggingArena);
            }
        }

        /// <summary>
        /// Executes validation of player code through the Real Debugging Engine
        /// </summary>
        public DebugResult SubmitCodeFix(string playerCode)
        {
            if (ActiveMission == null)
            {
                return new DebugResult { IsCorrect = false, Title = "No active mission" };
            }

            var result = DebugEngine.ValidateSolution(playerCode, ActiveMission, CurrentHintIndex);

            if (result.IsCorrect)
            {
                bool firstCompletion = ActiveMission.MissionId > SaveSys.CurrentData.HighestMissionCleared;
                if (firstCompletion)
                {
                    MissionMgr.RecordBugFixed(SaveSys.CurrentData, ActiveMission);
                    var lvlResult = ProgressionSystem.AddExperience(SaveSys.CurrentData, ActiveMission.XpReward);
                    SaveSys.CurrentData.Gold += ActiveMission.GoldReward;
                    SaveSys.CurrentData.HighestMissionCleared = ActiveMission.MissionId;

                    if (lvlResult.leveledUp)
                    {
                        OnLevelUp?.Invoke(lvlResult.newLevel, lvlResult.unlockedTitle);
                    }

                    var unlockedAch = JsonConvert.DeserializeObject<HashSet<string>>(SaveSys.CurrentData.UnlockedAchievementsJson) ?? new HashSet<string>();
                    AchievementManager.CheckMilestones(SaveSys.CurrentData, unlockedAch);
                    SaveSys.CurrentData.UnlockedAchievementsJson = JsonConvert.SerializeObject(unlockedAch);

                    _ = SaveSys.SaveGameAsync(Firebase);
                    result.RewardsGranted = true;
                }
                else
                {
                    result.DiagnosticMessage += "\nThis mission is already complete; repeat attempts do not grant more rewards.";
                }

                if (CurrentState == GameState.BossBattle)
                {
                    BossMgr.ApplyPlayerBugFixDamage(500);
                }
            }
            else
            {
                // Increment hint progression on error
                CurrentHintIndex++;
            }

            OnDebuggingCompleted?.Invoke(result);
            return result;
        }

        public string RequestProgressiveHint()
        {
            if (ActiveMission == null) return "No active mission.";

            if (InventoryMgr.UseHintToken(SaveSys.CurrentData))
            {
                CurrentHintIndex++;
                int clamped = Math.Clamp(CurrentHintIndex, 0, ActiveMission.ProgressiveHints.Count - 1);
                return ActiveMission.ProgressiveHints[clamped];
            }
            else
            {
                return "Out of Hint Tokens! Purchase more with Gold in the Inventory or clear daily quests.";
            }
        }

        private void HandleBossDefeated(BossProfile boss)
        {
            GD.Print($"[GameManager] Boss Defeated: {boss.Name}! Title unlocked: {boss.TitleAwarded}");
            SaveSys.CurrentData.CurrentTitle = boss.TitleAwarded;
            SaveSys.CurrentData.EquippedWeapon = boss.RewardWeapon;
            _ = SaveSys.SaveGameAsync(Firebase);
            ChangeState(GameState.WorldMap);
        }
    }
}
