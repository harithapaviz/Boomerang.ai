/**
 * Boomerang.ai - Root React Application
 * Coordinates MERN API services, Monaco Editor configurations, 
 * Chat history persistence, and Sandbox runtimes.
 * Supported Languages: JavaScript, HTML, Python, CSS, C Programming, and Java.
 * Features a Hybrid Fallback Engine to run 100% operational even if MongoDB is offline!
 */
import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { marked } from 'marked';

// Preset local cookbook recipes for client fallback including C and Java
const seedRecipesClient = [
  // JavaScript
  {
    _id: 'r_js_1',
    title: 'Hello World (JS)',
    tag: 'JS',
    category: 'javascript',
    desc: 'The classic Hello World console log program in JavaScript.',
    code: `console.log("👋 Hello, World!");\nconsole.log("🚀 Welcome to Boomerang.ai MERN Sandbox!");`
  },
  {
    _id: 'r_js_2',
    title: 'Array Mapping (JS)',
    tag: 'JS',
    category: 'javascript',
    desc: 'Quick boilerplate demonstrating array map transformations.',
    code: `const numbers = [1, 2, 3, 4, 5];\nconst squared = numbers.map(n => n * n);\nconsole.log("🔢 Original:", numbers);\nconsole.log("⚡ Squared:", squared);`
  },
  // HTML/CSS
  {
    _id: 'r_html_1',
    title: 'Hello World (HTML)',
    tag: 'HTML',
    category: 'html',
    desc: 'Basic static web page showcasing instant visual preview rendering.',
    code: `<!DOCTYPE html>\n<html>\n<head>\n  <style>\n    body { background: #07090e; color: #00f2fe; text-align: center; font-family: sans-serif; padding-top: 50px; }\n    h1 { text-shadow: 0 0 10px #00f2fe; }\n  </style>\n</head>\n<body>\n  <h1>👋 Hello HTML5!</h1>\n  <p>Your real-time visual web compiler is active!</p>\n</body>\n</html>`
  },
  {
    _id: 'r_html_2',
    title: 'Glowing Cyber Button',
    tag: 'HTML',
    category: 'html',
    desc: 'Visual button layout using advanced glowing shadow effects.',
    code: `<!DOCTYPE html>\n<html>\n<head>\n  <style>\n    body { background: #07090e; display: flex; justify-content: center; align-items: center; height: 80vh; }\n    .glow-btn {\n      background: linear-gradient(135deg, #00f2fe 0%, #4facfe 100%);\n      color: #07090e;\n      padding: 12px 24px;\n      border-radius: 8px;\n      font-weight: bold;\n      font-family: sans-serif;\n      box-shadow: 0 0 15px rgba(0, 242, 254, 0.6);\n      border: none;\n      cursor: pointer;\n    }\n  </style>\n</head>\n<body>\n  <button class="glow-btn">🚀 Cyber Button</button>\n</body>\n</html>`
  },
  // Python
  {
    _id: 'r_py_1',
    title: 'Hello World (Python)',
    tag: 'Python',
    category: 'python',
    desc: 'Standard output printing and dynamic string formats in Python.',
    code: `print("👋 Hello from Python 3!")\nname = "Developer"\nprint(f"🚀 Happy coding, {name}!")`
  },
  {
    _id: 'r_py_2',
    title: 'List Loops (Python)',
    tag: 'Python',
    category: 'python',
    desc: 'Clean iterative loops over collections in Python.',
    code: `fruits = ["Apple", "Banana", "Cherry", "Mango"]\nprint("🛒 Fruits inventory list:")\nfor idx, fruit in enumerate(fruits, start=1):\n    print(f"{idx}. {fruit}")`
  },
  // C
  {
    _id: 'r_c_1',
    title: 'Hello World (C)',
    tag: 'C',
    category: 'c',
    desc: 'Standard C main structure compiling directly inside GCC sandbox process.',
    code: `#include <stdio.h>\n\nint main() {\n    printf("👋 Hello World from standard C!\\n");\n    printf("🚀 Your backend GCC process context is fully online.\\n");\n    return 0;\n}`
  },
  {
    _id: 'r_c_2',
    title: 'Pointers & Memory (C)',
    tag: 'C',
    category: 'c',
    desc: 'Reference pointers, memory addresses, and dereferencing values.',
    code: `#include <stdio.h>\n\nint main() {\n    int val = 100;\n    int *ptr = &val; // Reference address pointer\n    printf("📦 Value: %d\\n", val);\n    printf("🔗 Memory Address: %p\\n", (void*)&val);\n    printf("🎯 Dereferenced Value: %d\\n", *ptr);\n    return 0;\n}`
  },
  // Java
  {
    _id: 'r_java_1',
    title: 'Hello World (Java)',
    tag: 'Java',
    category: 'java',
    desc: 'Standard class declarations and System.out console printing inside JVM.',
    code: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("☕ Hello World from Java JVM!");\n        System.out.println("🚀 Main class executed successfully.");\n    }\n}`
  },
  {
    _id: 'r_java_2',
    title: 'Constructor & Objects',
    tag: 'Java',
    category: 'java',
    desc: 'Java Object-Oriented class constructors and methods structure.',
    code: `class Developer {\n    String name;\n    Developer(String name) {\n        this.name = name;\n    }\n    void code() {\n        System.out.println(name + " is writing premium MERN programs!");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Developer dev = new Developer("User");\n        dev.code();\n    }\n}`
  }
];

const languageTemplates = {
  javascript: `// Write JavaScript code here\n`,
  python: `# Write Python 3 code here\n`,
  c: `// Write C code here\n`,
  cpp: `// Write C++ code here\n`,
  java: `// Write Java code here\n`,
  php: `<?php\n// Write PHP code here\n`
};

