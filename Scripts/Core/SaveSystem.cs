using System;
using System.IO;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using Godot;
using Newtonsoft.Json;

namespace MindQuest.Core
{
    /// <summary>
    /// Unified Cloud Save + Local Encrypted Persistence System.
    /// Manages Player Profile, Progress, Missions, Inventory, Equipment, and Achievements.
    /// </summary>
    public class SaveSystem
    {
        private const string LocalSaveFileName = "user://mind_quest_save.dat";
        private static readonly byte[] CryptoKey = Encoding.UTF8.GetBytes("MQ_MASTER_DEBUGGER_SEC_KEY_2026!"); // 32 bytes
        private static readonly byte[] CryptoIV = Encoding.UTF8.GetBytes("MQ_DEBUG_IV_2026"); // 16 bytes

        public class PlayerSaveData
        {
            public string AccountId { get; set; } = "";
            public string Username { get; set; } = "Rookie Debugger";
            public string Email { get; set; } = "";
            public string DeviceFingerprint { get; set; } = "";
            public long LastSavedTimestamp { get; set; }

            // Progression
            public int Level { get; set; } = 1;
            public long CurrentXP { get; set; } = 0;
            public long Gold { get; set; } = 100;
            public string CurrentTitle { get; set; } = "Syntax Novice";
            public string CurrentKingdom { get; set; } = "Tutorial Village";

            // Character Customization
            public int HairstyleIndex { get; set; } = 0;
            public string HairColor { get; set; } = "Black";
            public string FaceType { get; set; } = "Determined";
            public string EyeShape { get; set; } = "Standard";
            public string EyeColor { get; set; } = "Cyan";
            public string Accessory { get; set; } = "Programmer Glasses";
            public string Outfit { get; set; } = "Student Outfit";

            // Equipment
            public string EquippedWeapon { get; set; } = "Basic Keyboard";
            public string EquippedArmor { get; set; } = "Standard Hoodie";
            public string EquippedTrinket { get; set; } = "Logic Ring";

            // Missions & Debugging
            public int HighestMissionCleared { get; set; } = 0;
            public int TotalBugsSquashed { get; set; } = 0;
            public string ClearedMissionIdsJson { get; set; } = "[]";
            public string DailyQuestProgressJson { get; set; } = "{}";

            // Unlocked Skills (RPG Skill Tree)
            public string UnlockedSkillsJson { get; set; } = "[\"SyntaxScanner\"]";

            // Inventory
            public int DebugCrystals { get; set; } = 5;
            public int LogicPotions { get; set; } = 3;
            public int XpPotions { get; set; } = 1;
            public int CodeScrolls { get; set; } = 2;
            public int HintTokens { get; set; } = 10;

            // Achievements
            public string UnlockedAchievementsJson { get; set; } = "[]";
        }

        public PlayerSaveData CurrentData { get; private set; } = new PlayerSaveData();

        public event Action? OnSaveLoaded;
        public event Action? OnSaveUpdated;

        public SaveSystem()
        {
            CurrentData.DeviceFingerprint = GenerateDeviceFingerprint();
        }

        public static string GenerateDeviceFingerprint()
        {
            try
            {
                string info = $"{OS.GetDistributionName()}_{OS.GetModelName()}_{OS.GetUniqueId()}";
                using var sha = SHA256.Create();
                byte[] hash = sha.ComputeHash(Encoding.UTF8.GetBytes(info));
                return Convert.ToHexString(hash)[..16];
            }
            catch
            {
                return "GENERIC_DEVICE_TOKEN_DEBUG";
            }
        }

