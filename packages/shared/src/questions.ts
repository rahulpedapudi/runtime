import type { Question } from "./schemas.js";

export const QUESTIONS: Question[] = [
  {
    "id": "s1-command",
    "mode": "command",
    "topic": "terminal",
    "difficulty": 1,
    "prompt": "Port 3000 is occupied. Which command shows what is using it?",
    "options": [
      "lsof -i :3000",
      "ls -la :3000",
      "ping 3000",
      "cat port 3000"
    ],
    "correctIndex": 0,
    "explanation": "lsof lists open files, and a listening port counts as one.",
    "trap": "ls looks tempting but only lists files."
  },
  {
    "id": "s1-output",
    "mode": "output",
    "topic": "javascript",
    "difficulty": 1,
    "prompt": "What does this print?",
    "codeBlock": "console.log(typeof NaN);",
    "options": [
      "\"nan\"",
      "\"number\"",
      "\"undefined\"",
      "It throws"
    ],
    "correctIndex": 1,
    "explanation": "NaN is still a number value, just a very confused one.",
    "trap": "The name Not-a-Number baits the first option."
  },
  {
    "id": "s1-bug",
    "mode": "bug",
    "topic": "python",
    "difficulty": 1,
    "prompt": "Tap the broken line.",
    "codeBlock": "total = 0\nfor n in nums:\n    total += n\nreturn totl",
    "options": [
      "total = 0",
      "for n in nums:",
      "total += n",
      "return totl"
    ],
    "correctIndex": 3,
    "explanation": "totl was never defined. One missing letter, whole crash.",
    "trap": "The loop looks fine; the typo hides at the end."
  },
  {
    "id": "s1-tool",
    "mode": "tool",
    "topic": "runtime",
    "difficulty": 1,
    "prompt": "Guess the tool: runs JavaScript outside the browser, built on Chrome's V8 engine.",
    "options": [
      "Deno",
      "Bun",
      "Node.js",
      "Webpack"
    ],
    "correctIndex": 2,
    "explanation": "Node.js took V8 out of the browser and onto servers.",
    "trap": "Deno and Bun are newer JS runtimes."
  },
  {
    "id": "s1-speed",
    "mode": "speed",
    "topic": "http",
    "difficulty": 1,
    "prompt": "Speed check: HTTP 404 means?",
    "options": [
      "Server exploded",
      "Not found",
      "Redirect",
      "Unauthorized"
    ],
    "correctIndex": 1,
    "explanation": "404 is the classic page-not-found.",
    "trap": "500 is the server-error one."
  },
  {
    "id": "s2-command",
    "mode": "command",
    "topic": "git",
    "difficulty": 2,
    "prompt": "Undo the last commit but keep all your changes staged. Which command?",
    "options": [
      "git reset --hard HEAD~1",
      "git reset --soft HEAD~1",
      "git checkout HEAD~1",
      "git clean -fd"
    ],
    "correctIndex": 1,
    "explanation": "--soft moves HEAD back and keeps changes staged.",
    "trap": "--hard also deletes the work. Pain."
  },
  {
    "id": "s2-output",
    "mode": "output",
    "topic": "javascript",
    "difficulty": 2,
    "prompt": "What does this print?",
    "codeBlock": "console.log([] + []);",
    "options": [
      "[]",
      "0",
      "\"\" (empty string)",
      "undefined"
    ],
    "correctIndex": 2,
    "explanation": "Both arrays become empty strings, then join into nothing.",
    "trap": "Array plus array is not array maths in JS."
  },
  {
    "id": "s2-bug",
    "mode": "bug",
    "topic": "javascript",
    "difficulty": 1,
    "prompt": "Tap the broken line.",
    "codeBlock": "let x = 3;\nif (x = 5) {\n  console.log(\"five\");\n}",
    "options": [
      "let x = 3;",
      "if (x = 5) {",
      "console.log(\"five\");",
      "} "
    ],
    "correctIndex": 1,
    "explanation": "Single = assigns 5 instead of comparing. It is always truthy here.",
    "trap": "It reads like a comparison at a glance."
  },
  {
    "id": "s2-tool",
    "mode": "tool",
    "topic": "devops",
    "difficulty": 1,
    "prompt": "Guess the tool: packages an app with everything it needs into a container image.",
    "options": [
      "Docker",
      "Redis",
      "Nginx",
      "Webpack"
    ],
    "correctIndex": 0,
    "explanation": "Docker images carry the app plus its environment.",
    "trap": "Nginx serves traffic; it does not package apps."
  },
  {
    "id": "s2-speed",
    "mode": "speed",
    "topic": "http",
    "difficulty": 1,
    "prompt": "Speed check: HTTP 201 means?",
    "options": [
      "OK, cached",
      "Created",
      "No content",
      "Bad request"
    ],
    "correctIndex": 1,
    "explanation": "201 Created is the success code after making something new.",
    "trap": "200 is plain OK."
  },
  {
    "id": "s3-command",
    "mode": "command",
    "topic": "terminal",
    "difficulty": 2,
    "prompt": "Your disk is full. Which command shows folder sizes, sorted smallest to largest?",
    "options": [
      "du -sh * | sort -h",
      "df -h *",
      "ls -size",
      "find . -big"
    ],
    "correctIndex": 0,
    "explanation": "du measures disk usage; sort -h understands human sizes.",
    "trap": "df shows the whole disk, not each folder."
  },
  {
    "id": "s3-output",
    "mode": "output",
    "topic": "python",
    "difficulty": 1,
    "prompt": "What does this print?",
    "codeBlock": "print([1, 2, 3][::-1])",
    "options": [
      "[1, 2, 3]",
      "[3, 2, 1]",
      "[3, 1, 2]",
      "Error"
    ],
    "correctIndex": 1,
    "explanation": "The -1 step walks the list backwards.",
    "trap": "Slicing syntax looks like a typo until it clicks."
  },
  {
    "id": "s3-bug",
    "mode": "bug",
    "topic": "sql",
    "difficulty": 2,
    "prompt": "Tap the broken line.",
    "codeBlock": "SELECT * FROM users\nWHERE name = NULL;",
    "options": [
      "SELECT * FROM users",
      "WHERE name = NULL;",
      "Both lines",
      "Neither line"
    ],
    "correctIndex": 1,
    "explanation": "NULL needs IS NULL. Equals NULL never matches.",
    "trap": "NULL is not a value you can equal."
  },
  {
    "id": "s3-tool",
    "mode": "tool",
    "topic": "database",
    "difficulty": 1,
    "prompt": "Guess the tool: relational database, elephant logo, famous for reliability.",
    "options": [
      "MongoDB",
      "MySQL",
      "PostgreSQL",
      "SQLite"
    ],
    "correctIndex": 2,
    "explanation": "PostgreSQL is the elephant-logo relational database.",
    "trap": "MySQL is also relational, different animal energy."
  },
  {
    "id": "s3-speed",
    "mode": "speed",
    "topic": "regex",
    "difficulty": 2,
    "prompt": "Speed check: in regex, ^ at the start means?",
    "options": [
      "NOT",
      "Start of string",
      "End of string",
      "One or more"
    ],
    "correctIndex": 1,
    "explanation": "^ anchors the match to the start.",
    "trap": "Inside [] it means NOT; position matters."
  },
  {
    "id": "s4-command",
    "mode": "command",
    "topic": "terminal",
    "difficulty": 2,
    "prompt": "Kill every process matching the name node-server. Which command?",
    "options": [
      "pkill -f node-server",
      "kill node-server",
      "rm node-server",
      "stop node-server"
    ],
    "correctIndex": 0,
    "explanation": "pkill matches processes by name or full command with -f.",
    "trap": "kill needs a PID number, not a name."
  },
  {
    "id": "s4-output",
    "mode": "output",
    "topic": "javascript",
    "difficulty": 1,
    "prompt": "What does this print?",
    "codeBlock": "console.log(0.1 + 0.2 === 0.3);",
    "options": [
      "true",
      "false",
      "0.3",
      "NaN"
    ],
    "correctIndex": 1,
    "explanation": "Floating point gives 0.30000000000000004, so strict equality fails.",
    "trap": "School maths says true. Binary floats disagree."
  },
  {
    "id": "s4-bug",
    "mode": "bug",
    "topic": "react",
    "difficulty": 2,
    "prompt": "Tap the line causing an endless re-render loop.",
    "codeBlock": "function Counter() {\n  const [n, setN] = useState(0);\n  setN(n + 1);\n  return <p>{n}</p>;\n}",
    "options": [
      "function Counter() {",
      "const [n, setN] = useState(0);",
      "setN(n + 1);",
      "return <p>{n}</p>;"
    ],
    "correctIndex": 2,
    "explanation": "Updating state during render re-renders, which updates again. Loop.",
    "trap": "It looks like simple counting code."
  },
  {
    "id": "s4-tool",
    "mode": "tool",
    "topic": "git",
    "difficulty": 1,
    "prompt": "Guess the tool: distributed version control, created by Linus Torvalds.",
    "options": [
      "SVN",
      "Git",
      "Mercurial",
      "Perforce"
    ],
    "correctIndex": 1,
    "explanation": "Git is Linus Torvalds' distributed version control system.",
    "trap": "Other version control tools exist; only one is Git."
  },
  {
    "id": "s4-speed",
    "mode": "speed",
    "topic": "http",
    "difficulty": 1,
    "prompt": "Speed check: HTTP 500 means?",
    "options": [
      "Not found",
      "Redirect",
      "Server error",
      "Forbidden"
    ],
    "correctIndex": 2,
    "explanation": "500 is the generic internal server error.",
    "trap": "404 and 403 are client-side problems."
  },
  {
    "id": "s5-command",
    "mode": "command",
    "topic": "terminal",
    "difficulty": 1,
    "prompt": "Watch a log file live as new lines arrive. Which command?",
    "options": [
      "tail -f app.log",
      "head -f app.log",
      "cat -live app.log",
      "less app.log"
    ],
    "correctIndex": 0,
    "explanation": "tail -f follows the end of the file as it grows.",
    "trap": "cat prints once and exits."
  },
  {
    "id": "s5-output",
    "mode": "output",
    "topic": "python",
    "difficulty": 2,
    "prompt": "What does this print?",
    "codeBlock": "print(bool(\"False\"))",
    "options": [
      "False",
      "True",
      "None",
      "Error"
    ],
    "correctIndex": 1,
    "explanation": "Any non-empty string is truthy in Python, even the word False.",
    "trap": "The word inside the string baits False."
  },
  {
    "id": "s5-bug",
    "mode": "bug",
    "topic": "javascript",
    "difficulty": 2,
    "prompt": "Tap the line with the sneaky bug. Goal: sort numbers smallest first.",
    "codeBlock": "const nums = [10, 2, 1];\nconst sorted = nums.sort();\nconsole.log(sorted);",
    "options": [
      "const nums = [10, 2, 1];",
      "const sorted = nums.sort();",
      "console.log(sorted);",
      "No bug"
    ],
    "correctIndex": 1,
    "explanation": "Default sort compares as strings, so 10 comes before 2. Pass (a,b)=>a-b.",
    "trap": "sort() without a comparator feels complete."
  },
  {
    "id": "s5-tool",
    "mode": "tool",
    "topic": "frontend",
    "difficulty": 2,
    "prompt": "Guess the tool: instant dev server, hot module replacement, builds with Rollup.",
    "options": [
      "Webpack",
      "Vite",
      "Babel",
      "ESLint"
    ],
    "correctIndex": 1,
    "explanation": "Vite is the fast dev server with HMR and Rollup builds.",
    "trap": "Webpack is the older bundler it replaced for many."
  },
  {
    "id": "s5-speed",
    "mode": "speed",
    "topic": "sql",
    "difficulty": 1,
    "prompt": "Speed check: SQL COUNT(*) returns?",
    "options": [
      "First row",
      "Number of rows",
      "Sum of a column",
      "Unique values only"
    ],
    "correctIndex": 1,
    "explanation": "COUNT(*) counts rows.",
    "trap": "SUM adds values; COUNT counts."
  },
  {
    "id": "s6-command",
    "mode": "command",
    "topic": "terminal",
    "difficulty": 1,
    "prompt": "Find every TODO in this folder and below. Which command?",
    "options": [
      "grep -rn \"TODO\" .",
      "find TODO .",
      "ls -rn TODO",
      "cat TODO"
    ],
    "correctIndex": 0,
    "explanation": "grep -r searches recursively; -n shows line numbers.",
    "trap": "find locates files, not text inside them."
  },
  {
    "id": "s6-output",
    "mode": "output",
    "topic": "javascript",
    "difficulty": 3,
    "prompt": "What order does this print?",
    "codeBlock": "console.log(\"A\");\nPromise.resolve().then(() => console.log(\"B\"));\nconsole.log(\"C\");",
    "options": [
      "A B C",
      "A C B",
      "B A C",
      "C A B"
    ],
    "correctIndex": 1,
    "explanation": "Sync code runs first; the promise callback waits as a microtask.",
    "trap": "B looks second but runs last."
  },
  {
    "id": "s6-bug",
    "mode": "bug",
    "topic": "python",
    "difficulty": 1,
    "prompt": "Tap the broken line. Goal: add two numbers.",
    "codeBlock": "def add(a, b):\n    return a - b\nprint(add(2, 3))",
    "options": [
      "def add(a, b):",
      "return a - b",
      "print(add(2, 3))",
      "No bug"
    ],
    "correctIndex": 1,
    "explanation": "It subtracts instead of adding. Output would be -1.",
    "trap": "Function name says add; body disagrees."
  },
  {
    "id": "s6-tool",
    "mode": "tool",
    "topic": "database",
    "difficulty": 1,
    "prompt": "Guess the tool: in-memory store used for caching, pub/sub and leaderboards.",
    "options": [
      "PostgreSQL",
      "Redis",
      "Kafka",
      "Elasticsearch"
    ],
    "correctIndex": 1,
    "explanation": "Redis keeps data in memory for speed: cache, pub/sub, sorted sets.",
    "trap": "Kafka streams events; it is not a cache."
  },
  {
    "id": "s6-speed",
    "mode": "speed",
    "topic": "terminal",
    "difficulty": 1,
    "prompt": "Speed check: pwd shows?",
    "options": [
      "Password",
      "Current folder path",
      "Process list",
      "Disk space"
    ],
    "correctIndex": 1,
    "explanation": "pwd prints the working directory you are in.",
    "trap": "It sounds like password. It is not."
  },
  {
    "id": "s7-command",
    "mode": "command",
    "topic": "terminal",
    "difficulty": 1,
    "prompt": "Make deploy.sh runnable as a program. Which command?",
    "options": [
      "chmod +x deploy.sh",
      "run deploy.sh",
      "exec deploy.sh",
      "open deploy.sh"
    ],
    "correctIndex": 0,
    "explanation": "chmod +x adds the execute permission.",
    "trap": "The file existing is not enough; it needs +x."
  },
  {
    "id": "s7-output",
    "mode": "output",
    "topic": "python",
    "difficulty": 1,
    "prompt": "What does this print?",
    "codeBlock": "print({\"a\": 1}.get(\"b\", 42))",
    "options": [
      "None",
      "1",
      "42",
      "KeyError"
    ],
    "correctIndex": 2,
    "explanation": ".get returns the default 42 when the key is missing.",
    "trap": "Direct indexing would crash; .get is safe."
  },
  {
    "id": "s7-bug",
    "mode": "bug",
    "topic": "javascript",
    "difficulty": 1,
    "prompt": "Tap the line that crashes.",
    "codeBlock": "const user = null;\nconsole.log(user.name);",
    "options": [
      "const user = null;",
      "console.log(user.name);",
      "Both lines",
      "Neither line"
    ],
    "correctIndex": 1,
    "explanation": "Reading .name of null throws a TypeError.",
    "trap": "The crash line looks innocent."
  },
  {
    "id": "s7-tool",
    "mode": "tool",
    "topic": "devops",
    "difficulty": 2,
    "prompt": "Guess the tool: orchestrates containers across machines, runs pods.",
    "options": [
      "Docker Compose",
      "Kubernetes",
      "Terraform",
      "Ansible"
    ],
    "correctIndex": 1,
    "explanation": "Kubernetes schedules and heals containers as pods across a cluster.",
    "trap": "Compose runs containers on one machine."
  },
  {
    "id": "s7-speed",
    "mode": "speed",
    "topic": "http",
    "difficulty": 2,
    "prompt": "Speed check: HTTP 301 means?",
    "options": [
      "Temporary redirect",
      "Permanent redirect",
      "Not modified",
      "Moved to cache"
    ],
    "correctIndex": 1,
    "explanation": "301 is the permanent redirect; browsers and search engines remember it.",
    "trap": "302/307 are the temporary ones."
  }
];

export const DAILY_SETS: string[][] = [
  [
    "s1-command",
    "s1-output",
    "s1-bug",
    "s1-tool",
    "s1-speed"
  ],
  [
    "s2-command",
    "s2-output",
    "s2-bug",
    "s2-tool",
    "s2-speed"
  ],
  [
    "s3-command",
    "s3-output",
    "s3-bug",
    "s3-tool",
    "s3-speed"
  ],
  [
    "s4-command",
    "s4-output",
    "s4-bug",
    "s4-tool",
    "s4-speed"
  ],
  [
    "s5-command",
    "s5-output",
    "s5-bug",
    "s5-tool",
    "s5-speed"
  ],
  [
    "s6-command",
    "s6-output",
    "s6-bug",
    "s6-tool",
    "s6-speed"
  ],
  [
    "s7-command",
    "s7-output",
    "s7-bug",
    "s7-tool",
    "s7-speed"
  ]
];
