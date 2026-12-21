# Mind Quest repair workspace

This repository contains two versions of Mind Quest. The Godot project is at the repository root; the standalone browser game is in `MY_PROGRAMMING_GAME/`. The browser project is included as regular files so cloning this repository does not depend on the broken submodule metadata in the original `GAME` repository.

## Godot version

Requirements: Godot 4.3 .NET and the .NET 8 SDK.

```powershell
dotnet restore MindQuest.csproj
dotnet build MindQuest.csproj --no-restore
```

Open this folder in Godot .NET and run `Scenes/Main.tscn`. Choose **Play Offline / Guest** to start without Firebase. Email sign-in requires a Firebase project and API key; Google sign-in is disabled until OAuth is implemented.

## Browser version

No npm install is needed. From this folder:

```powershell
cd MY_PROGRAMMING_GAME
python -m http.server 3000
```

Open `http://localhost:3000`. The browser game saves progress in local storage. A completed mission can be replayed, but it only grants rewards once.

## Repairs in this copy

- Removed the missing submodule dependency and included the browser game directly.
- Fixed Godot C# compile errors and removed generated `.godot` files from version control.
- Initialized Godot services before child UI nodes access them.
- Wired offline play, a next-mission button, mission loading, and the desktop account form.
- Prevented repeat mission submissions from farming XP and gold while preserving boss damage.
- Prevented browser double-submit and repeat-clear reward farming.

The source projects were provided from `louisemartinerine/GAME` and `louisemartinerine/MY_PROGRAMMING_GAME` for repair. This copy preserves their attribution.
