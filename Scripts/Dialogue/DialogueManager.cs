using System.Collections.Generic;

namespace MindQuest.Dialogue
{
    public class DialogueLine
    {
        public string SpeakerName { get; set; } = "";
        public string SpeakerTitle { get; set; } = "";
        public string Text { get; set; } = "";
        public string PortraitCode { get; set; } = "compiler";
        public string? ActionTag { get; set; }
        public List<DialogueChoice> Choices { get; set; } = new();
    }

    public class DialogueChoice
    {
        public string ChoiceText { get; set; } = "";
        public int NextDialogueIndex { get; set; } = -1;
        public string? ActionTag { get; set; }
    }

    public class DialogueManager
    {
        public static readonly Dictionary<string, List<DialogueLine>> NpcDialogues = new()
        {
            {
                "ElderCompiler",
                new List<DialogueLine>
                {
                    new DialogueLine
                    {
                        SpeakerName = "Elder Compiler",
                        SpeakerTitle = "Keeper of the Lexer",
                        Text = "Greetings, initiate. The realm is crumbling under logic cascades and unchecked memory corruptions. Do you know how to wield the debugger?",
                        Choices = new List<DialogueChoice>
                        {
                            new DialogueChoice { ChoiceText = "I'm ready to learn!", NextDialogueIndex = 1 },
                            new DialogueChoice { ChoiceText = "What caused the bug invasion?", NextDialogueIndex = 2 }
                        }
                    },
                    new DialogueLine
                    {
                        SpeakerName = "Elder Compiler",
                        SpeakerTitle = "Keeper of the Lexer",
                        Text = "Excellent. Remember: never guess. Read the error trace, verify your assumptions, and squash every bug with precision.",
                        ActionTag = "START_TUTORIAL"
                    },
                    new DialogueLine
                    {
                        SpeakerName = "Elder Compiler",
                        SpeakerTitle = "Keeper of the Lexer",
                        Text = "The three ancient Bug Monarchs broke the compiler boundary: Java Bug Emperor, Python Shadow Serpent, and the Ultimate Bug King.",
                        ActionTag = "OPEN_WORLD_MAP"
                    }
                }
            },
            {
                "JavaGuardian",
                new List<DialogueLine>
                {
                    new DialogueLine
                    {
                        SpeakerName = "Java Guardian",
                        SpeakerTitle = "Sentinel of the Virtual Machine",
                        Text = "Halt! Beyond this gate lies the Java Kingdom. Type safety is strictly enforced here. Semicolons and object polymorphism are your armor.",
                        Choices = new List<DialogueChoice>
                        {
                            new DialogueChoice { ChoiceText = "Show me the sector missions.", NextDialogueIndex = -1, ActionTag = "OPEN_JAVA_MISSIONS" }
                        }
                    }
                }
            },
            {
                "PythonOracle",
                new List<DialogueLine>
                {
                    new DialogueLine
                    {
                        SpeakerName = "Python Oracle",
                        SpeakerTitle = "Mistress of Dynamic Indentation",
                        Text = "Whitespace is not empty air, young coder—it is structure. Master list comprehensions and generators before the Serpent strikes.",
                        Choices = new List<DialogueChoice>
                        {
                            new DialogueChoice { ChoiceText = "Enter Python Realm.", NextDialogueIndex = -1, ActionTag = "OPEN_PYTHON_MISSIONS" }
                        }
                    }
                }
            },
            {
                "CSharpArchitect",
                new List<DialogueLine>
                {
                    new DialogueLine
                    {
                        SpeakerName = "C# Architect",
                        SpeakerTitle = "Grand Master of the Common Language Runtime",
                        Text = "You have reached the pinnacle of software engineering. LINQ expressions, task async continuations, and type patterns await in the C# Empire.",
                        Choices = new List<DialogueChoice>
                        {
                            new DialogueChoice { ChoiceText = "Challenge the Bug Citadel.", NextDialogueIndex = -1, ActionTag = "OPEN_CSHARP_MISSIONS" }
                        }
                    }
                }
            }
        };
    }
}
