/**
 * Boomerang.ai Express Server Entrypoint
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const routes = require('./routes');
const { Recipe } = require('./models');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/boomerang';

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', routes);

// Serve static assets if in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.send('🌌 Boomerang.ai MERN Sandbox API online.');
  });
}

// Pre-seeded cookbooks recipes data
const seedRecipes = [
  // JavaScript
  {
    title: 'Hello World (JS)',
    tag: 'JS',
    category: 'javascript',
    desc: 'The classic Hello World console log program in JavaScript.',
    code: `console.log("👋 Hello, World!");\nconsole.log("🚀 Welcome to Boomerang.ai MERN Sandbox!");`
  },
  {
    title: 'Array Mapping (JS)',
    tag: 'JS',
    category: 'javascript',
    desc: 'Quick boilerplate demonstrating array map transformations.',
    code: `const numbers = [1, 2, 3, 4, 5];\nconst squared = numbers.map(n => n * n);\nconsole.log("🔢 Original:", numbers);\nconsole.log("⚡ Squared:", squared);`
  },
  // HTML/CSS
  {
    title: 'Hello World (HTML)',
    tag: 'HTML',
    category: 'html',
    desc: 'Basic static web page showcasing instant visual preview rendering.',
    code: `<!DOCTYPE html>\n<html>\n<head>\n  <style>\n    body { background: #07090e; color: #00f2fe; text-align: center; font-family: sans-serif; padding-top: 50px; }\n    h1 { text-shadow: 0 0 10px #00f2fe; }\n  </style>\n</head>\n<body>\n  <h1>👋 Hello HTML5!</h1>\n  <p>Your real-time visual web compiler is active!</p>\n</body>\n</html>`
  },
  {
    title: 'Glowing Cyber Button',
    tag: 'HTML',
    category: 'html',
    desc: 'Visual button layout using advanced glowing shadow effects.',
    code: `<!DOCTYPE html>\n<html>\n<head>\n  <style>\n    body { background: #07090e; display: flex; justify-content: center; align-items: center; height: 80vh; }\n    .glow-btn {\n      background: linear-gradient(135deg, #00f2fe 0%, #4facfe 100%);\n      color: #07090e;\n      padding: 12px 24px;\n      border-radius: 8px;\n      font-weight: bold;\n      font-family: sans-serif;\n      box-shadow: 0 0 15px rgba(0, 242, 254, 0.6);\n      border: none;\n      cursor: pointer;\n    }\n  </style>\n</head>\n<body>\n  <button class="glow-btn">🚀 Cyber Button</button>\n</body>\n</html>`
  },
  // Python
  {
    title: 'Hello World (Python)',
    tag: 'Python',
    category: 'python',
    desc: 'Standard output printing and dynamic string formats in Python.',
    code: `print("👋 Hello from Python 3!")\nname = "Developer"\nprint(f"🚀 Happy coding, {name}!")`
  },
  {
    title: 'List Loops (Python)',
    tag: 'Python',
    category: 'python',
    desc: 'Clean iterative loops over collections in Python.',
    code: `fruits = ["Apple", "Banana", "Cherry", "Mango"]\nprint("🛒 Fruits inventory list:")\nfor idx, fruit in enumerate(fruits, start=1):\n    print(f"{idx}. {fruit}")`
  },
  // C
  {
    title: 'Hello World (C)',
    tag: 'C',
    category: 'c',
    desc: 'Standard C main structure compiling directly inside GCC sandbox process.',
    code: `#include <stdio.h>\n\nint main() {\n    printf("👋 Hello World from standard C!\\n");\n    printf("🚀 Your backend GCC process context is fully online.\\n");\n    return 0;\n}`
  },
  {
    title: 'Pointers & Memory (C)',
    tag: 'C',
    category: 'c',
    desc: 'Reference pointers, memory addresses, and dereferencing values.',
    code: `#include <stdio.h>\n\nint main() {\n    int val = 100;\n    int *ptr = &val; // Reference address pointer\n    printf("📦 Value: %d\\n", val);\n    printf("🔗 Memory Address: %p\\n", (void*)&val);\n    printf("🎯 Dereferenced Value: %d\\n", *ptr);\n    return 0;\n}`
  },
  // Java
  {
    title: 'Hello World (Java)',
    tag: 'Java',
    category: 'java',
    desc: 'Standard class declarations and System.out console printing inside JVM.',
    code: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("☕ Hello World from Java JVM!");\n        System.out.println("🚀 Main class executed successfully.");\n    }\n}`
  },
  {
    title: 'Constructor & Objects',
    tag: 'Java',
    category: 'java',
    desc: 'Java Object-Oriented class constructors and methods structure.',
    code: `class Developer {\n    String name;\n    Developer(String name) {\n        this.name = name;\n    }\n    void code() {\n        System.out.println(name + " is writing premium MERN programs!");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Developer dev = new Developer("User");\n        dev.code();\n    }\n}`
  }
];

// Seed dynamic databases
async function dbSeeder() {
  try {
    // Drop old collection to refresh recipes for language tags
    await Recipe.deleteMany({});
    await Recipe.insertMany(seedRecipes);
    console.log('🚀 Seeded default cookbook recipes successfully into MongoDB!');
  } catch (err) {
    console.error('❌ Failed database seeds process:', err.message);
  }
}

// Database Connection & Server Boot
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('🔌 Established MongoDB connection at ' + MONGODB_URI);
    dbSeeder();
    app.listen(PORT, () => {
      console.log(`🌌 Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed: ' + err.message);
    console.log('⚠️ Running in server-only local fallback mode.');
    app.listen(PORT, () => {
      console.log(`🌌 Server running on port ${PORT} (Database Offline)`);
    });
  });
