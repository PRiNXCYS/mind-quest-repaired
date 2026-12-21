using System;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using Godot;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace MindQuest.Core
{
    /// <summary>
    /// Lightweight, cross-platform Firebase Authentication and Firestore Service via REST API.
    /// Runs seamlessly on Windows, Mac, Linux, and Android with zero native DLL baggage.
    /// </summary>
    public class FirebaseService
    {
        private static readonly System.Net.Http.HttpClient HttpClient = new System.Net.Http.HttpClient();

        // Developer sets this in project settings or config file
        public static string WebApiKey { get; set; } = "AIzaSyYOUR_FIREBASE_API_KEY_HERE";
        public static string ProjectId { get; set; } = "mind-quest-debugger";

        private const string AuthBaseUrl = "https://identitytoolkit.googleapis.com/v1/accounts:";
        private const string FirestoreBaseUrl = "https://firestore.googleapis.com/v1/projects/";

        public string CurrentUserId { get; private set; } = "";
        public string CurrentIdToken { get; private set; } = "";
        public string CurrentRefreshToken { get; private set; } = "";
        public string UserEmail { get; private set; } = "";
        public bool IsEmailVerified { get; private set; } = false;

        public bool IsAuthenticated => !string.IsNullOrEmpty(CurrentIdToken);

        public event Action<bool, string>? OnAuthStatusChanged;

        public class AuthResult
        {
            public bool Success { get; set; }
            public string Message { get; set; } = "";
            public string UserId { get; set; } = "";
            public string IdToken { get; set; } = "";
            public string Email { get; set; } = "";
            public bool IsVerified { get; set; }
        }

        /// <summary>
        /// Register a new account with Email and Password
        /// </summary>
        public async Task<AuthResult> SignUpWithEmailAsync(string email, string password)
        {
            try
            {
                var payload = new
                {
                    email = email,
                    password = password,
                    returnSecureToken = true
                };

                var url = $"{AuthBaseUrl}signUp?key={WebApiKey}";
                var response = await PostJsonAsync(url, payload);

                if (response.IsSuccessStatusCode)
                {
                    var responseJson = await response.Content.ReadAsStringAsync();
                    var data = JObject.Parse(responseJson);

                    CurrentUserId = data["localId"]?.ToString() ?? "";
                    CurrentIdToken = data["idToken"]?.ToString() ?? "";
                    CurrentRefreshToken = data["refreshToken"]?.ToString() ?? "";
                    UserEmail = data["email"]?.ToString() ?? email;
                    IsEmailVerified = false;

                    // Automatically send email verification
                    _ = SendEmailVerificationAsync(CurrentIdToken);

                    OnAuthStatusChanged?.Invoke(true, "Registration successful. Verification email sent.");
                    return new AuthResult
                    {
                        Success = true,
                        Message = "Account created successfully! Check your inbox to verify email.",
                        UserId = CurrentUserId,
                        IdToken = CurrentIdToken,
                        Email = UserEmail,
                        IsVerified = false
                    };
                }
                else
                {
                    var errorJson = await response.Content.ReadAsStringAsync();
                    string errorMsg = ParseFirebaseError(errorJson);
                    OnAuthStatusChanged?.Invoke(false, errorMsg);
                    return new AuthResult { Success = false, Message = errorMsg };
                }
            }
            catch (Exception ex)
            {
                GD.PrintErr($"[FirebaseService] SignUp error: {ex.Message}");
                return new AuthResult { Success = false, Message = $"Network error: {ex.Message}" };
            }
        }

        /// <summary>
        /// Sign in with existing Email and Password
        /// </summary>
        public async Task<AuthResult> SignInWithEmailAsync(string email, string password)
        {
            try
            {
                var payload = new
                {
                    email = email,
                    password = password,
                    returnSecureToken = true
                };

                var url = $"{AuthBaseUrl}signInWithPassword?key={WebApiKey}";
                var response = await PostJsonAsync(url, payload);

                if (response.IsSuccessStatusCode)
                {
                    var responseJson = await response.Content.ReadAsStringAsync();
                    var data = JObject.Parse(responseJson);

                    CurrentUserId = data["localId"]?.ToString() ?? "";
                    CurrentIdToken = data["idToken"]?.ToString() ?? "";
                    CurrentRefreshToken = data["refreshToken"]?.ToString() ?? "";
                    UserEmail = data["email"]?.ToString() ?? email;

                    // Check verification
                    var userInfo = await GetAccountInfoAsync(CurrentIdToken);
                    IsEmailVerified = userInfo?.IsVerified ?? false;

                    OnAuthStatusChanged?.Invoke(true, "Login successful.");
                    return new AuthResult
                    {
                        Success = true,
                        Message = "Logged in successfully!",
                        UserId = CurrentUserId,
                        IdToken = CurrentIdToken,
                        Email = UserEmail,
                        IsVerified = IsEmailVerified
                    };
                }
                else
                {
                    var errorJson = await response.Content.ReadAsStringAsync();
                    string errorMsg = ParseFirebaseError(errorJson);
                    OnAuthStatusChanged?.Invoke(false, errorMsg);
                    return new AuthResult { Success = false, Message = errorMsg };
                }
            }
            catch (Exception ex)
            {
                GD.PrintErr($"[FirebaseService] SignIn error: {ex.Message}");
                return new AuthResult { Success = false, Message = $"Network error: {ex.Message}" };
            }
        }

        /// <summary>
        /// Optional Google Login OAuth Token Exchange
        /// </summary>
        public async Task<AuthResult> SignInWithGoogleTokenAsync(string idToken)
        {
            try
            {
                var payload = new
                {
                    postBody = $"id_token={idToken}&providerId=google.com",
                    requestUri = "http://localhost",
                    returnSecureToken = true
                };

                var url = $"{AuthBaseUrl}signInWithIdp?key={WebApiKey}";
                var response = await PostJsonAsync(url, payload);

                if (response.IsSuccessStatusCode)
                {
                    var responseJson = await response.Content.ReadAsStringAsync();
                    var data = JObject.Parse(responseJson);

                    CurrentUserId = data["localId"]?.ToString() ?? "";
                    CurrentIdToken = data["idToken"]?.ToString() ?? "";
                    CurrentRefreshToken = data["refreshToken"]?.ToString() ?? "";
                    UserEmail = data["email"]?.ToString() ?? "";
                    IsEmailVerified = true;

                    OnAuthStatusChanged?.Invoke(true, "Google Sign-In successful.");
                    return new AuthResult
                    {
                        Success = true,
                        Message = "Logged in via Google!",
                        UserId = CurrentUserId,
                        IdToken = CurrentIdToken,
                        Email = UserEmail,
                        IsVerified = true
                    };
                }
                else
                {
                    var errorJson = await response.Content.ReadAsStringAsync();
                    return new AuthResult { Success = false, Message = ParseFirebaseError(errorJson) };
                }
            }
            catch (Exception ex)
            {
                return new AuthResult { Success = false, Message = ex.Message };
            }
        }

        public async Task<bool> SendPasswordResetEmailAsync(string email)
        {
            try
            {
                var payload = new { requestType = "PASSWORD_RESET", email = email };
                var url = $"{AuthBaseUrl}sendOobCode?key={WebApiKey}";
                var response = await PostJsonAsync(url, payload);
                return response.IsSuccessStatusCode;
            }
            catch (Exception ex)
            {
                GD.PrintErr($"[FirebaseService] Reset password error: {ex.Message}");
                return false;
            }
        }

        public async Task<bool> SendEmailVerificationAsync(string idToken)
        {
            try
            {
                var payload = new { requestType = "VERIFY_EMAIL", idToken = idToken };
                var url = $"{AuthBaseUrl}sendOobCode?key={WebApiKey}";
                var response = await PostJsonAsync(url, payload);
                return response.IsSuccessStatusCode;
            }
            catch (Exception ex)
            {
                GD.PrintErr($"[FirebaseService] Verify email error: {ex.Message}");
                return false;
            }
        }

        public async Task<AuthResult?> GetAccountInfoAsync(string idToken)
        {
            try
            {
                var payload = new { idToken = idToken };
                var url = $"{AuthBaseUrl}lookup?key={WebApiKey}";
                var response = await PostJsonAsync(url, payload);
                if (response.IsSuccessStatusCode)
                {
                    var json = await response.Content.ReadAsStringAsync();
                    var data = JObject.Parse(json);
                    var user = data["users"]?[0];
                    if (user != null)
                    {
                        return new AuthResult
                        {
                            Success = true,
                            UserId = user["localId"]?.ToString() ?? "",
                            Email = user["email"]?.ToString() ?? "",
                            IsVerified = user["emailVerified"]?.ToObject<bool>() ?? false
                        };
                    }
                }
            }
            catch { }
            return null;
        }

        /// <summary>
        /// Save player cloud data into Firestore collection 'players/{userId}'
        /// </summary>
        public async Task<bool> SaveToFirestoreAsync(string collection, string documentId, string jsonPayload)
        {
            if (!IsAuthenticated) return false;

            try
            {
                // Convert plain JSON to Firestore REST format
                var fieldsObj = new JObject();
                var parsed = JObject.Parse(jsonPayload);
                foreach (var prop in parsed.Properties())
                {
                    fieldsObj[prop.Name] = new JObject { ["stringValue"] = prop.Value.ToString() };
                }
                var body = new JObject { ["fields"] = fieldsObj };

                var url = $"{FirestoreBaseUrl}{ProjectId}/databases/(default)/documents/{collection}/{documentId}?key={WebApiKey}";
                using var request = new HttpRequestMessage(new HttpMethod("PATCH"), url);
                request.Headers.Add("Authorization", $"Bearer {CurrentIdToken}");
                request.Content = new StringContent(body.ToString(), Encoding.UTF8, "application/json");

                var response = await HttpClient.SendAsync(request);
                return response.IsSuccessStatusCode;
            }
            catch (Exception ex)
            {
                GD.PrintErr($"[FirebaseService] Firestore save error: {ex.Message}");
                return false;
            }
        }

        /// <summary>
        /// Load player cloud data from Firestore
        /// </summary>
        public async Task<string?> LoadFromFirestoreAsync(string collection, string documentId)
        {
            if (!IsAuthenticated) return null;

            try
            {
                var url = $"{FirestoreBaseUrl}{ProjectId}/databases/(default)/documents/{collection}/{documentId}?key={WebApiKey}";
                using var request = new HttpRequestMessage(HttpMethod.Get, url);
                request.Headers.Add("Authorization", $"Bearer {CurrentIdToken}");

                var response = await HttpClient.SendAsync(request);
                if (response.IsSuccessStatusCode)
                {
                    var responseJson = await response.Content.ReadAsStringAsync();
                    var doc = JObject.Parse(responseJson);
                    var fields = doc["fields"] as JObject;
                    if (fields != null)
                    {
                        var result = new JObject();
                        foreach (var prop in fields.Properties())
                        {
                            var valObj = prop.Value as JObject;
                            if (valObj?["stringValue"] != null)
                            {
                                result[prop.Name] = valObj["stringValue"]!.ToString();
                            }
                        }
                        return result.ToString();
                    }
                }
            }
            catch (Exception ex)
            {
                GD.PrintErr($"[FirebaseService] Firestore load error: {ex.Message}");
            }
            return null;
        }

        private async Task<HttpResponseMessage> PostJsonAsync(string url, object body)
        {
            var json = JsonConvert.SerializeObject(body);
            var content = new StringContent(json, Encoding.UTF8, "application/json");
            return await HttpClient.PostAsync(url, content);
        }

        private string ParseFirebaseError(string errorJson)
        {
            try
            {
                var obj = JObject.Parse(errorJson);
                var message = obj["error"]?["message"]?.ToString();
                return message switch
                {
                    "EMAIL_EXISTS" => "This email is already registered.",
                    "EMAIL_NOT_FOUND" => "No account found with this email.",
                    "INVALID_PASSWORD" => "Incorrect password.",
                    "USER_DISABLED" => "This account has been disabled.",
                    "WEAK_PASSWORD : Password should be at least 6 characters" => "Password must be at least 6 characters.",
                    "TOO_MANY_ATTEMPTS_TRY_LATER" => "Too many attempts. Try again later.",
                    _ => message ?? "Unknown authentication error."
                };
            }
            catch
            {
                return "Failed to communicate with authentication server.";
            }
        }

        public void SignOut()
        {
            CurrentUserId = "";
            CurrentIdToken = "";
            CurrentRefreshToken = "";
            UserEmail = "";
            IsEmailVerified = false;
            OnAuthStatusChanged?.Invoke(false, "Signed out.");
        }
    }
}
