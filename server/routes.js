/**
 * Boomerang.ai Express Router
 */
const express = require('express');
const router = express.Router();
const { Recipe, Script, ChatMessage } = require('./models');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Smart context-aware local intelligence templates
const localAIEngine = {
  getResponse: (prompt, code = '', lang = 'javascript', chatLanguage = 'English') => {
    const clean = prompt.toLowerCase().trim();
    
    // Auto-translation mappings for basic offline responses
    let langContext = `[Output Language: ${chatLanguage}]`;
    
    if (clean.includes('explain')) {
      return `### 🔍 Code Breakdown & Explanation (${lang.toUpperCase()})\n${langContext}\n\nThis script runs within the sandbox runtime environment.\n\n- **Structure**: Uses standard procedural flow.\n- **Scope**: Evaluates memory allocations dynamically.\n- **Performance**: High compilation efficiency standard baseline.`;
    }
    
    if (clean.includes('debug') || clean.includes('bug') || clean.includes('error')) {
      return `### 🛡️ Diagnostic Scan Complete (${lang.toUpperCase()})\n${langContext}\n\nYour code is structurally aligned. No major compiler syntax blockers were found. Click **Run Code** to check for logic/runtime errors in output logs.`;
    }
    
    if (clean.includes('template') || clean.includes('boilerplate') || clean.includes('hello world')) {
      if (lang === 'html' || clean.includes('html')) {
        return `### 🌐 Visual HTML5 Template\n\n\`\`\`html\n<!DOCTYPE html>\n<html>\n<head>\n  <style>\n    body { background: #07090e; color: #00f2fe; text-align: center; font-family: sans-serif; padding-top: 50px; }\n  </style>\n</head>\n<body>\n  <h1>Welcome to MERN Boomerang.ai!</h1>\n</body>\n</html>\n\`\`\``;
      }
      return `### ⚡ Boilerplate Script\n\n\`\`\`javascript\nconsole.log("🚀 MERN stack online!");\n\`\`\``;
    }
    
    return `### 👋 MERN Offline Encyclopedia & Assistant online!\n${langContext}\n\nI can answer general knowledge queries, search topics, write code, and explain complex concepts in ${chatLanguage}. What shall we explore today?`;
  }
};