        /// <summary>
        /// Save to local encrypted storage and cloud (if authenticated)
        /// </summary>
        public async Task<bool> SaveGameAsync(FirebaseService? firebase = null)
        {
            try
            {
                CurrentData.LastSavedTimestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
                string plainJson = JsonConvert.SerializeObject(CurrentData, Formatting.Indented);

                // 1. Save locally with AES encryption
                byte[] encryptedData = EncryptStringToBytes(plainJson, CryptoKey, CryptoIV);
                using var file = Godot.FileAccess.Open(LocalSaveFileName, Godot.FileAccess.ModeFlags.Write);
                if (file != null)
                {
                    file.StoreBuffer(encryptedData);
                    file.Close();
                }

                // 2. Cloud Save to Firebase Firestore if logged in
                if (firebase != null && firebase.IsAuthenticated)
                {
                    await firebase.SaveToFirestoreAsync("players", firebase.CurrentUserId, plainJson);
                }

                OnSaveUpdated?.Invoke();
                return true;
            }
            catch (Exception ex)
            {
                GD.PrintErr($"[SaveSystem] Failed to save game: {ex.Message}");
                return false;
            }
        }

        /// <summary>
        /// Load game from Cloud (preferred) or fallback to local encrypted file
        /// </summary>
        public async Task<bool> LoadGameAsync(FirebaseService? firebase = null)
        {
            try
            {
                // 1. Try Firebase Cloud first if logged in
                if (firebase != null && firebase.IsAuthenticated)
                {
                    string? cloudJson = await firebase.LoadFromFirestoreAsync("players", firebase.CurrentUserId);
                    if (!string.IsNullOrEmpty(cloudJson))
                    {
                        var cloudData = JsonConvert.DeserializeObject<PlayerSaveData>(cloudJson);
                        if (cloudData != null)
                        {
                            CurrentData = cloudData;
                            GD.Print("[SaveSystem] Successfully loaded Cloud Save from Firebase!");
                            OnSaveLoaded?.Invoke();
                            return true;
                        }
                    }
                }

                // 2. Fallback to Local Encrypted Save
                if (Godot.FileAccess.FileExists(LocalSaveFileName))
                {
                    using var file = Godot.FileAccess.Open(LocalSaveFileName, Godot.FileAccess.ModeFlags.Read);
                    if (file != null)
                    {
                        byte[] buffer = file.GetBuffer((long)file.GetLength());
                        file.Close();

                        string decryptedJson = DecryptStringFromBytes(buffer, CryptoKey, CryptoIV);
                        var localData = JsonConvert.DeserializeObject<PlayerSaveData>(decryptedJson);
                        if (localData != null)
                        {
                            CurrentData = localData;
                            GD.Print("[SaveSystem] Successfully loaded Local Encrypted Save!");
                            OnSaveLoaded?.Invoke();
                            return true;
                        }
                    }
                }

                GD.Print("[SaveSystem] No prior save found. Initializing fresh Rookie save.");
                CurrentData = new PlayerSaveData();
                OnSaveLoaded?.Invoke();
                return true;
            }
            catch (Exception ex)
            {
                GD.PrintErr($"[SaveSystem] Error loading save, creating default: {ex.Message}");
                CurrentData = new PlayerSaveData();
                OnSaveLoaded?.Invoke();
                return false;
            }
        }

        private static byte[] EncryptStringToBytes(string plainText, byte[] key, byte[] iv)
        {
            using var aes = Aes.Create();
            aes.Key = key;
            aes.IV = iv;
            using var encryptor = aes.CreateEncryptor(aes.Key, aes.IV);
            using var ms = new MemoryStream();
            using (var cs = new CryptoStream(ms, encryptor, CryptoStreamMode.Write))
            using (var sw = new StreamWriter(cs))
            {
                sw.Write(plainText);
            }
            return ms.ToArray();
        }

        private static string DecryptStringFromBytes(byte[] cipherText, byte[] key, byte[] iv)
        {
            using var aes = Aes.Create();
            aes.Key = key;
            aes.IV = iv;
            using var decryptor = aes.CreateDecryptor(aes.Key, aes.IV);
            using var ms = new MemoryStream(cipherText);
            using var cs = new CryptoStream(ms, decryptor, CryptoStreamMode.Read);
            using var sr = new StreamReader(cs);
            return sr.ReadToEnd();
        }
    }
}