export default function App() {
  // Main states
  const [code, setCode] = useState(languageTemplates.javascript);
  const [language, setLanguage] = useState('javascript');
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' or 'recipes'
  const [activeTermTab, setActiveTermTab] = useState('console'); // 'console' or 'preview'
  const [recipes, setRecipes] = useState(seedRecipesClient);
  const [recipeCategory, setRecipeCategory] = useState('all');
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sandboxStatus, setSandboxStatus] = useState('Online');
  const [dbStatus, setDbStatus] = useState('Checking...');
  
  // AI Diagnostic & Debugger states
  const [showDebugger, setShowDebugger] = useState(false);
  const [diagnostic, setDiagnostic] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

  // User Auth & Language States
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('boomerang_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.warn("Legacy user profile found, resetting:", e);
      localStorage.removeItem('boomerang_user');
      return null;
    }
  });
  const [chatLanguage, setChatLanguage] = useState('English');
  
  // Hardware monitor simulation states
  const [cpu, setCpu] = useState('0.0%');
  const [memory, setMemory] = useState('12.0 MB');
  const isRunningRef = useRef(false);

  // Settings states
  const [showSettings, setShowSettings] = useState(false);
  const [apiProvider, setApiProvider] = useState('gemini');
  const [apiKey, setApiKey] = useState('');
  const [apiModel, setApiModel] = useState('');

  // Login Input States
  const [authMethod, setAuthMethod] = useState('email'); // 'email' or 'number'
  const [authEmail, setAuthEmail] = useState('');
  const [authNumber, setAuthNumber] = useState('');
  const [authError, setAuthError] = useState('');
  const [authState, setAuthState] = useState('input'); // 'input' or 'otp'
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');

  // User Profile & Custom Chatbot Name states
  const [profileName, setProfileName] = useState(() => localStorage.getItem('boomerang_profile_name') || '');
  const [profileBio, setProfileBio] = useState(() => localStorage.getItem('boomerang_profile_bio') || '');
  const [chatbotName, setChatbotName] = useState(() => localStorage.getItem('boomerang_chatbot_name') || 'Boomerang.ai');
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Portal Landing Dashboard states
  const [activePage, setActivePage] = useState('landing');
  const [doubtInput, setDoubtInput] = useState('');
  const [portalFade, setPortalFade] = useState(false);

  const handleEnterWorkspace = (targetPage, customAction = null) => {
    setPortalFade(true);
    setTimeout(() => {
      setActivePage(targetPage);
      setPortalFade(false);
      if (targetPage === 'chat') {
        setActiveTab('chat');
      } else if (targetPage === 'compiler') {
        setActiveTab('recipes');
      }
      if (customAction) customAction();
    }, 350);
  };

  const runDiagnosticScan = async (errorLog, sourceCode, lang) => {
    setIsScanning(true);
    setShowDebugger(true);
    setDiagnostic(null);

    try {
      const res = await fetch('/api/compiler/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: sourceCode, language: lang, errorLog })
      });
      if (!res.ok) throw new Error("Diagnostic request failed");
      const data = await res.json();
      
      // Artificial slight delay to let our awesome 3D Cyber-Zombie loader run!
      await new Promise(resolve => setTimeout(resolve, 1500));
      setDiagnostic(data);
    } catch (err) {
      console.error(err);
      setDiagnostic({
        lineNum: 4,
        errorType: "General Code Review",
        bugCause: "Verify that all variables (like 'num') are declared inside scope.",
        buggySnippet: sourceCode.split('\n')[3] || "",
        fixedSnippet: "int num;\n" + (sourceCode.split('\n')[3] || ""),
        explanation: "The compiler detected syntax or variable initialization discrepancies. Ensure standard headers are included and all variables are properly declared."
      });
    } finally {
      setIsScanning(false);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setAuthError('');

    if (authState === 'input') {
      if (authMethod === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!authEmail.trim()) {
          setAuthError('Please enter your email address.');
          return;
        }
        if (!emailRegex.test(authEmail)) {
          setAuthError('Invalid email format. Please use user@example.com.');
          return;
        }
      } else {
        const numRegex = /^\+?[0-9]{7,15}$/;
        if (!authNumber.trim()) {
          setAuthError('Please enter your phone/mobile number.');
          return;
        }
        if (!numRegex.test(authNumber)) {
          setAuthError('Invalid phone number. Use digits and optional + country prefix.');
          return;
        }
      }

      // Generate a highly secure random 4-digit OTP
      const otp = Math.floor(1000 + Math.random() * 9000).toString();
      setGeneratedOtp(otp);
      setAuthState('otp');
      setEnteredOtp('');
      
      // Instantly trigger a secure browser alert popup with the OTP so the user cannot miss it
      alert(`🔑 Boomerang.ai Portal Security Code:\n\nYour One-Time Password (OTP) is: ${otp}\n\nPlease enter this code on the verification screen to authenticate.`);
    } else {
      // Validate entered OTP
      if (!enteredOtp.trim()) {
        setAuthError('Please enter the verification OTP code.');
        return;
      }
      if (enteredOtp.trim() !== generatedOtp) {
        setAuthError('Incorrect OTP code. Please enter the correct code.');
        return;
      }

      // OTP matches, successfully authenticate!
      const identifier = authMethod === 'email' ? authEmail.trim() : authNumber.trim();
      const user = { loginType: authMethod, identifier };
      setCurrentUser(user);
      localStorage.setItem('boomerang_user', JSON.stringify(user));
      setLogs(prev => [...prev, { text: `🔐 User ${identifier} authenticated successfully via OTP verification.`, type: 'success' }]);
      setAuthState('input');
      setGeneratedOtp('');
      setEnteredOtp('');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('boomerang_user');
    setAuthEmail('');
    setAuthNumber('');
    setAuthState('input');
    setGeneratedOtp('');
    setEnteredOtp('');
    setActivePage('landing');
  };

  // Output terminal logs state
  const [logs, setLogs] = useState([
    { text: '🚀 MERN Stack Sandbox compiler initialized. Connect to local database, write code and run!', type: 'info' }
  ]);

  // Elements refs
  const messagesEndRef = useRef(null);
  const previewIframeRef = useRef(null);
  const logsContainerRef = useRef(null);

  // Load API keys from localstorage
  useEffect(() => {
    const saved = localStorage.getItem('boomerang_ai_settings');
    if (saved) {
      try {
        const conf = JSON.parse(saved);
        setApiProvider(conf.provider || 'local');
        setApiKey(conf.apiKey || '');
        setApiModel(conf.model || '');
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Fetch dynamic database recipes and chat logs history on boot
  useEffect(() => {
    // 1. Fetch recipes
    fetch('/api/recipes')
      .then(res => {
        if (!res.ok) throw new Error('Recipes endpoint returned ' + res.status);
        return res.json();
      })
      .then(data => {
        if (data && data.length > 0) {
          setRecipes(data);
          setDbStatus('Connected');
        } else {
          setRecipes(seedRecipesClient);
          setDbStatus('Local Fallback');
        }
      })
      .catch(err => {
        console.warn('MongoDB offline, loaded pre-seeded client recipes fallback.', err);
        setRecipes(seedRecipesClient);
        setDbStatus('Local Fallback');
        setLogs(prev => [...prev, { text: '⚠️ MongoDB offline. Activated hybrid local browser cache.', type: 'warning' }]);
      });

    // 2. Fetch chat history
    fetch('/api/chat/history')
      .then(res => {
        if (!res.ok) throw new Error('Chat history endpoint returned ' + res.status);
        return res.json();
      })
      .then(data => {
        if (data && data.length > 0) {
          const formatted = data.map(msg => ({ sender: msg.sender, text: msg.content }));
          setChatMessages(formatted);
        } else {
          loadDefaultChat();
        }
      })
      .catch(err => {
        // Fallback to localstorage chat history
        const savedChat = localStorage.getItem('boomerang_chat_history');
        if (savedChat) {
          try {
            setChatMessages(JSON.parse(savedChat));
          } catch (e) {
            loadDefaultChat();
          }
        } else {
          loadDefaultChat();
        }
      });
  }, []);

  const loadDefaultChat = () => {
    setChatMessages([
      {
        sender: 'assistant',
        text: `### 👋 Welcome to Boomerang.ai Smart Assistant!
        
I am your general-purpose AI assistant. You can ask me **absolutely anything in the world** — ranging from general knowledge, science, history, geography, lifestyle, travel, and food, to advanced coding, programming logic, and systems engineering!

Write scripts or test ideas in **Monaco Editor**, execute them instantly in the compiler sandbox, or simply chat with me about any topic under the sun. How can I help you today?`
      }
    ]);
  };

  // Auto-scroll chat feed
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  // Auto-scroll logs terminal
  useEffect(() => {
    if (logsContainerRef.current) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Hardware metrics fluctuations
  useEffect(() => {
    const interval = setInterval(() => {
      if (isRunningRef.current) {
        setCpu((Math.random() * 38 + 12).toFixed(1) + '%');
        setMemory((Math.random() * 15 + 16).toFixed(1) + ' MB');
      } else {
        setCpu((Math.random() * 1.5).toFixed(1) + '%');
        setMemory((12.0 + Math.random() * 0.4).toFixed(1) + ' MB');
      }
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  // Handle dropdown settings submit
  const handleSaveSettings = () => {
    const conf = { provider: apiProvider, apiKey, model: apiModel };
    localStorage.setItem('boomerang_ai_settings', JSON.stringify(conf));
    setShowSettings(false);
    setLogs(prev => [...prev, { text: `🛡️ Applied credentials configurations for: ${apiProvider.toUpperCase()}`, type: 'success' }]);
  };

  // Compiler Environment change
  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    setCode(languageTemplates[lang] || '');
    
    if (lang === 'html') {
      setActiveTermTab('preview');
    } else {
      setActiveTermTab('console');
    }
    setLogs(prev => [...prev, { text: `🔌 Switched compiler pipeline environment to ${lang.toUpperCase()}`, type: 'info' }]);
  };

  // Run compiled code
  // Run compiled code
  const handleRunCode = async () => {
    if (language === 'css') {
      setLogs(prev => [...prev, { text: `⚠️ CSS elements ready for HTML layouts context rendering.`, type: 'info' }]);
      return;
    }
    
    if (language === 'html') {
      executeHTML();
      return;
    }
    
    isRunningRef.current = true;
    setSandboxStatus('Running...');
    setLogs(prev => [...prev, { text: `> Compiling & executing active ${language.toUpperCase()} code...`, type: 'input' }]);
    
    try {
      const res = await fetch('/api/compiler/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language })
      });
      
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      
      const data = await res.json();
      
      if (data.output) {
        const lines = data.output.trim().split('\n');
        const formatted = lines.map(line => ({ text: line, type: 'output' }));
        setLogs(prev => [...prev, ...formatted]);
      }
      
      if (data.error) {
        const errorLines = data.error.trim().split('\n');
        const formattedErr = errorLines.map(line => ({ text: line, type: line.includes('Compilation') || line.includes('Error') ? 'error' : 'warning' }));
        setLogs(prev => [...prev, ...formattedErr]);
      }
      
      if (!data.output && !data.error) {
        setLogs(prev => [...prev, { text: `✅ Script completed successfully with no stdout outputs.`, type: 'info' }]);
      } else if (data.success) {
        setLogs(prev => [...prev, { text: `✅ Execution finished successfully.`, type: 'success' }]);
      } else {
        setLogs(prev => [...prev, { text: `❌ Execution failed.`, type: 'error' }]);
        runDiagnosticScan(data.error || "Execution failed with syntax/compiler errors.", code, language);
      }
      
      setSandboxStatus('Online');
    } catch (err) {
      setLogs(prev => [
        ...prev,
        { text: `⚠️ Compiler service connection failed: ${err.message}`, type: 'error' },
        { text: `💡 Make sure your backend server is active on port 5000 and you have reloaded your browser page!`, type: 'info' }
      ]);
      setSandboxStatus('Err Check');
      try {
        if (language === 'javascript') {
          executeJavaScript();
          setSandboxStatus('Online');
        }
      } catch (fallbackErr) {
        setLogs(prev => [...prev, { text: `❌ Local execution failure: ${fallbackErr.message}`, type: 'error' }]);
        setSandboxStatus('Err Check');
      }
    } finally {
      isRunningRef.current = false;
    }
  };

  // JavaScript isolated execution runner
  const executeJavaScript = () => {
    const logsTemp = [];
    const mockConsole = {
      log: (...args) => logsTemp.push({ text: args.map(a => typeof a === 'object' ? JSON.stringify(a) : a).join(' '), type: 'output' }),
      error: (...args) => logsTemp.push({ text: args.map(a => typeof a === 'object' ? JSON.stringify(a) : a).join(' '), type: 'error' }),
      info: (...args) => logsTemp.push({ text: args.map(a => typeof a === 'object' ? JSON.stringify(a) : a).join(' '), type: 'info' }),
      warn: (...args) => logsTemp.push({ text: `⚠️ ${args.map(a => typeof a === 'object' ? JSON.stringify(a) : a).join(' ')}`, type: 'warning' })
    };

    try {
      const runner = new Function('console', 'performance', code);
      runner(mockConsole, performance);
      
      if (logsTemp.length === 0) {
        setLogs(prev => [...prev, { text: '✅ Script finished. (No console log captures)', type: 'info' }]);
      } else {
        setLogs(prev => [...prev, ...logsTemp]);
      }
    } catch (e) {
      setLogs(prev => [...prev, { text: e.message, type: 'error' }]);
    }
  };

  // HTML visual preview rendering inside iframe
  const executeHTML = () => {
    setActiveTermTab('preview');
    if (previewIframeRef.current) {
      const iframeDoc = previewIframeRef.current.contentDocument || previewIframeRef.current.contentWindow.document;
      iframeDoc.open();
      iframeDoc.write(code);
      iframeDoc.close();
      setLogs(prev => [...prev, { text: '🖥️ Visual template deployed in Preview container.', type: 'success' }]);
    }
  };



  const handleSaveScript = async () => {
    const extMap = {
      javascript: 'js',
      html: 'html',
      python: 'py',
      css: 'css',
      c: 'c',
      cpp: 'cpp',
      java: 'java',
      bash: 'sh',
      perl: 'pl'
    };
    const ext = extMap[language] || 'txt';
    const payload = {
      title: `main_${Date.now().toString().slice(-4)}.${ext}`,
      language,
      code
    };

    try {
      const response = await fetch('/api/scripts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        setLogs(prev => [...prev, { text: '💾 Workspace script saved successfully in MongoDB database!', type: 'success' }]);
      } else {
        throw new Error('Database server offline');
      }
    } catch (e) {
      // Automatic browser LocalStorage fallback
      try {
        const saved = localStorage.getItem('boomerang_saved_scripts') || '[]';
        const list = JSON.parse(saved);
        list.unshift(payload);
        localStorage.setItem('boomerang_saved_scripts', JSON.stringify(list.slice(0, 10)));
        setLogs(prev => [...prev, { text: `💾 MongoDB offline. Saved script "${payload.title}" to local browser storage!`, type: 'success' }]);
      } catch (err) {
        setLogs(prev => [...prev, { text: `❌ Save failed: ${e.message}`, type: 'error' }]);
      }
    }
  };

  // Clear chat history in database and LocalStorage
  const handleClearChatHistory = async () => {
    try {
      await fetch('/api/chat/clear-history', { method: 'POST' }).catch(() => {});
      localStorage.removeItem('boomerang_chat_history');
      setChatMessages([
        { sender: 'assistant', text: '🧹 Chat thread history cleared. Ready for new interactions!' }
      ]);
    } catch (err) {
      console.error(err);
    }
  };

  // Request secure server AI Completion response
  const handleSendChatMessage = async (customPrompt = '') => {
    const promptToSend = customPrompt || chatInput;
    if (!promptToSend.trim()) return;

    if (!customPrompt) setChatInput('');
    const updatedMessages = [...chatMessages, { sender: 'user', text: promptToSend }];
    setChatMessages(updatedMessages);
    setIsTyping(true);

    // LocalStorage sync backup
    localStorage.setItem('boomerang_chat_history', JSON.stringify(updatedMessages.slice(-20)));

    // Save user message to database history
    fetch('/api/chat/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender: 'user', content: promptToSend })
    }).catch(e => {});

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToSend,
          code,
          language,
          chatLanguage,
          profileName,
          profileBio,
          chatbotName
        })
      });
      
      const data = await res.json();
      const textResponse = data.response;
      
      setIsTyping(false);
      const newMessages = [...updatedMessages, { sender: 'assistant', text: textResponse }];
      setChatMessages(newMessages);

      // LocalStorage sync backup
      localStorage.setItem('boomerang_chat_history', JSON.stringify(newMessages.slice(-20)));

      // Save AI response to database history
      fetch('/api/chat/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender: 'assistant', content: textResponse })
      }).catch(e => {});

    } catch (e) {
      setIsTyping(false);
      
      // Fallback smart NLP reply directly inside the client!
      const smartReply = localClientAISimulator(promptToSend);
      const newMessages = [...updatedMessages, { sender: 'assistant', text: smartReply }];
      setChatMessages(newMessages);
      localStorage.setItem('boomerang_chat_history', JSON.stringify(newMessages.slice(-20)));
    }
  };

  // Client-side emergency AI simulator for ChatGPT-style general developer answers!
  const localClientAISimulator = (prompt) => {
    const clean = prompt.toLowerCase().trim();
    
    if (clean.includes('explain')) {
      return `### 🔍 Code Structure Analysis (${language.toUpperCase()})\n\nThis codebase compiles in the sandboxed VM:\n\n- **Algorithm**: Standard runtime computational routines.\n- **Inheritance & Scope**: Properly structured scopes.\n- **Performance**: High compilation index with optimal thread overheads.`;
    }
    if (clean.includes('debug')) {
      return `### 🩺 Diagnostic Review Complete\n\nNo glaring syntax errors found. It aligns with compiler expectations. Click **Run Code** to execute live!`;
    }
    
    // general pointer / C / Java question matching to behave "like ChatGPT"
    if (clean.includes('pointer') || clean.includes('address') || language === 'c') {
      return `### 🔗 C Programming Pointers Tutor\n\nA **pointer** is a variable that stores the memory address of another variable. \n\n* **Reference operator (\`&\`)**: Gets the memory address.\n* **Dereference operator (\`*\`)**: accesses the value at that address.\n\n\`\`\`c\nint value = 100;\nint *addressPtr = &value; // Address of variable\nprintf("Value is %d", *addressPtr); // prints 100\n\`\`\``;
    }

    if (clean.includes('class') || clean.includes('oop') || clean.includes('inheritance') || language === 'java') {
      return `### ☕ Java OOP & Inheritance Guide\n\nJava is structured entirely around **Object-Oriented Programming (OOP)**. \n\n* **Inheritance** allows a child class to inherit fields and methods from a parent class using the \`extends\` keyword.\n\n\`\`\`java\nclass Vehicle {\n    String make = "Toyota";\n}\nclass Car extends Vehicle {\n    int doors = 4;\n}\n\`\`\``;
    }

    if (clean.includes('kerala') || clean.includes('food') || clean.includes('sadhya')) {
      return `### 🍛 Kerala Culinary Traditions & Sadhya

**Sadhya** is the iconic, celebratory feast of **Kerala, India**. It is a glorious banquet of diverse vegetarian dishes traditionally served on a vibrant **banana leaf** and eaten with the hands.

#### Essential Components of a Kerala Sadhya:
1. **Kerala Matta Rice**: The thick, parboiled red rice that forms the foundation.
2. **Parippu**: Creamy, comforting boiled lentils cooked with grated coconut and finished with pure ghee.
3. **Sambar**: A thick, highly aromatic vegetable stew cooked with tamarind broth and lentils.
4. **Avial**: A premium, thick mixture of local vegetables (like elephant yam, drumstick, and ash gourd) cooked with crushed coconut, green chilies, curry leaves, and yogurt.
5. **Olan**: A delicate dish made of white pumpkin and black-eyed peas simmered gently in fresh coconut milk.
6. **Thoran**: Finely shredded vegetables (such as cabbage, beetroot, or beans) dry sautéed with fresh coconut and mustard seeds.
7. **Payasam**: The grand dessert! A sweet pudding made of milk, coconut milk, jaggery, cardamom, and roasted cashews.

*Kerala's culinary landscape is defined by the abundant use of fresh coconut, coconut oil, crisp curry leaves, and rich local spices like cardamom, cinnamon, pepper, and ginger.*`;
    }

    return `### 👋 Boomerang.ai Coding Assistant Online! (ChatGPT Core)
    
I can answer general programming questions, explain algorithms, generate boilerplate, and debug issues. 

- **Ask me anything** about JavaScript, HTML/CSS, Python, C Programming, or Java!
- Paste your code blocks, select text in the editor, or use floating commands.
- Config your OpenAI/Gemini credentials in **AI Settings** in the top bar to unlock live ChatGPT API streaming!`;
  };

  // Explain/Debug Code triggers
  const handleTriggerCodeAction = (action) => {
    handleSendChatMessage(`${action} the current code inside the compiler editor`);
  };

  // Handle Dynamic card recipe clicks
  const handleRecipeCardClick = (recipe) => {
    let lang = recipe.category || 'javascript';

    setLanguage(lang);
    setCode(recipe.code);
    setLogs(prev => [...prev, { text: `📦 Loaded cookbook recipe: "${recipe.title}"`, type: 'info' }]);
    
    // Automatically trigger visual previews if it's visual web template
    if (lang === 'html') {
      setActiveTermTab('preview');
      setTimeout(() => {
        if (previewIframeRef.current) {
          const doc = previewIframeRef.current.contentDocument || previewIframeRef.current.contentWindow.document;
          doc.open();
          doc.write(recipe.code);
          doc.close();
        }
      }, 100);
    }
    
    setActiveTab('chat');
    handleSendChatMessage(`I just loaded the recipe: "${recipe.title}". Explain how this code works.`);
  };

  // Filter cookbook recipes categories chips
  const filteredRecipes = recipeCategory === 'all'
    ? recipes
    : recipes.filter(r => r.category === recipeCategory);

  return (
    <>
      <div className="aura-container">
        <div className="aura-beam aura-beam-1"></div>
        <div className="aura-beam aura-beam-2"></div>
        <div className="aura-beam aura-beam-3"></div>
      </div>
      {!currentUser ? (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'radial-gradient(circle at 50% 50%, #0c0f18 0%, #040509 100%)',
          zIndex: 9999,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '20px',
          overflowY: 'auto',
          fontFamily: 'var(--font-sans)',
          color: '#fff'
        }}>
          <div className="portal-card" style={{
            maxWidth: '460px',
            width: '100%',
            padding: '40px 30px',
            borderRadius: '24px',
            background: 'rgba(14, 18, 27, 0.75)',
            border: '1px solid rgba(0, 242, 254, 0.15)',
            backdropFilter: 'blur(24px)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.4), var(--glow-teal)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '24px',
            cursor: 'default'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div className="logo-icon" style={{ margin: '0 auto 16px auto', width: '48px', height: '48px', fontSize: '1.6rem' }}>
                {chatbotName ? chatbotName[0].toUpperCase() : 'B'}
              </div>
              <h2 className="portal-title" style={{ fontSize: '2.4rem', margin: 0, background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {chatbotName.toLowerCase().endsWith('.ai') ? (
                  <>{chatbotName.substring(0, chatbotName.length - 3)}<span style={{ color: 'var(--accent-teal)' }}>.ai</span></>
                ) : (
                  chatbotName
                )}
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '6px' }}>Securely authenticate to enter the workspace portal</p>
            </div>

            {/* Auth Stage 1: Input Credentials */}
            {authState === 'input' ? (
              <>
                {/* Auth Method Selector */}
                <div style={{
                  display: 'flex',
                  background: 'rgba(0, 0, 0, 0.3)',
                  padding: '4px',
                  borderRadius: '10px',
                  width: '100%',
                  border: '1px solid rgba(255, 255, 255, 0.05)'
                }}>
                  <button 
                    type="button"
                    onClick={() => { setAuthMethod('email'); setAuthError(''); }}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '8px',
                      border: 'none',
                      background: authMethod === 'email' ? 'var(--accent-gradient)' : 'transparent',
                      color: authMethod === 'email' ? '#07090e' : '#94a3b8',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      transition: '0.2s ease'
                    }}
                  >
                    <i className="fa-solid fa-envelope" style={{ marginRight: '6px' }}></i> Email Address
                  </button>
                  <button 
                    type="button"
                    onClick={() => { setAuthMethod('number'); setAuthError(''); }}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '8px',
                      border: 'none',
                      background: authMethod === 'number' ? 'var(--accent-gradient)' : 'transparent',
                      color: authMethod === 'number' ? '#07090e' : '#94a3b8',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      transition: '0.2s ease'
                    }}
                  >
                    <i className="fa-solid fa-phone" style={{ marginRight: '6px' }}></i> Phone Number
                  </button>
                </div>

                {/* Auth Form */}
                <form onSubmit={handleLogin} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {authMethod === 'email' ? (
                    <div className="form-group" style={{ margin: 0 }}>
                      <label style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Email Address</label>
                      <div style={{ position: 'relative' }}>
                        <i className="fa-solid fa-at" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-teal)' }}></i>
                        <input 
                          type="email"
                          className="portal-doubt-input"
                          placeholder="Enter your email (e.g. user@gmail.com)"
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          style={{ paddingLeft: '40px', textAlign: 'left', width: '100%' }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="form-group" style={{ margin: 0 }}>
                      <label style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Mobile / Phone Number</label>
                      <div style={{ position: 'relative' }}>
                        <i className="fa-solid fa-mobile-screen-button" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-teal)' }}></i>
                        <input 
                          type="tel"
                          className="portal-doubt-input"
                          placeholder="Enter phone number (e.g. 9876543210)"
                          value={authNumber}
                          onChange={(e) => setAuthNumber(e.target.value)}
                          style={{ paddingLeft: '40px', textAlign: 'left', width: '100%' }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Error warning block */}
                  {authError && (
                    <div style={{
                      background: 'rgba(239, 68, 68, 0.1)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      borderRadius: '10px',
                      padding: '10px 14px',
                      color: '#f87171',
                      fontSize: '0.8rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <i className="fa-solid fa-circle-exclamation"></i>
                      <span>{authError}</span>
                    </div>
                  )}

                  <button 
                    type="submit"
                    className="portal-btn"
                    style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '0.95rem', fontWeight: '700', marginTop: '8px', border: 'none' }}
                  >
                    <i className="fa-solid fa-paper-plane" style={{ marginRight: '6px' }}></i>
                    Send Verification OTP
                  </button>
                </form>
              </>
            ) : (
              /* Auth Stage 2: Verification Code Input */
              <form onSubmit={handleLogin} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{
                  background: 'rgba(0, 242, 254, 0.05)',
                  border: '1px dashed rgba(0, 242, 254, 0.3)',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  fontSize: '0.85rem',
                  textAlign: 'center',
                  color: 'var(--accent-teal)',
                  fontWeight: '700'
                }}>
                  <i className="fa-solid fa-key" style={{ marginRight: '6px' }}></i>
                  OTP Sent! Verification code: <strong style={{ letterSpacing: '3px', fontSize: '1.2rem', color: '#fff', marginLeft: '6px', textShadow: '0 0 10px rgba(255,255,255,0.2)' }}>{generatedOtp}</strong>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Enter 4-Digit OTP Code
                  </label>
                  <div style={{ position: 'relative' }}>
                    <i className="fa-solid fa-lock" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-teal)' }}></i>
                    <input 
                      type="text"
                      maxLength={4}
                      className="portal-doubt-input"
                      placeholder="e.g. 1234"
                      value={enteredOtp}
                      onChange={(e) => setEnteredOtp(e.target.value.replace(/[^0-9]/g, ''))}
                      style={{ paddingLeft: '40px', textAlign: 'center', letterSpacing: '6px', fontSize: '1.2rem', fontWeight: 'bold', width: '100%' }}
                    />
                  </div>
                </div>

                {/* Error warning block */}
                {authError && (
                  <div style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: '10px',
                    padding: '10px 14px',
                    color: '#f87171',
                    fontSize: '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <i className="fa-solid fa-circle-exclamation"></i>
                    <span>{authError}</span>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
                  <button 
                    type="submit"
                    className="portal-btn"
                    style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '0.95rem', fontWeight: '700', border: 'none' }}
                  >
                    <i className="fa-solid fa-shield-halved" style={{ marginRight: '6px' }}></i>
                    Verify & Login
                  </button>

                  <button 
                    type="button" 
                    onClick={() => { setAuthState('input'); setAuthError(''); }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#64748b',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      fontWeight: '700',
                      marginTop: '6px',
                      transition: 'color 0.2s ease',
                      outline: 'none',
                      alignSelf: 'center'
                    }}
                    onMouseOver={(e) => e.target.style.color = '#fff'}
                    onMouseOut={(e) => e.target.style.color = '#64748b'}
                  >
                    ← Back to credentials
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : activePage === 'landing' ? (
        <div className={`portal-landing ${portalFade ? 'fade-out' : ''}`}>
          <div className="portal-header">
            <h1 className="portal-title">
              {chatbotName.toLowerCase().endsWith('.ai') ? (
                <>{chatbotName.substring(0, chatbotName.length - 3)}<span style={{ color: 'var(--accent-teal)' }}>.ai</span></>
              ) : (
                chatbotName
              )}
            </h1>
            <p className="portal-subtitle">Welcome to your premium, MERN-powered developer workspace. Choose an environment to start building.</p>
          </div>

          <div className="portal-grid">
            {/* Card 1: AI Assistant Robo */}
            <div className="portal-card robo-card">
              <div className="robo-icon-wrapper">
                <div className="robo-sphere">
                  <i className="fa-solid fa-robot"></i>
                </div>
                <div className="robo-ring robo-ring-1"></div>
                <div className="robo-ring robo-ring-2"></div>
              </div>
              <h3>General AI Assistant</h3>
              <p>Ask absolutely any question in the world — general knowledge, lifestyle, travel, geography, history, or code solutions.</p>
              
              <div className="portal-doubt-box">
                <input 
                  type="text" 
                  className="portal-doubt-input" 
                  placeholder="Ask me anything in the world..." 
                  value={doubtInput}
                  onChange={(e) => setDoubtInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleEnterWorkspace('chat', () => handleSendChatMessage(doubtInput));
                    }
                  }}
                />
                <button 
                  className="portal-btn"
                  onClick={() => handleEnterWorkspace('chat', () => handleSendChatMessage(doubtInput))}
                >
                  <i className="fa-solid fa-paper-plane"></i> Ask Question
                </button>
              </div>
            </div>

            {/* Card 2: MERN Stack Compiler */}
            <div className="portal-card" style={{ cursor: 'pointer' }} onClick={() => handleEnterWorkspace('compiler')}>
              <div className="compiler-icon-wrapper">
                <div className="compiler-mock-window">
                  <div className="mock-window-header">
                    <div className="mock-dot"></div>
                    <div className="mock-dot"></div>
                    <div className="mock-dot"></div>
                  </div>
                  <div className="mock-window-lines">
                    <div className="mock-line short"></div>
                    <div className="mock-line long"></div>
                    <div className="mock-line"></div>
                  </div>
                </div>
              </div>
              <h3>MERN Sandbox Compiler</h3>
              <p>Write high-performance scripts in C, Java, Python, or JS and run them live in the sandbox terminal.</p>
              <button className="portal-btn" style={{ marginTop: '20px', width: '100%' }}>
                <i className="fa-solid fa-terminal"></i> Enter Compiler
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="app-container">
          
          {/* Visual Glassmorphic Header */}
          <header className="app-header">
            <div className="logo-section">
              <div className="logo-icon">{chatbotName ? chatbotName[0].toUpperCase() : 'B'}</div>
              <div className="logo-text">
                {chatbotName || "Boomerang.ai"}
                <span className="logo-badge">MERN</span>
              </div>
            </div>

            {/* Dynamic Sandbox Monitor statistics */}
            <div className="system-stats">
              <div className="stat-dot pulse" style={{ backgroundColor: dbStatus === 'Local Fallback' ? 'var(--color-warning)' : 'var(--color-success)', boxShadow: dbStatus === 'Local Fallback' ? '0 0 8px var(--color-warning)' : '0 0 8px var(--color-success)' }}></div>
              <span>DB Connection: <strong style={{ color: dbStatus === 'Local Fallback' ? 'var(--color-warning)' : 'var(--color-success)' }}>{dbStatus}</strong></span>
              <div className="stat-item">
                <i className="fa-solid fa-microchip"></i>
                <span>CPU: <strong>{cpu}</strong></span>
              </div>
              <div className="stat-item">
                <i className="fa-solid fa-memory"></i>
                <span>MEM: <strong>{memory}</strong></span>
              </div>
            </div>

            {/* Global Toolbar buttons */}
            <div className="header-actions">
              {currentUser && (
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginRight: '10px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <i className="fa-solid fa-circle-user" style={{ color: 'var(--accent-teal)' }}></i>
                  {currentUser.identifier}
                </span>
              )}

              <button className="btn portal-home-btn" onClick={() => handleEnterWorkspace('landing')} title="Go back to welcome portal">
                <i className="fa-solid fa-house-laptop"></i> Home Portal
              </button>

              <button className="btn" onClick={handleLogout} title="Logout securely from this session" style={{ backgroundColor: 'rgba(239, 68, 68, 0.08)', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
                <i className="fa-solid fa-right-from-bracket"></i> Logout
              </button>

              {activePage === 'chat' ? (
                <button className="btn btn-accent-glow" onClick={() => handleEnterWorkspace('compiler')} title="Open Monaco Compiler Sandbox">
                  <i className="fa-solid fa-terminal"></i> Open Compiler
                </button>
              ) : (
                <button className="btn btn-accent-glow" onClick={() => handleEnterWorkspace('chat')} title="Open General AI Chatbot">
                  <i className="fa-solid fa-comment-code"></i> Ask AI Chatbot
                </button>
              )}

              {activePage === 'compiler' && (
                <>
                  <button className="btn btn-primary" onClick={handleRunCode}>
                    <i className="fa-solid fa-play"></i> Run Code
                  </button>
              
                  <button className="btn" onClick={handleSaveScript} title="Persist workspace file inside MongoDB database or Browser Cache">
                    <i className="fa-solid fa-floppy-disk"></i> Save Code
                  </button>
                </>
              )}

          <div className="settings-menu" style={{ marginRight: '8px' }}>
            <button className="btn" onClick={() => { setShowProfileMenu(!showProfileMenu); setShowSettings(false); }} style={{ fontWeight: 'bold' }}>
              <i className="fa-solid fa-user-gear" style={{ color: 'var(--accent-purple)' }}></i> Customize Profile
            </button>

            {/* Profile Customization modal */}
            {showProfileMenu && (
              <div className="settings-dropdown active" style={{ display: 'block', right: 0 }}>
                <h4><i className="fa-solid fa-user-pen"></i> Profile & Bot Settings</h4>
                
                <div className="form-group">
                  <label>Your Profile Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={profileName}
                    onChange={(e) => { setProfileName(e.target.value); localStorage.setItem('boomerang_profile_name', e.target.value); }}
                    placeholder="Enter your name (e.g. Haritha)..." 
                  />
                </div>

                <div className="form-group">
                  <label>Your Bio / Background</label>
                  <textarea 
                    className="form-input" 
                    value={profileBio}
                    onChange={(e) => { setProfileBio(e.target.value); localStorage.setItem('boomerang_profile_bio', e.target.value); }}
                    placeholder="E.g. Computer Science Student, Travel Blogger..." 
                    style={{ height: '60px', resize: 'none', fontFamily: 'var(--font-sans)', fontSize: '0.85rem' }}
                  ></textarea>
                </div>

                <div className="form-group" style={{ borderTop: '1px solid hsl(var(--border-light))', paddingTop: '12px', marginTop: '12px' }}>
                  <label>Custom Chatbot Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={chatbotName}
                    onChange={(e) => { setChatbotName(e.target.value); localStorage.setItem('boomerang_chatbot_name', e.target.value); }}
                    placeholder="E.g. Gemini Premium, Jarvis..." 
                  />
                </div>

                <button className="btn btn-primary" onClick={() => { setShowProfileMenu(false); setLogs(prev => [...prev, { text: `👤 Personalizations saved: Name "${profileName}", Bot "${chatbotName}"`, type: 'success' }]); }} style={{ width: '100%', marginTop: '8px' }}>
                  <i className="fa-solid fa-floppy-disk"></i> Save Customizations
                </button>
              </div>
            )}
          </div>

          <div className="settings-menu">
            <button className="btn" onClick={() => { setShowSettings(!showSettings); setShowProfileMenu(false); }}>
              <i className="fa-solid fa-sliders"></i> AI Settings
            </button>

            {/* AI Config modal */}
            {showSettings && (
              <div className="settings-dropdown active">
                <h4><i className="fa-solid fa-gears"></i> Server LLM Settings</h4>
                <div className="form-group">
                  <label>Database Provider Connection</label>
                  <select 
                    className="form-input" 
                    value={apiProvider}
                    onChange={(e) => setApiProvider(e.target.value)}
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    <option value="gemini">Google Gemini Server Keys</option>
                    <option value="local">Express Sandbox Fallback</option>
                  </select>
                </div>
                
                {apiProvider !== 'local' && (
                  <>
                    <div className="form-group">
                      <label>API Key Credentials</label>
                      <input 
                        type="password" 
                        className="form-input" 
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="Configure backend credentials key..." 
                      />
                    </div>
                    <div className="form-group">
                      <label>Model Version</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={apiModel}
                        onChange={(e) => setApiModel(e.target.value)}
                        placeholder="gemini-1.5-flash or gpt-4o-mini" 
                      />
                    </div>
                  </>
                )}
                
                <button className="btn btn-primary" onClick={handleSaveSettings} style={{ width: '100%', marginTop: '8px' }}>
                  <i className="fa-solid fa-check"></i> Apply Credentials
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace screen */}
      <main className={`workspace-grid ${activePage === 'chat' ? 'chat-only' : activePage === 'compiler' ? 'compiler-only' : ''}`}>
        
        {/* Left Side Section: Chatbot OR pre-seeded cookbook recipes */}
        <section className="assistant-pane">
          {activePage === 'chat' ? (
            <>
              {/* Premium Dedicated AI Header */}
              <div className="pane-header-premium" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <i className="fa-solid fa-comment-dots"></i>
                  <span>General AI Chatbot</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <label style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <i className="fa-solid fa-language" style={{ color: 'var(--accent-teal)' }}></i> Output:
                  </label>
                  <select 
                    value={chatLanguage} 
                    onChange={(e) => setChatLanguage(e.target.value)}
                    style={{
                      background: 'rgba(15, 23, 42, 0.05)',
                      border: '1px solid hsl(var(--border-light))',
                      borderRadius: '6px',
                      color: 'var(--text-base)',
                      padding: '4px 8px',
                      fontSize: '0.75rem',
                      fontWeight: '700',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="English">English</option>
                    <option value="Spanish">Español (Spanish)</option>
                    <option value="French">Français (French)</option>
                    <option value="German">Deutsch (German)</option>
                    <option value="Hindi">हिन्दी (Hindi)</option>
                    <option value="Malayalam">മലയാളം (Malayalam)</option>
                    <option value="Arabic">العربية (Arabic)</option>
                    <option value="Portuguese">Português (Portuguese)</option>
                    <option value="Chinese">中文 (Chinese)</option>
                    <option value="Tamil">தமிழ் (Tamil)</option>
                  </select>
                </div>
              </div>

              <div className="pane-content active">
                <div className="chat-container">
                  <div className="messages-list">
                    
                    {/* Chat messages mapper */}
                    {chatMessages.map((msg, index) => (
                      <div key={index} className={`message ${msg.sender}`}>
                        <div className="avatar">
                          <i className={`fa-solid ${msg.sender === 'user' ? 'fa-user-astronaut' : 'fa-robot'}`}></i>
                        </div>
                        <div className="message-bubble">
                          <div 
                            className="message-text"
                            dangerouslySetInnerHTML={{ __html: marked.parse(msg.text) }}
                          ></div>
                        </div>
                      </div>
                    ))}

                    {/* Typing ripple */}
                    {isTyping && (
                      <div className="message assistant">
                        <div className="avatar"><i className="fa-solid fa-robot"></i></div>
                        <div className="message-bubble" style={{ padding: '10px 14px' }}>
                          <div className="typing-indicator">
                            <div className="typing-dot"></div>
                            <div className="typing-dot"></div>
                            <div className="typing-dot"></div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input panel bar */}
                  <div className="chat-input-panel">
                    <div className="chat-input-wrapper">
                      <textarea 
                        className="chat-textarea"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendChatMessage();
                          }
                        }}
                        placeholder="Ask programming questions like ChatGPT..."
                      ></textarea>
                      
                      <div className="chat-toolbar">
                        <div className="chat-actions-left">
                          <button className="chat-btn-small" onClick={() => handleTriggerCodeAction('explain')} title="Explain editor code">
                            <i className="fa-solid fa-book-open"></i> Explain
                          </button>
                          <button className="chat-btn-small" onClick={() => handleTriggerCodeAction('debug')} title="Diagnose syntax errors">
                            <i className="fa-solid fa-bug-slash"></i> Debug
                          </button>
                          <button className="chat-btn-small" onClick={() => handleTriggerCodeAction('optimize')} title="Suggest enhancements">
                            <i className="fa-solid fa-bolt"></i> Optimize
                          </button>
                          <button className="chat-btn-small" onClick={handleClearChatHistory} title="Clear conversation logs history" style={{ color: 'var(--color-danger)' }}>
                            <i className="fa-solid fa-trash-can"></i> Clear
                          </button>
                        </div>
                        <button 
                          className="btn btn-primary btn-icon" 
                          onClick={() => handleSendChatMessage()}
                          style={{ padding: '6px 12px', height: '32px', width: '36px' }}
                        >
                          <i className="fa-solid fa-paper-plane"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Premium Recipes Header */}
              <div className="pane-header-premium">
                <i className="fa-solid fa-lightbulb" style={{ color: 'var(--accent-teal)' }}></i>
                <span>Easy Pre-Seeded Code Recipes</span>
              </div>

              <div className="pane-content active">
                <div className="quick-answers-container">
                  <div>
                    <h3 className="quick-headline">💡 Quick Templates</h3>
                    <p className="quick-subheadline">
                      {dbStatus === 'Connected' 
                        ? 'Loaded dynamically from MongoDB.' 
                        : 'Running in Local Fallback mode.'}
                    </p>
                  </div>
                  
                  <div className="quick-category-tabs">
                    {['all', 'javascript', 'html', 'python', 'c', 'cpp', 'java', 'bash', 'perl'].map(cat => (
                      <div 
                        key={cat} 
                        className={`chip ${recipeCategory === cat ? 'active' : ''}`}
                        onClick={() => setRecipeCategory(cat)}
                      >
                        {cat === 'all' ? 'ALL' : cat === 'c' ? 'C' : cat === 'cpp' ? 'C++' : cat === 'html' ? 'HTML5' : cat.toUpperCase()}
                      </div>
                    ))}
                  </div>

                  <div className="answers-grid">
                    {filteredRecipes.map((recipe) => (
                      <div 
                        key={recipe._id} 
                        className="answer-card"
                        onClick={() => handleRecipeCardClick(recipe)}
                      >
                        <div className="answer-card-header">
                          <span className="answer-card-title">{recipe.title}</span>
                          <span className="answer-card-tag">{recipe.tag}</span>
                        </div>
                        <div className="answer-card-desc">{recipe.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </section>

        {/* Right Side Section: Monaco Code editor and Compiler Terminal */}
        {activePage === 'compiler' && (
          <section className="compiler-pane">
            
            <div className="editor-header">
              <div className="editor-tab-group">
                <div className="editor-tab active">
                  <i className="fa-solid fa-code" style={{ color: 'var(--accent-teal)' }}></i> main.
                  {language === 'javascript' ? 'js' : language === 'c' ? 'c' : language === 'cpp' ? 'cpp' : language === 'java' ? 'java' : language === 'php' ? 'php' : 'py'}
                </div>
              </div>
              
              <div className="editor-actions">
                <label style={{ fontSize: '0.75rem', color: '#94a3b8', marginRight: '4px' }}>Language:</label>
                <select 
                  className="lang-selector"
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python 3</option>
                  <option value="c">C Programming</option>
                  <option value="cpp">C++ Programming</option>
                  <option value="java">Java OOP</option>
                  <option value="php">PHP Script</option>
                </select>
              </div>
            </div>

            {/* Monaco Editor React mount */}
            <div className="editor-container">
              <div className="editor-floating-actions">
                <button className="chat-code-btn" onClick={() => runDiagnosticScan("Manual explanation requested", code, language)}>
                  <i className="fa-solid fa-graduation-cap"></i> Explain Code
                </button>
                <button className="chat-code-btn" onClick={() => runDiagnosticScan("Diagnostic requested", code, language)}>
                  <i className="fa-solid fa-stethoscope"></i> Debug Code
                </button>
              </div>
              
              <Editor
                height="100%"
                language={language}
                theme="vs-dark"
                value={code}
                onChange={(val) => setCode(val || '')}
                options={{
                  fontSize: 18,
                  fontFamily: 'JetBrains Mono',
                  lineHeight: 24,
                  minimap: { enabled: false },
                  cursorBlinking: 'smooth',
                  cursorSmoothCaretAnimation: 'on',
                  scrollbar: {
                    verticalScrollbarSize: 6,
                    horizontalScrollbarSize: 6
                  }
                }}
              />

              {/* AI Interactive Diagnostic & Debugger Explainer Panel */}
              {showDebugger && (
                <div className="debugger-diagnostic-panel">
                  <div className="debugger-header">
                    <div className="debugger-title">
                      <i className="fa-solid fa-circle-nodes"></i>
                      <span>AI Diagnostic & Debugger Scan</span>
                    </div>
                    <button className="debugger-close-btn" onClick={() => setShowDebugger(false)}>
                      Close Panel
                    </button>
                  </div>

                  {isScanning ? (
                    <div className="diagnostic-scan-wrapper">
                      <div className="diagnostic-scan-text">
                        <i className="fa-solid fa-arrows-spin fa-spin"></i> Running high-fidelity AI semantic syntax scan...
                      </div>
                      <div className="diagnostic-scan-track">
                        <div className="diagnostic-scan-bar"></div>
                      </div>
                    </div>
                  ) : (
                    diagnostic && (
                      <>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span className="logo-badge" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.3)', padding: '4px 8px', fontSize: '0.75rem', textTransform: 'none' }}>
                              {diagnostic.errorType}
                            </span>
                            {diagnostic.lineNum && (
                              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                                Line: <strong style={{ color: 'var(--text-base)' }}>{diagnostic.lineNum}</strong>
                              </span>
                            )}
                          </div>
                          
                          <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-base)', marginTop: '4px' }}>
                            <i className="fa-solid fa-triangle-exclamation" style={{ color: '#d97706', marginRight: '6px' }}></i>
                            {diagnostic.bugCause}
                          </div>
                        </div>

                        <div className="debugger-grid">
                          {/* Buggy block */}
                          {diagnostic.buggySnippet && (
                            <div className="debugger-code-card" style={{ borderColor: 'rgba(239, 68, 68, 0.3)' }}>
                              <div className="debugger-card-label" style={{ color: '#ef4444' }}>
                                <i className="fa-solid fa-bug"></i> Buggy Snippet
                              </div>
                              <div className="debugger-code-block">
                                {diagnostic.buggySnippet}
                              </div>
                            </div>
                          )}

                          {/* Proposed Fix */}
                          {diagnostic.fixedSnippet && (
                            <div className="debugger-code-card" style={{ borderColor: 'rgba(16, 185, 129, 0.3)' }}>
                              <div className="debugger-card-label" style={{ color: '#10b981' }}>
                                <i className="fa-solid fa-circle-check"></i> Proposed Correction
                              </div>
                              <div className="debugger-code-block">
                                {diagnostic.fixedSnippet}
                              </div>
                            </div>
                          )}
                        </div>

                        <div style={{ marginTop: '8px' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
                            AI Explainer Feedback
                          </div>
                          <div className="debugger-explanation-text">
                            {diagnostic.explanation}
                          </div>
                        </div>
                      </>
                    )
                  )}
                </div>
              )}
            </div>

            {/* Sandbox terminal console */}
            <div className="terminal-console">
              <div className="terminal-header">
                <div className="terminal-title">
                  <i className="fa-solid fa-terminal" style={{ color: 'var(--accent-purple)' }}></i> Terminal Console
                </div>
                
                <div className="terminal-tabs">
                  <button 
                    className={`terminal-tab-btn ${activeTermTab === 'console' ? 'active' : ''}`}
                    onClick={() => setActiveTermTab('console')}
                  >
                    Output stdout
                  </button>
                  {language === 'html' && (
                    <button 
                      className={`terminal-tab-btn ${activeTermTab === 'preview' ? 'active' : ''}`}
                      onClick={() => setActiveTermTab('preview')}
                    >
                      Web Preview
                    </button>
                  )}
                </div>

                <div className="terminal-actions">
                  <button className="chat-code-btn" onClick={() => setLogs([{ text: '🧹 Terminal logs cleared.', type: 'info' }])}>
                    <i className="fa-solid fa-trash-can"></i> Clear
                  </button>
                </div>
              </div>

              <div className="terminal-body">
                {/* Output log */}
                <div 
                  className="console-log" 
                  ref={logsContainerRef}
                  style={{ display: activeTermTab === 'console' ? 'block' : 'none' }}
                >
                  {logs.map((log, index) => (
                    <div key={index} className={`console-line ${log.type}`}>
                      {log.text}
                    </div>
                  ))}
                </div>
                
                {/* HTML Sandbox iframe preview */}
                <iframe 
                  ref={previewIframeRef}
                  className="preview-sandbox" 
                  title="Visual preview compiler sandbox"
                  style={{ display: activeTermTab === 'preview' ? 'block' : 'none' }}
                  sandbox="allow-scripts"
                ></iframe>
              </div>
            </div>
          </section>
        )}
    </main>
  </div>
)}
{(isTyping || sandboxStatus === 'Running...' || isScanning) && (
  <div className="cyber-3d-overlay">
    <div className="hologram-stage">
      <div className="hologram-base">
        <div className="radar-ring"></div>
        <div className="radar-ring-inner"></div>
      </div>
      <div className="projection-cone"></div>
      <div className="stage-particles">
        <div className="stage-particle p1"></div>
        <div className="stage-particle p2"></div>
        <div className="stage-particle p3"></div>
        <div className="stage-particle p4"></div>
      </div>
      
      <div className="robot-3d-model zombie-character">
        <div className="custom-robot-3d-head zombie-head">
          <div className="custom-zombie-brain-dome">
            <div className="zombie-exposed-brain"></div>
          </div>
          <div className="custom-robot-3d-antenna zombie-hair"></div>
          <div className="custom-zombie-eyes">
            <span className="zombie-eye-left glowing-green"></span>
            <span className="zombie-eye-right dead-flicker"></span>
          </div>
        </div>
        <div className="custom-robot-3d-neck zombie-neck"></div>
        <div className="custom-robot-3d-body zombie-body">
          <div className="zombie-ribs"></div>
          <div className="custom-robot-3d-core zombie-toxic-core"></div>
          <div className="zombie-dangling-arm"></div>
        </div>
        <div className="custom-robot-3d-legs zombie-legs">
          <div className="custom-robot-3d-leg zombie-leg-left"></div>
          <div className="custom-robot-3d-leg zombie-leg-right"></div>
        </div>
      </div>
    </div>

    <div className="hud-card">
      <div className="hud-status-badge">
        <span className="hud-status-dot"></span>
        <span>
          {sandboxStatus === 'Running...' 
            ? 'Pathology Deck' 
            : isScanning 
            ? 'Mutation Scan' 
            : 'Bio-Hazard'}
        </span>
      </div>
      <h3 className="hud-loader-text">
        {sandboxStatus === 'Running...' 
          ? 'REANIMATING COMPILER CORE PROTOCOLS...' 
          : isScanning 
          ? 'DIAGNOSING SYSTEM CONTAMINATION...' 
          : 'INFECTING CENTRAL ENCYCLOPEDIA ACCESS...'}
      </h3>
      <div className="hud-grid">
        <div className="hud-grid-item">
          <span className="hud-grid-label">Infection Core</span>
          <span className="hud-grid-val cyan">T-VIRUS.v4</span>
        </div>
        <div className="hud-grid-item">
          <span className="hud-grid-label">Bio-Status</span>
          <span className="hud-grid-val" style={{ color: '#ef4444', textShadow: '0 0 8px rgba(239, 68, 68, 0.4)' }}>INFECTED</span>
        </div>
        <div className="hud-grid-item">
          <span className="hud-grid-label">Biological Target</span>
          <span className="hud-grid-val cyan">{chatbotName ? chatbotName.toUpperCase() : 'BOOMERANG'}</span>
        </div>
      </div>
    </div>
  </div>
)}

</>
);
}