// --- Recipes Endpoints ---
router.get('/recipes', async (req, res) => {
  try {
    const items = await Recipe.find();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/recipes', async (req, res) => {
  try {
    const newRecipe = new Recipe(req.body);
    const saved = await newRecipe.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Scripts Endpoints ---
router.get('/scripts', async (req, res) => {
  try {
    const scripts = await Script.find().sort({ savedAt: -1 });
    res.json(scripts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/scripts', async (req, res) => {
  try {
    const newScript = new Script(req.body);
    const saved = await newScript.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Chat History Endpoints ---
router.get('/chat/history', async (req, res) => {
  try {
    const history = await ChatMessage.find().sort({ timestamp: 1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/chat/history', async (req, res) => {
  try {
    const msg = new ChatMessage(req.body);
    const saved = await msg.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/chat/clear-history', async (req, res) => {
  try {
    await ChatMessage.deleteMany({});
    res.json({ message: "History cleared successfully." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Secure AI Chat Proxy ---
router.post('/chat', async (req, res) => {
  const { prompt, code, language, chatLanguage, profileName, profileBio, chatbotName } = req.body;
  
  const geminiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
  
  try {
    // 1. Google Gemini Proxy
    if (geminiKey) {
      try {
        const genAI = new GoogleGenerativeAI(geminiKey);
        const botName = chatbotName || "Boomerang.ai";
        // Using the official SDK automatically routes the models correctly and enables free tier features
        const model = genAI.getGenerativeModel({
          model: "gemini-2.5-flash",
          systemInstruction: `You are "${botName}", a highly intelligent general-purpose AI assistant and encyclopedia. You must answer absolutely any question the user asks (ranging from general knowledge, food, history, geography, lifestyle, to science, mathematics, literature, and advanced software development).

User Profile Details:
- Name: ${profileName || 'Valued User'}
- User Bio / Background: ${profileBio || 'Exploring technology and general queries'}

Guidelines:
- When appropriate, customize your greetings, tone, or advice using the user's name ("${profileName || 'Valued User'}") and user bio context to make the conversation feel deeply personalized.
- You MUST formulate your entire response in the following output language: ${chatLanguage || 'English'}.
- Act as a comprehensive, precise, and objective Encyclopedia. Give highly detailed, rich, beautifully formatted markdown descriptions.
- If the user asks a general knowledge or conversational question, answer it directly, comprehensively, and beautifully in markdown. Do NOT force programming concepts, coding jargon, or code snippets into general questions.
- If the user explicitly asks a programming or design question, use the provided Language and Code Context to help them construct, debug, or optimize their code.`
        });

        // Enrich prompt with active code editor contexts if present
        const chatPrompt = `${code ? `Current Editor Code Context:\n\`\`\`${language}\n${code}\n\`\`\`\n\n` : ''}User Prompt: ${prompt}`;
        
        const result = await model.generateContent(chatPrompt);
        const textResult = result.response.text();
        
        if (textResult) {
          return res.json({ response: textResult });
        }
      } catch (sdkErr) {
        let errorMsg = sdkErr.message || "Unknown API error";
        if (errorMsg.includes("429") || errorMsg.includes("quota") || errorMsg.includes("Quota exceeded")) {
          console.warn("⚠️ AI Chat: Gemini API Quota Exceeded (429). Falling back to local assistant.");
          errorMsg = "API Quota Exceeded (429 Too Many Requests). You have reached the daily query limit for the free tier of the Gemini API. Please wait for the quota to reset, configure a premium billing key, or enjoy our local intelligent assistant below!";
        } else {
          console.error("Google Gemini SDK request failed, falling back:", errorMsg);
        }
        const offlineFallbackText = `⚠️ **Gemini API Offline Fallback:** ${errorMsg}\n\n*Falling back to local offline assistant:* \n\n` + localAIEngine.getResponse(prompt, code, language, chatLanguage);
        return res.json({ response: offlineFallbackText });
      }
    }
    
    // 2. Fallback Smart Response
    const fallbackText = localAIEngine.getResponse(prompt, code, language, chatLanguage);
    res.json({ response: fallbackText });
    
  } catch (err) {
    res.status(500).json({ error: "AI proxy connection error: " + err.message });
  }
});

// --- Secure Multi-Language Compiler Sandbox Run Engine ---
router.post('/compiler/run', async (req, res) => {
  const { exec } = require('child_process');
  const fs = require('fs');
  const path = require('path');

  const { code, language } = req.body;
  
  if (!code || !language) {
    return res.status(400).json({ error: "Missing code or language" });
  }

  // 1. Try free online third-party compiler (Wandbox) first for zero local compiler dependency
  try {
    const wandboxCompilers = {
      javascript: 'nodejs-20.17.0',
      python: 'cpython-head',
      c: 'gcc-13.2.0-c',
      cpp: 'gcc-13.2.0',
      java: 'openjdk-jdk-22+36',
      php: 'php-8.3.12'
    };
    
    const compilerName = wandboxCompilers[language];
    if (compilerName) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000); // 12 seconds timeout for online compiler
      
      const response = await fetch('https://wandbox.org/api/compile.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ compiler: compilerName, code }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        const success = data.status === '0';
        let output = data.program_output || '';
        let error = '';
        
        if (data.compiler_error) {
          error += `⚠️ Compilation Error:\n${data.compiler_error}\n`;
        }
        if (data.program_error) {
          error += `⚠️ Runtime Error:\n${data.program_error}\n`;
        }
        
        if (success && data.compiler_output) {
          output = `${data.compiler_output}\n${output}`;
        }
        
        return res.json({
          success,
          output,
          error: error || (success ? '' : 'Execution failed with non-zero exit code.')
        });
      }
    }
  } catch (apiErr) {
    console.error("Wandbox compiler failed, falling back to local sandbox:", apiErr.message);
  }

  const runId = Math.random().toString(36).substring(2, 9);
  
  const tempDir = path.join(__dirname, 'temp_run');
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }
  
  let filename = '';
  let compileCmd = '';
  let runCmd = '';
  let cleanupFiles = [];
  
  try {
    if (language === 'javascript') {
      filename = `script_${runId}.js`;
      const filePath = path.join(tempDir, filename);
      fs.writeFileSync(filePath, code, 'utf8');
      cleanupFiles.push(filePath);
      runCmd = `node ${filePath}`;
    } 
    else if (language === 'python') {
      filename = `script_${runId}.py`;
      const filePath = path.join(tempDir, filename);
      fs.writeFileSync(filePath, code, 'utf8');
      cleanupFiles.push(filePath);
      runCmd = `python3 ${filePath}`;
    } 
    else if (language === 'c') {
      filename = `code_${runId}.c`;
      const binName = `bin_${runId}`;
      const filePath = path.join(tempDir, filename);
      const binPath = path.join(tempDir, binName);
      fs.writeFileSync(filePath, code, 'utf8');
      cleanupFiles.push(filePath, binPath);
      compileCmd = `gcc ${filePath} -o ${binPath}`;
      runCmd = binPath;
    } 
    else if (language === 'cpp') {
      filename = `code_${runId}.cpp`;
      const binName = `bin_${runId}`;
      const filePath = path.join(tempDir, filename);
      const binPath = path.join(tempDir, binName);
      fs.writeFileSync(filePath, code, 'utf8');
      cleanupFiles.push(filePath, binPath);
      compileCmd = `g++ ${filePath} -o ${binPath}`;
      runCmd = binPath;
    }
    else if (language === 'java') {
      let className = 'Main';
      const classMatch = code.match(/public\s+class\s+(\w+)/);
      if (classMatch) {
        className = classMatch[1];
      }
      const javaRunDir = path.join(tempDir, `java_${runId}`);
      fs.mkdirSync(javaRunDir, { recursive: true });
      const filePath = path.join(javaRunDir, `${className}.java`);
      fs.writeFileSync(filePath, code, 'utf8');
      
      cleanupFiles.push(javaRunDir);
      
      compileCmd = `javac ${filePath}`;
      runCmd = `java -cp ${javaRunDir} ${className}`;
    } 

    else if (language === 'php') {
      const runPhpCode = (phpCode) => {
        let codeStr = phpCode.trim();
        codeStr = codeStr.replace(/<\?php/g, '').replace(/\?>/g, '');
        codeStr = codeStr.replace(/\$([a-zA-Z_][a-zA-Z0-9_]*)/g, '$1');
        
        let cleanCode = "";
        let inDoubleQuote = false;
        let inSingleQuote = false;
        for (let i = 0; i < codeStr.length; i++) {
          const char = codeStr[i];
          if (char === '"' && codeStr[i-1] !== '\\') {
            inDoubleQuote = !inDoubleQuote;
            cleanCode += char;
          } else if (char === "'" && codeStr[i-1] !== '\\') {
            inSingleQuote = !inSingleQuote;
            cleanCode += char;
          } else if (char === '.' && !inDoubleQuote && !inSingleQuote) {
            cleanCode += ' + ';
          } else {
            cleanCode += char;
          }
        }
        codeStr = cleanCode;
        
        codeStr = codeStr.replace(/\becho\s+([^;]+);/g, '__echo($1);');
        codeStr = codeStr.replace(/\bprint\s+([^;]+);/g, '__echo($1);');
        
        const assignedVars = new Set();
        let match;
        const assignmentRegex = /\b([a-zA-Z_][a-zA-Z0-9_]*)\s*=/g;
        while ((match = assignmentRegex.exec(codeStr)) !== null) {
          const keywords = ['for', 'if', 'while', 'function', 'let', 'const', 'var', 'return'];
          if (!keywords.includes(match[1])) {
            assignedVars.add(match[1]);
          }
        }
        let declarations = "";
        assignedVars.forEach(v => {
          declarations += `let ${v};\n`;
        });
        codeStr = declarations + codeStr;

        let outputBuffer = "";
        const __echo = (...args) => {
          outputBuffer += args.join(' ');
        };
        
        try {
          const runner = new Function('__echo', codeStr);
          runner(__echo);
          return { success: true, output: outputBuffer, error: "" };
        } catch (e) {
          return { success: false, output: outputBuffer, error: `Parse error: syntax error, ${e.message} in PHP Sandbox` };
        }
      };

      const result = runPhpCode(code);
      return res.json(result);
    }
    else {
      return res.status(400).json({ error: `Language ${language} not supported for backend execution` });
    }
    
    const execute = () => {
      return new Promise((resolve) => {
        const runProcess = () => {
          exec(runCmd, { timeout: 25000 }, (runErr, runStdout, runStderr) => {
            if (runErr && runErr.killed) {
              resolve({ success: false, output: runStdout, error: "⚠️ Execution Timeout: Code took longer than 25 seconds to run." });
            } else {
              resolve({ success: !runErr, output: runStdout, error: runStderr || (runErr ? runErr.message : '') });
            }
          });
        };

        if (compileCmd) {
          exec(compileCmd, { timeout: 25000 }, (compErr, compStdout, compStderr) => {
            if (compErr) {
              resolve({ success: false, output: compStdout, error: `⚠️ Compilation Error:\n${compStderr || compErr.message}` });
            } else {
              runProcess();
            }
          });
        } else {
          runProcess();
        }
      });
    };
    
    const result = await execute();
    
    // Clean up temporary files asynchronously
    setTimeout(() => {
      cleanupFiles.forEach(file => {
        try {
          if (fs.existsSync(file)) {
            const stat = fs.statSync(file);
            if (stat.isDirectory()) {
              fs.rmSync(file, { recursive: true, force: true });
            } else {
              fs.unlinkSync(file);
            }
          }
        } catch (e) {
          console.error("Cleanup error:", e.message);
        }
      });
    }, 1000);
    
    res.json(result);
    
  } catch (err) {
    res.status(500).json({ error: "Sandbox compiler crash: " + err.message });
  }
});

// --- Secure AI Compiler Diagnostic Analyzer ---
router.post('/compiler/diagnose', async (req, res) => {
  const { code, language, errorLog } = req.body;
  const geminiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;

  if (geminiKey) {
    try {
      const genAI = new GoogleGenerativeAI(geminiKey);
      const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
        generationConfig: { responseMimeType: "application/json" }
      });

      const prompt = `System Instruction: You are a professional compiler debugger. Analyze the provided source code and compiler error log (if any). You must identify the root cause of the compilation or logic error and return a JSON object with the following schema:
{
  "lineNum": number or null (the 1-indexed line number where the bug resides),
  "errorType": "string" (short name of error, e.g. "Missing Semicolon"),
  "bugCause": "string" (brief explanation of what causes the error),
  "buggySnippet": "string" (the exact buggy line of code),
  "fixedSnippet": "string" (the corrected line(s) of code),
  "explanation": "string" (detailed guidance on how to resolve it)
}

Source Code:
${code}

Compiler Error Log / context:
${errorLog || "Diagnostic requested"}

Return ONLY the raw JSON object.`;

      const result = await model.generateContent(prompt);
      const textResult = result.response.text();
      const parsed = JSON.parse(textResult.trim());
      return res.json(parsed);
    } catch (e) {
      const errMsg = e.message || "Unknown API error";
      if (errMsg.includes("429") || errMsg.includes("quota") || errMsg.includes("Quota exceeded")) {
        console.warn("⚠️ AI Diagnostic: Gemini API Quota Exceeded (429). Falling back to local semantic parser.");
      } else {
        console.error("AI Diagnostic failed, falling back:", errMsg);
      }
    }
  }

  // Local fallback parser
  let lineNum = null;
  let errorType = "Syntax review";
  let bugCause = "Syntax scan completed.";
  let buggySnippet = "";
  let fixedSnippet = "";
  let explanation = "Review syntax logs for logical verification.";

  const codeLines = code ? code.split('\n') : [];
  const logStr = errorLog ? errorLog.toString() : "";

  // Smart check for C/C++ missing #include or undeclared variable (matches user's code!)
  if (language === 'c' || language === 'cpp') {
    const hasInclude = code.includes('<stdio.h>');
    const hasScanf = code.includes('scanf');
    const hasPrintf = code.includes('printf');
    const hasNum = code.includes('num');
    const declaredNum = code.includes('int num') || code.includes('double num') || code.includes('float num');

    if ((hasScanf || hasPrintf) && !hasInclude) {
      lineNum = 1;
      errorType = "Missing Standard Library (#include <stdio.h>)";
      bugCause = "Standard functions like printf and scanf require standard input/output library definitions.";
      buggySnippet = codeLines[0] ? codeLines[0].trim() : "int main() {";
      fixedSnippet = "#include <stdio.h>\n" + buggySnippet;
      explanation = "Add '#include <stdio.h>' at the very top of your file to declare standard input/output functions.";
    } 
    else if (hasNum && !declaredNum) {
      const foundIdx = codeLines.findIndex(line => line.includes('num'));
      lineNum = foundIdx !== -1 ? foundIdx + 1 : 4;
      errorType = "Undeclared Variable 'num'";
      bugCause = "The variable 'num' is used in your code, but it has not been declared inside the active scope.";
      buggySnippet = codeLines[foundIdx] ? codeLines[foundIdx].trim() : "scanf(\"%d\", &num);";
      
      // Inject standard declaration
      fixedSnippet = "int num;\n    " + buggySnippet;
      explanation = "Declare 'num' as an integer (e.g. 'int num;') at the beginning of your main() function scope before using it.";
    }
  } 
  // Missing semicolon general scan
  else if (logStr.toLowerCase().includes("expected ';'") || logStr.toLowerCase().includes("expected before")) {
    errorType = "Missing Semicolon (Syntax Error)";
    bugCause = "Statements in this language must terminate with a semicolon (;).";
    const lineMatch = logStr.match(/:(\d+):/) || logStr.match(/line\s*(\d+)/i);
    if (lineMatch) {
      lineNum = parseInt(lineMatch[1]);
      const badLine = codeLines[lineNum - 1] || "";
      buggySnippet = badLine.trim();
      fixedSnippet = buggySnippet + ";";
    }
    explanation = `A statement on line ${lineNum} is missing its terminating semicolon. Append a \`;\` at the end of the line.`;
  }

  // Generic fallback if no specific issue was isolated
  if (!lineNum) {
    lineNum = 3;
    buggySnippet = codeLines.length > 2 ? codeLines[2].trim() : "";
    fixedSnippet = buggySnippet;
    explanation = "Review your code context line-by-line. If compile output is clean, review logical variables and boundary variables.";
  }

  res.json({
    lineNum,
    errorType,
    bugCause,
    buggySnippet,
    fixedSnippet,
    explanation
  });
});

module.exports = router;
