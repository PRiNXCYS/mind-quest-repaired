// Game Missions, Bug Databases, Code Snippets, and Learning Materials
// Mind Quest: World 6 - Debugging Zone

const MISSIONS_DATA = [
  {
    id: 1,
    title: "Mission 1: Syntax Error",
    shortTitle: "Mission 1: Syntax Error",
    category: "Syntax",
    unlocked: true,
    completed: false,
    xpReward: 100,
    robotMsg: "Alert! The compiler crashed on line 4! It cannot compile because a character is missing. What's the problem?",
    languages: {
      java: {
        code: `public class Main {
  public static void main(String[] args) {
    int price = 20
    int quantity = 3;
    int total = price * quantity;
    System.out.println(total);
  }
}`,
        buggyLine: 3,
        errorConsole: `Main.java:3: error: ';' expected\n    int price = 20\n                  ^\n1 error`,
        fixCode: `int price = 20;`,
        options: [
          { text: "A. Missing semicolon ';' on line 3", correct: true },
          { text: "B. 'price' must be a double", correct: false },
          { text: "C. Variable 'quantity' is duplicate", correct: false },
          { text: "D. System.out.println syntax is invalid", correct: false }
        ],
        explanation: "Java requires every statement to end with a semicolon (;). Line 3 was missing ';'.",
        tip: "Remember: In C, Java, and C++, statements must always terminate with a semicolon (;).",
        tryThis: "int price = 20;",
        dryRun: [
          { step: 1, line: 1, vars: "Class Main declared", status: "OK" },
          { step: 2, line: 2, vars: "main() invoked", status: "OK" },
          { step: 3, line: 3, vars: "price = 20 (Syntax Error: expected ';')", status: "COMPILER ERROR" }
        ],
        trace: [
          { line: 1, note: "JVM loads class Main" },
          { line: 2, note: "Enters program entry point main" },
          { line: 3, note: "Compiler halts: token ';' expected before next token" }
        ],
        testCases: [
          { input: "price=20, quantity=3", expected: "60", buggy: "Compile Error: ';' expected" }
        ],
        scannerSuspicious: [3]
      },
      python: {
        code: `def calculate_total(price, quantity)
    total = price * quantity
    return total

print(calculate_total(20, 3))`,
        buggyLine: 1,
        errorConsole: `SyntaxError: expected ':' on line 1\ndef calculate_total(price, quantity)\n                                   ^`,
        fixCode: `def calculate_total(price, quantity):`,
        options: [
          { text: "A. Missing colon ':' at end of def header", correct: true },
          { text: "B. Function names cannot have underscores", correct: false },
          { text: "C. Indentation error on line 2", correct: false },
          { text: "D. print() cannot call functions", correct: false }
        ],
        explanation: "In Python, header statements like 'def', 'if', 'for', and 'while' must conclude with a colon (:).",
        tip: "Remember: Colon (:) introduces an indented block in Python.",
        tryThis: "def calculate_total(price, quantity):",
        dryRun: [
          { step: 1, line: 1, vars: "SyntaxError: ':' expected", status: "FAIL" }
        ],
        trace: [
          { line: 1, note: "Parser reaches line 1 and fails to find colon token" }
        ],
        testCases: [
          { input: "20, 3", expected: "60", buggy: "SyntaxError" }
        ],
        scannerSuspicious: [1]
      },
      javascript: {
        code: `function calculateTotal(price, quantity) {
  let total = price * quantity;
  return total;
}

console.log(calculateTotal(20, 3);`,
        buggyLine: 6,
        errorConsole: `Uncaught SyntaxError: missing ) after argument list (line 6)`,
        fixCode: `console.log(calculateTotal(20, 3));`,
        options: [
          { text: "A. Missing closing parenthesis ')' on line 6", correct: true },
          { text: "B. 'let' is not allowed in functions", correct: false },
          { text: "C. console.log is not a valid method", correct: false },
          { text: "D. calculateTotal returned wrong type", correct: false }
        ],
        explanation: "The console.log call was opened with '(' but never closed with matching ')' before the semicolon.",
        tip: "Remember: Always balance your brackets and parentheses () {} [].",
        tryThis: "console.log(calculateTotal(20, 3));",
        dryRun: [
          { step: 1, line: 1, vars: "calculateTotal declared", status: "OK" },
          { step: 2, line: 6, vars: "SyntaxError: unclosed parenthesis", status: "FAIL" }
        ],
        trace: [
          { line: 6, note: "Parser finds ';' when ')' was required to close console.log argument list" }
        ],
        testCases: [
          { input: "20, 3", expected: "60", buggy: "Uncaught SyntaxError" }
        ],
        scannerSuspicious: [6]
      }
    }
  },

  {
    id: 2,
    title: "Mission 2: Logic Error",
    shortTitle: "Mission 2: Logic Error",
    category: "Logic",
    unlocked: true,
    completed: false,
    xpReward: 100,
    robotMsg: "The program should calculate the total price. But the output is wrong! What's the problem?",
    languages: {
      java: {
        code: `public class Main {
  public static void main(String[] args) {
    int a = 10;
    int b = 5;
    int total = a - b;
    System.out.println(total);
  }
}`,
        buggyLine: 5,
        errorConsole: `Build Succeeded.\nProgram Output: 5\nExpected Output: 15\nStatus: Logic verification failed!`,
        fixCode: `int total = a + b;`,
        options: [
          { text: "A. Subtraction instead of addition", correct: true },
          { text: "B. Variables not initialized", correct: false },
          { text: "C. println is wrong", correct: false },
          { text: "D. Class name wrong", correct: false }
        ],
        explanation: "The code uses subtraction (-). It should be addition (+).",
        tip: "Remember: Choose the right operation.",
        tryThis: "int total = a + b;",
        dryRun: [
          { step: 1, line: 3, vars: "a = 10", status: "OK" },
          { step: 2, line: 4, vars: "b = 5", status: "OK" },
          { step: 3, line: 5, vars: "total = 10 - 5 = 5 (BUG!)", status: "WRONG LOGIC (Expected 15)" },
          { step: 4, line: 6, vars: "Printed: 5", status: "OUTPUT MISMATCH" }
        ],
        trace: [
          { line: 3, note: "Allocates integer 'a' and assigns 10" },
          { line: 4, note: "Allocates integer 'b' and assigns 5" },
          { line: 5, note: "Evaluates expression (a - b) -> computes 5 instead of 15" },
          { line: 6, note: "Prints value 5 to standard output" }
        ],
        testCases: [
          { input: "a=10, b=5", expected: "15", buggy: "5" },
          { input: "a=100, b=25", expected: "125", buggy: "75" }
        ],
        scannerSuspicious: [5]
      },
      python: {
        code: `a = 10
b = 5
total = a - b
print(total)`,
        buggyLine: 3,
        errorConsole: `Output: 5\nExpected: 15\nFailed test case!`,
        fixCode: `total = a + b`,
        options: [
          { text: "A. Subtraction instead of addition", correct: true },
          { text: "B. Variables not initialized", correct: false },
          { text: "C. print is wrong", correct: false },
          { text: "D. Missing main function", correct: false }
        ],
        explanation: "The code uses subtraction (-). It should be addition (+).",
        tip: "Remember: Choose the right operation.",
        tryThis: "total = a + b",
        dryRun: [
          { step: 1, line: 1, vars: "a = 10", status: "OK" },
          { step: 2, line: 2, vars: "b = 5", status: "OK" },
          { step: 3, line: 3, vars: "total = 10 - 5 = 5", status: "WRONG LOGIC" }
        ],
        trace: [
          { line: 1, note: "Assigns 10 to a" },
          { line: 2, note: "Assigns 5 to b" },
          { line: 3, note: "Subtracted b from a instead of adding" },
          { line: 4, note: "Outputs 5 to stdout" }
        ],
        testCases: [
          { input: "a=10, b=5", expected: "15", buggy: "5" }
        ],
        scannerSuspicious: [3]
      },
      javascript: {
        code: `const a = 10;
const b = 5;
const total = a - b;
console.log(total);`,
        buggyLine: 3,
        errorConsole: `Console Output: 5\nExpected: 15\nLogic Test: FAILED`,
        fixCode: `const total = a + b;`,
        options: [
          { text: "A. Subtraction instead of addition", correct: true },
          { text: "B. Variables not initialized", correct: false },
          { text: "C. console.log is wrong", correct: false },
          { text: "D. 'const' should be 'class'", correct: false }
        ],
        explanation: "The code uses subtraction (-). It should be addition (+).",
        tip: "Remember: Choose the right operation.",
        tryThis: "const total = a + b;",
        dryRun: [
          { step: 1, line: 1, vars: "a = 10", status: "OK" },
          { step: 2, line: 2, vars: "b = 5", status: "OK" },
          { step: 3, line: 3, vars: "total = 10 - 5 = 5", status: "WRONG LOGIC" }
        ],
        trace: [
          { line: 3, note: "Performs subtraction operation when addition was needed" }
        ],
        testCases: [
          { input: "a=10, b=5", expected: "15", buggy: "5" }
        ],
        scannerSuspicious: [3]
      }
    }
  },

  {
    id: 3,
    title: "Mission 3: Runtime Error",
    shortTitle: "Mission 3: Runtime Error",
    category: "Runtime",
    unlocked: false,
    completed: false,
    xpReward: 120,
    robotMsg: "System Alarm! The program compiled fine, but threw a catastrophic runtime exception when executed! Why did it crash?",
    languages: {
      java: {
        code: `public class Main {
  public static void main(String[] args) {
    int[] scores = { 95, 88, 72 };
    // Fetch the 3rd score
    int finalScore = scores[3];
    System.out.println("Score: " + finalScore);
  }
}`,
        buggyLine: 5,
        errorConsole: `Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3\n\tat Main.main(Main.java:5)`,
        fixCode: `int finalScore = scores[2];`,
        options: [
          { text: "A. Arrays are 0-indexed; 3rd element is at index 2, not 3", correct: true },
          { text: "B. Scores must be converted to Strings first", correct: false },
          { text: "C. The array values must be sorted", correct: false },
          { text: "D. System.out.println cannot concatenate numbers", correct: false }
        ],
        explanation: "Arrays are zero-indexed! An array of length 3 only has indices 0, 1, and 2. Attempting to access index 3 throws ArrayIndexOutOfBoundsException.",
        tip: "Remember: Last valid index of an array of length N is always N - 1.",
        tryThis: "int finalScore = scores[2];",
        dryRun: [
          { step: 1, line: 3, vars: "scores = [95 (0), 88 (1), 72 (2)]", status: "OK" },
          { step: 2, line: 5, vars: "Attempt access scores[3] (Bounds: 0..2)", status: "CRASH: IndexOutOfBoundsException" }
        ],
        trace: [
          { line: 3, note: "Instantiates 3-element integer array at indices 0, 1, 2" },
          { line: 5, note: "JVM boundary check fails: 3 >= array.length" }
        ],
        testCases: [
          { input: "scores = [95, 88, 72]", expected: "Score: 72", buggy: "Crash (IndexOutOfBoundsException)" }
        ],
        scannerSuspicious: [5]
      },
      python: {
        code: `scores = [95, 88, 72]
# Fetch the 3rd score
final_score = scores[3]
print("Score:", final_score)`,
        buggyLine: 3,
        errorConsole: `IndexError: list index out of range\nFile "main.py", line 3, in <module>`,
        fixCode: `final_score = scores[2]`,
        options: [
          { text: "A. Lists are 0-indexed; 3rd element is index 2", correct: true },
          { text: "B. List items must be strings", correct: false },
          { text: "C. 'scores' cannot have commas", correct: false },
          { text: "D. print syntax error", correct: false }
        ],
        explanation: "Python lists are 0-indexed. scores[0]=95, scores[1]=88, scores[2]=72. Index 3 is out of range.",
        tip: "Remember: The n-th item in a zero-indexed sequence is at index (n - 1).",
        tryThis: "final_score = scores[2]",
        dryRun: [
          { step: 1, line: 1, vars: "len(scores) = 3", status: "OK" },
          { step: 2, line: 3, vars: "IndexError on scores[3]", status: "CRASH" }
        ],
        trace: [
          { line: 3, note: "List lookup raises IndexError" }
        ],
        testCases: [
          { input: "[95, 88, 72]", expected: "Score: 72", buggy: "IndexError: list index out of range" }
        ],
        scannerSuspicious: [3]
      },
      javascript: {
        code: `const user = null;
// Print username
console.log(user.name);`,
        buggyLine: 3,
        errorConsole: `TypeError: Cannot read properties of null (reading 'name')\n    at <anonymous>:3:18`,
        fixCode: `console.log(user?.name || "Guest");`,
        options: [
          { text: "A. Dereferencing 'name' on null causes TypeError", correct: true },
          { text: "B. Variables cannot be named 'user'", correct: false },
          { text: "C. console.log does not take object properties", correct: false },
          { text: "D. null is not a valid JavaScript type", correct: false }
        ],
        explanation: "Trying to read properties off null or undefined immediately throws a runtime TypeError.",
        tip: "Remember: Use optional chaining (?.) or check for null before accessing fields.",
        tryThis: "console.log(user?.name || 'Guest');",
        dryRun: [
          { step: 1, line: 1, vars: "user = null", status: "OK" },
          { step: 2, line: 3, vars: "user.name throws TypeError", status: "CRASH" }
        ],
        trace: [
          { line: 3, note: "Engine attempts property lookup on null reference" }
        ],
        testCases: [
          { input: "user = null", expected: "Guest", buggy: "TypeError: Cannot read properties of null" }
        ],
        scannerSuspicious: [3]
      }
    }
  },

  {
    id: 4,
    title: "Mission 4: Code Detective",
    shortTitle: "Mission 4: Code Detective",
    category: "Algorithm",
    unlocked: false,
    completed: false,
    xpReward: 150,
    robotMsg: "Detective on duty! The loop is supposed to compute the sum of numbers from 1 to 5 inclusive (1+2+3+4+5 = 15). But it returns 10! Spot the sneaky off-by-one error!",
    languages: {
      java: {
        code: `public class Main {
  public static void main(String[] args) {
    int sum = 0;
    for (int i = 1; i < 5; i++) {
      sum += i;
    }
    System.out.println("Sum: " + sum);
  }
}`,
        buggyLine: 4,
        errorConsole: `Calculated Sum: 10\nExpected Sum: 15\nLoop ended prematurely at i = 4!`,
        fixCode: `for (int i = 1; i <= 5; i++) {`,
        options: [
          { text: "A. Loop condition 'i < 5' stops before 5; use 'i <= 5'", correct: true },
          { text: "B. sum should start at 1 instead of 0", correct: false },
          { text: "C. i++ increments by 2", correct: false },
          { text: "D. Loop variable must be a float", correct: false }
        ],
        explanation: "With 'i < 5', the loop terminates when i reaches 5, adding only 1+2+3+4 = 10. To include 5, use 'i <= 5'.",
        tip: "Remember: Watch out for 'Off-By-One' bugs (OBOE) in boundary conditions (< vs <=).",
        tryThis: "for (int i = 1; i <= 5; i++) {",
        dryRun: [
          { step: 1, line: 4, vars: "i=1, sum=1", status: "OK" },
          { step: 2, line: 4, vars: "i=2, sum=3", status: "OK" },
          { step: 3, line: 4, vars: "i=3, sum=6", status: "OK" },
          { step: 4, line: 4, vars: "i=4, sum=10", status: "OK" },
          { step: 5, line: 4, vars: "i=5 -> 5 < 5 is FALSE, loop EXITS early!", status: "MISSED 5!" }
        ],
        trace: [
          { line: 4, note: "Condition check (5 < 5) evaluates to false, skipping 5" }
        ],
        testCases: [
          { input: "1..5", expected: "Sum: 15", buggy: "Sum: 10" },
          { input: "1..3", expected: "Sum: 6", buggy: "Sum: 3" }
        ],
        scannerSuspicious: [4]
      },
      python: {
        code: `total_sum = 0
for i in range(1, 5):
    total_sum += i
print("Sum:", total_sum)`,
        buggyLine: 2,
        errorConsole: `Output: Sum: 10\nExpected: Sum: 15\nRange stopped at 4!`,
        fixCode: `for i in range(1, 6):`,
        options: [
          { text: "A. range(1, 5) stops at 4; use range(1, 6)", correct: true },
          { text: "B. total_sum needs to be initialized as list", correct: false },
          { text: "C. 'in' operator is invalid with numbers", correct: false },
          { text: "D. print syntax is wrong", correct: false }
        ],
        explanation: "Python's range(start, stop) is exclusive of stop! range(1, 5) generates [1, 2, 3, 4]. To include 5, write range(1, 6).",
        tip: "Remember: In Python range(start, stop), stop is never included.",
        tryThis: "for i in range(1, 6):",
        dryRun: [
          { step: 1, line: 2, vars: "i in [1, 2, 3, 4] -> sum=10", status: "WRONG END" }
        ],
        trace: [
          { line: 2, note: "Iterator exhausts at 4" }
        ],
        testCases: [
          { input: "1..5", expected: "Sum: 15", buggy: "Sum: 10" }
        ],
        scannerSuspicious: [2]
      },
      javascript: {
        code: `let sum = 0;
for (let i = 1; i < 5; i++) {
  sum += i;
}
console.log("Sum: " + sum);`,
        buggyLine: 2,
        errorConsole: `Sum: 10 (Expected: 15)`,
        fixCode: `for (let i = 1; i <= 5; i++) {`,
        options: [
          { text: "A. Condition 'i < 5' excludes 5; use 'i <= 5'", correct: true },
          { text: "B. sum must be const", correct: false },
          { text: "C. i++ is deprecated in JS", correct: false },
          { text: "D. Semi-colons are illegal in for loops", correct: false }
        ],
        explanation: "Loop stops when i is 5 without adding it. Use '<=' to include 5.",
        tip: "Remember: Always double-check loop boundary conditions.",
        tryThis: "for (let i = 1; i <= 5; i++) {",
        dryRun: [
          { step: 1, line: 2, vars: "Loop stops at 4; sum=10", status: "WRONG" }
        ],
        trace: [
          { line: 2, note: "Boundary evaluation 5 < 5 is false" }
        ],
        testCases: [
          { input: "1..5", expected: "Sum: 15", buggy: "Sum: 10" }
        ],
        scannerSuspicious: [2]
      }
    }
  },

  {
    id: 5,
    title: "Mission 5: Performance Repair",
    shortTitle: "Mission 5: Performance Repair",
    category: "Performance",
    unlocked: false,
    completed: false,
    xpReward: 180,
    robotMsg: "WARNING: Memory overload! The server froze and crashed with a StackOverflow! Can you find the missing base case in this recursive function?",
    languages: {
      java: {
        code: `public class Main {
  public static int countdown(int n) {
    System.out.println("Tick: " + n);
    // Recursively count down
    return countdown(n - 1);
  }
  public static void main(String[] args) {
    countdown(3);
  }
}`,
        buggyLine: 5,
        errorConsole: `Tick: 3\nTick: 2\nTick: 1\nTick: 0\nTick: -1\n...\nException in thread "main" java.lang.StackOverflowError`,
        fixCode: `if (n <= 0) return 0;\n    return countdown(n - 1);`,
        options: [
          { text: "A. Missing base case condition (e.g. if n <= 0 return 0)", correct: true },
          { text: "B. Function return type should be void", correct: false },
          { text: "C. n - 1 causes integer underflow", correct: false },
          { text: "D. Recursion is prohibited in Java", correct: false }
        ],
        explanation: "Every recursive function requires a base case to terminate! Without 'if (n <= 0) return 0;', it runs forever until memory call stack overflows.",
        tip: "Remember: Recursion without a base case = Infinite Loop = Crash!",
        tryThis: "if (n <= 0) return 0;",
        dryRun: [
          { step: 1, line: 5, vars: "Call countdown(3)", status: "Stack frame 1" },
          { step: 2, line: 5, vars: "Call countdown(2)", status: "Stack frame 2" },
          { step: 3, line: 5, vars: "Call countdown(1)", status: "Stack frame 3" },
          { step: 4, line: 5, vars: "Call countdown(0)", status: "Stack frame 4" },
          { step: 5, line: 5, vars: "Call countdown(-1000)...", status: "STACK OVERFLOW!" }
        ],
        trace: [
          { line: 5, note: "Pushes infinite stack frames without exit condition" }
        ],
        testCases: [
          { input: "n=3", expected: "Tick 3,2,1 -> Done", buggy: "StackOverflowError" }
        ],
        scannerSuspicious: [3, 5]
      },
      python: {
        code: `def countdown(n):
    print("Tick:", n)
    # Recursively count down
    return countdown(n - 1)

countdown(3)`,
        buggyLine: 4,
        errorConsole: `RecursionError: maximum recursion depth exceeded while calling a Python object`,
        fixCode: `if n <= 0: return 0\n    return countdown(n - 1)`,
        options: [
          { text: "A. Missing base case: if n <= 0 return 0", correct: true },
          { text: "B. Python cannot do recursion", correct: false },
          { text: "C. countdown is a keyword", correct: false },
          { text: "D. Missing while statement", correct: false }
        ],
        explanation: "Without a base case, the function calls itself indefinitely until Python limits recursion depth (1000 frames).",
        tip: "Remember: A base case is the emergency exit of recursion.",
        tryThis: "if n <= 0: return 0",
        dryRun: [
          { step: 1, line: 4, vars: "Infinite recursion depth reached", status: "CRASH" }
        ],
        trace: [
          { line: 4, note: "Exceeds call stack limit" }
        ],
        testCases: [
          { input: "3", expected: "Done", buggy: "RecursionError" }
        ],
        scannerSuspicious: [4]
      },
      javascript: {
        code: `function countdown(n) {
  console.log("Tick: " + n);
  return countdown(n - 1);
}
countdown(3);`,
        buggyLine: 3,
        errorConsole: `RangeError: Maximum call stack size exceeded`,
        fixCode: `if (n <= 0) return 0;\n  return countdown(n - 1);`,
        options: [
          { text: "A. Missing base case (if n <= 0 return 0)", correct: true },
          { text: "B. 'n' is not defined", correct: false },
          { text: "C. Recursion requires setTimeout", correct: false },
          { text: "D. console.log overflowed", correct: false }
        ],
        explanation: "Recursive functions without a terminating guard clause cause 'Maximum call stack size exceeded'.",
        tip: "Remember: Always define when your recursive call should stop.",
        tryThis: "if (n <= 0) return 0;",
        dryRun: [
          { step: 1, line: 3, vars: "Stack depth > 10,000", status: "CRASH" }
        ],
        trace: [
          { line: 3, note: "Call stack exceeds browser limits" }
        ],
        testCases: [
          { input: "3", expected: "Done", buggy: "RangeError: Maximum call stack size exceeded" }
        ],
        scannerSuspicious: [3]
      }
    }
  },

  {
    id: 6,
    title: "Mission 6: The Final Bug Boss",
    shortTitle: "Mission 6: The Final Bug Boss",
    category: "Boss",
    unlocked: false,
    completed: false,
    xpReward: 300,
    isBoss: true,
    bossName: "GLITCHZILLA - Kernel Overlord",
    bossMaxHp: 1000,
    bossHp: 1000,
    robotMsg: "WARNING! The Core Cyber Brain has been corrupted by GLITCHZILLA! It has 1000 HP and 3 Glitch Shields! Squash all 3 corrupted bug cores to save World 6!",
    languages: {
      java: {
        code: `// PHASE 1: CORRUPTED CONDITIONAL SHIELD
public class BossCore {
  public static boolean verifySecurity(int key) {
    // BUG: Assignment '=' instead of comparison '=='!
    if (key = 1337) {
      return true;
    }
    return false;
  }
}`,
        buggyLine: 5,
        errorConsole: `BossCore.java:5: error: incompatible types: int cannot be converted to boolean\n    if (key = 1337) {\n            ^`,
        fixCode: `if (key == 1337) {`,
        options: [
          { text: "A. Used assignment '=' instead of equality '=='", correct: true },
          { text: "B. Key must be encrypted with SHA256", correct: false },
          { text: "C. Return type cannot be boolean", correct: false },
          { text: "D. 1337 is an invalid integer", correct: false }
        ],
        explanation: "Single '=' is the assignment operator. Equality comparison requires double '=='! This compiler error protected the boss!",
        tip: "Remember: '=' assigns a value. '==' checks if values are equal.",
        tryThis: "if (key == 1337) {",
        dryRun: [
          { step: 1, line: 5, vars: "key = 1337 attempts to assign int to conditional", status: "COMPILER REJECT" }
        ],
        trace: [
          { line: 5, note: "Parser flags integer expression inside boolean if-statement" }
        ],
        testCases: [
          { input: "key=1337", expected: "true", buggy: "Compile Error" }
        ],
        scannerSuspicious: [5]
      },
      python: {
        code: `# GLITCHZILLA CORE SHIELD
def verify_security(key):
    # Assignment '=' inside condition!
    if key = 1337:
        return True
    return False`,
        buggyLine: 4,
        errorConsole: `SyntaxError: cannot assign to attribute here. Maybe you meant '==' instead of '='?`,
        fixCode: `if key == 1337:`,
        options: [
          { text: "A. Used assignment '=' instead of comparison '=='", correct: true },
          { text: "B. Missing elif statement", correct: false },
          { text: "C. True cannot be capitalized", correct: false },
          { text: "D. 'key' is reserved", correct: false }
        ],
        explanation: "In Python, '=' is assignment. Equality comparison must be '=='.",
        tip: "Remember: '=' assigns, '==' compares.",
        tryThis: "if key == 1337:",
        dryRun: [
          { step: 1, line: 4, vars: "SyntaxError: invalid syntax", status: "FAIL" }
        ],
        trace: [
          { line: 4, note: "Syntax validator rejects assignment in if condition" }
        ],
        testCases: [
          { input: "1337", expected: "True", buggy: "SyntaxError" }
        ],
        scannerSuspicious: [4]
      },
      javascript: {
        code: `function verifySecurity(key) {
  // BUG: '=' assignment instead of '==='
  if (key = 1337) {
    return true;
  }
  return false;
}`,
        buggyLine: 3,
        errorConsole: `Warning: Assignment expression within condition. Always truthy!`,
        fixCode: `if (key === 1337) {`,
        options: [
          { text: "A. Assignment '=' instead of strict equality '==='", correct: true },
          { text: "B. Function cannot return boolean", correct: false },
          { text: "C. key is a keyword", correct: false },
          { text: "D. Missing var keyword", correct: false }
        ],
        explanation: "Single '=' assigns 1337 to key, which evaluates to truthy for all inputs! Use '===' for comparison.",
        tip: "Remember: Always use === for strict equality checking in JavaScript.",
        tryThis: "if (key === 1337) {",
        dryRun: [
          { step: 1, line: 3, vars: "key set to 1337 regardless of input!", status: "LOGIC FLAW" }
        ],
        trace: [
          { line: 3, note: "Assigns 1337 to key and evaluates 1337 as truthy" }
        ],
        testCases: [
          { input: "key=0", expected: "false", buggy: "true" }
        ],
        scannerSuspicious: [3]
      }
    }
  }
];

window.MISSIONS_DATA = MISSIONS_DATA;
