import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import {
  BookOpen,
  HelpCircle,
  Upload,
  Image as ImageIcon,
  Loader2,
  Trash2,
  Sparkles,
  MessageSquare,
  History,
  BrainCircuit,
  ArrowRight,
  Calculator,
  Compass,
  FileText,
  User,
  GraduationCap,
  Copy,
  Check,
  Send,
  Plus,
  Bookmark,
  Share2,
  Terminal,
  TrendingUp,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Square,
  PenTool,
  Eraser,
  RotateCcw,
  Sparkle,
  Flame,
  Award,
  Clock,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  BookMarked,
  Layers,
} from "lucide-react";
import { SolvedSession, ChatMessage, SubjectType, TutorModeType, SubjectConfig, TutorModeConfig } from "./types";

const SUBJECTS: SubjectConfig[] = [
  {
    id: "Math",
    name: "Mathematics",
    iconName: "Calculator",
    colorClass: "text-amber-600 bg-amber-50 hover:bg-amber-100 dark:text-amber-400 dark:bg-amber-950/30",
    bgLight: "bg-amber-50/50",
    borderClass: "border-amber-200/60 dark:border-amber-900/30 dark:hover:border-amber-700",
    placeholderText: "e.g., Solve 3x + 5 = 20, or find the derivative of sin(x)*cos(x)",
  },
  {
    id: "Science",
    name: "Physics / General Science",
    iconName: "Compass",
    colorClass: "text-blue-600 bg-blue-50 hover:bg-blue-100 dark:text-blue-400 dark:bg-blue-950/30",
    bgLight: "bg-blue-50/50",
    borderClass: "border-blue-200/60 dark:border-blue-900/30 dark:hover:border-blue-700",
    placeholderText: "e.g., Explain Newton's Second Law of Motion or calculate the speed of a falling object.",
  },
  {
    id: "Chemistry",
    name: "Chemistry",
    iconName: "BrainCircuit",
    colorClass: "text-emerald-600 bg-emerald-50 hover:bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-950/30",
    bgLight: "bg-emerald-50/50",
    borderClass: "border-emerald-200/60 dark:border-emerald-900/30 dark:hover:border-emerald-700",
    placeholderText: "e.g., Balance this equation: H2 + O2 = H2O, or explain covalent bonding.",
  },
  {
    id: "Coding",
    name: "Coding & Computer Science",
    iconName: "Terminal",
    colorClass: "text-purple-600 bg-purple-50 hover:bg-purple-100 dark:text-purple-400 dark:bg-purple-950/30",
    bgLight: "bg-purple-50/50",
    borderClass: "border-purple-200/60 dark:border-purple-900/30 dark:hover:border-purple-700",
    placeholderText: "e.g., Explain binary search trees, or write a Python factorial function.",
  },
  {
    id: "Economics",
    name: "Economics & Finance",
    iconName: "TrendingUp",
    colorClass: "text-cyan-600 bg-cyan-50 hover:bg-cyan-100 dark:text-cyan-400 dark:bg-cyan-950/30",
    bgLight: "bg-cyan-50/50",
    borderClass: "border-cyan-200/60 dark:border-cyan-900/30 dark:hover:border-cyan-700",
    placeholderText: "e.g., Explain supply and demand, or calculate future value of compound interest.",
  },
  {
    id: "History",
    name: "History",
    iconName: "BookOpen",
    colorClass: "text-red-600 bg-red-50 hover:bg-red-100 dark:text-red-400 dark:bg-red-950/30",
    bgLight: "bg-red-50/50",
    borderClass: "border-red-200/60 dark:border-red-900/30 dark:hover:border-red-700",
    placeholderText: "e.g., What were the main causes of the French Revolution in 1789?",
  },
  {
    id: "Literature",
    name: "Literature & Essay",
    iconName: "FileText",
    colorClass: "text-violet-600 bg-violet-50 hover:bg-violet-100 dark:text-violet-400 dark:bg-violet-950/30",
    bgLight: "bg-violet-50/50",
    borderClass: "border-violet-200/60 dark:border-violet-900/30 dark:hover:border-violet-700",
    placeholderText: "e.g., Analyze the metaphor of the green light in F. Scott Fitzgerald's The Great Gatsby.",
  },
  {
    id: "General",
    name: "Other Subjects",
    iconName: "HelpCircle",
    colorClass: "text-slate-600 bg-slate-50 hover:bg-slate-100 dark:text-slate-400 dark:bg-slate-950/30",
    bgLight: "bg-slate-50/50",
    borderClass: "border-slate-200/60 dark:border-slate-900/30 dark:hover:border-slate-700",
    placeholderText: "e.g., Translate this sentence into Spanish, or describe macroeconomic elasticity.",
  },
];

const TUTOR_MODES: TutorModeConfig[] = [
  {
    id: "step-by-step",
    name: "Step-by-Step Explainer",
    description: "Detailed walkthrough of the concept with theory explanations.",
    iconName: "GraduationCap",
    badgeColor: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
  },
  {
    id: "socratic",
    name: "Socratic Method",
    description: "Guides you with questions/hints to solve the problem yourself.",
    iconName: "BrainCircuit",
    badgeColor: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  },
  {
    id: "practice",
    name: "Practice & Apply Mode",
    description: "Solves your problem, then creates similar self-test questions.",
    iconName: "BookOpen",
    badgeColor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  },
  {
    id: "direct",
    name: "Direct Answers Only",
    description: "Instant final answer and concise mathematical/logical proof.",
    iconName: "Calculator",
    badgeColor: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
  },
];

const CHEAT_SHEETS: Record<string, { title: string; code: string }[]> = {
  Math: [
    { title: "Quadratic Formula", code: "x = (-b ± √(b² - 4ac)) / (2a)" },
    { title: "Pythagorean Theorem", code: "a² + b² = c²" },
    { title: "Euler's Identity", code: "e^(iπ) + 1 = 0" },
    { title: "Power Rule Derivative", code: "d/dx(xⁿ) = n·xⁿ⁻¹" },
    { title: "Area of Circle", code: "Area = π·r²" },
  ],
  Science: [
    { title: "Force Equation", code: "F = m · a" },
    { title: "Einstein Relativity", code: "E = m · c²" },
    { title: "Wave Velocity", code: "v = f · λ" },
    { title: "Gravity Force", code: "F = G · (m₁·m₂)/d²" },
    { title: "Ohm's Law", code: "V = I · R" },
  ],
  Chemistry: [
    { title: "Ideal Gas Law", code: "P·V = n·R·T" },
    { title: "Molarity Unit", code: "Molarity = moles solute / liters solution" },
    { title: "pH Logarithm", code: "pH = -log[H⁺]" },
    { title: "Gas constant (R)", code: "R = 0.0821 L·atm/(mol·K)" },
  ],
  Coding: [
    { title: "Binary Search", code: "def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if arr[mid] == target: return mid\n        elif arr[mid] < target: low = mid + 1\n        else: high = mid - 1\n    return -1" },
    { title: "React State Hook", code: "const [value, setValue] = useState(initial);" },
    { title: "SQL Read Query", code: "SELECT * FROM users WHERE active = 1 ORDER BY score DESC;" },
    { title: "Python Factorial", code: "def fib(n):\n    return n if n <= 1 else fib(n-1) + fib(n-2)" },
  ],
  Economics: [
    { title: "GPD Formula", code: "GDP = Consume(C) + Invest(I) + Govt(G) + Nets(X - M)" },
    { title: "Price Elasticity", code: "Elasticity = % change in Q_d / % change in P" },
    { title: "Compound Interest", code: "A = P · (1 + r/n)^(n·t)" },
    { title: "Inflation Calculation", code: "Rate = ((CPI_t - CPI_t-1) / CPI_t-1) · 100" },
  ],
  History: [
    { title: "French Revolution Causes", code: "Estates unequal taxation, fiscal crisis, Enlightenment ideals, bread shortages." },
    { title: "World War I Spark", code: "Assassination of Archduke Franz Ferdinand in Sarajevo (June 1914)." },
  ],
  Literature: [
    { title: "Macbeth Core Themes", code: "Corrupting nature of unchecked ambition, fate vs free-will, appearance vs reality." },
    { title: "The Great Gatsby Symbols", code: "Green light (symbol of hope and dreams), valley of ashes (industrial waste & inequality)." },
  ],
  General: [
    { title: "Spanish Query", code: "Translate into Spanish: '[English Sentence]'" },
    { title: "Summarize Text", code: "Summarize this theoretical passage in 3 bullet points: [Passage]" },
  ],
};

export default function App() {
  // Application State
  const [textPrompt, setTextPrompt] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<SubjectType>("General");
  const [selectedTutorMode, setSelectedTutorMode] = useState<TutorModeType>("step-by-step");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>("image/jpeg");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // Advanced feature views
  const [activeInteractiveTab, setActiveInteractiveTab] = useState<"scribble" | "cheatsheet" | "pomodoro">("scribble");

  // Dynamic Chat Follow-up State
  const [chatInput, setChatInput] = useState<string>("");
  const [chatLoading, setChatLoading] = useState<boolean>(false);

  // Saved Journal / Local Persistence State
  const [sessions, setSessions] = useState<SolvedSession[]>([]);
  const [activeSession, setActiveSession] = useState<SolvedSession | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  // AI TTS Voice Narrator State
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [narrationSpeed, setNarrationSpeed] = useState<number>(1);

  // Study Streak & Level Badge State
  const [streakDays, setStreakDays] = useState<number>(3); // Initial gamification streak

  // Pomodoro Focus clockState
  const [pomoTime, setPomoTime] = useState<number>(25 * 60);
  const [pomoActive, setPomoActive] = useState<boolean>(false);
  const [pomoMode, setPomoMode] = useState<"focus" | "break">("focus");

  // Studied Review Flashcards State
  const [flashcards, setFlashcards] = useState<{ question: string; answer: string }[]>([]);
  const [flashcardLoading, setFlashcardLoading] = useState<boolean>(false);
  const [flashcardError, setFlashcardError] = useState<string | null>(null);
  const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
  const [cardFlipped, setCardFlipped] = useState<boolean>(false);

  // Whiteboard drawing canvas states
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [canvasStrokeColor, setCanvasStrokeColor] = useState<string>("#4F46E5"); // Indigo
  const [canvasStrokeWidth, setCanvasStrokeWidth] = useState<number>(4);
  const [whiteboardTool, setWhiteboardTool] = useState<"pencil" | "eraser">("pencil");

  // Refs for auto scrolling in chat
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize Canvas background to solid white on mount / change to ensure jpeg/png conversion works perfectly
  useEffect(() => {
    initCanvas();
  }, [activeInteractiveTab]);

  const initCanvas = () => {
    if (activeInteractiveTab !== "scribble") return;
    setTimeout(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }, 50);
  };

  // Hydrate Sessions & Streak from localStorage on load
  useEffect(() => {
    try {
      const stored = localStorage.getItem("ai_homework_sessions_v2");
      if (stored) {
        const parsed: SolvedSession[] = JSON.parse(stored);
        setSessions(parsed);
        if (parsed.length > 0) {
          setActiveSession(parsed[0]);
        }
      }
      
      const storedStreak = localStorage.getItem("ai_homework_streak_v2");
      if (storedStreak) {
        setStreakDays(parseInt(storedStreak, 10));
      } else {
        localStorage.setItem("ai_homework_streak_v2", "3");
      }
    } catch (e) {
      console.error("Error reading localStorage:", e);
    }
  }, []);

  // Save Sessions & Streak
  const saveSessionsToLocal = (updatedSessions: SolvedSession[]) => {
    setSessions(updatedSessions);
    try {
      localStorage.setItem("ai_homework_sessions_v2", JSON.stringify(updatedSessions));
    } catch (e) {
      console.error("Error saving to localStorage:", e);
    }
  };

  const handleIncrementStreak = () => {
    const nextVal = streakDays + 1;
    setStreakDays(nextVal);
    try {
      localStorage.setItem("ai_homework_streak_v2", nextVal.toString());
    } catch (e) {
      console.error(e);
    }
  };

  // Canvas Drawing Handlers
  const handleStartDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x = 0;
    let y = 0;

    if ("touches" in e) {
      if (e.touches.length === 0) return;
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = whiteboardTool === "eraser" ? "#FFFFFF" : canvasStrokeColor;
    ctx.lineWidth = whiteboardTool === "eraser" ? canvasStrokeWidth * 3 : canvasStrokeWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    setIsDrawing(true);
  };

  const handleDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    if (e.cancelable) e.preventDefault(); // Stop touch scroll jittering

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x = 0;
    let y = 0;

    if ("touches" in e) {
      if (e.touches.length === 0) return;
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleStopDraw = () => {
    setIsDrawing(false);
  };

  const handleClearWhiteboard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleAttachScribble = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    setImagePreview(dataUrl);
    setImageMimeType("image/jpeg");
    setErrorMsg(null);
    alert("🎨 Scribble drawing attached to your Homework Workspace! Click Solve below to submit it to the tutor.");
  };

  // Speech TTS Narrator Handlers
  const handleTTSPlay = () => {
    if (!activeSession) return;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }

    // Clean markdown and mathematical symbols for elegant pronunciation
    let rawText = activeSession.solution;
    let spokenText = rawText
      .replace(/\$\$/g, "")
      .replace(/\$/g, "")
      .replace(/\\text\{([^}]+)\}/g, "$1")
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "$1 over $2")
      .replace(/#/g, "")
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/<details>[\s\S]*?<\/details>/g, "") // Strip practice details block so it doesn't spell tags
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // Strip markdown urls
      .trim();

    // Max char limit to prevent crash/hang spikes
    spokenText = spokenText.slice(0, 2200);

    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.rate = narrationSpeed;
    utterance.volume = 1;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleTTSStop = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  // Pomodoro Timer Logic
  useEffect(() => {
    let interval: any = null;
    if (pomoActive && pomoTime > 0) {
      interval = setInterval(() => {
        setPomoTime((t) => t - 1);
      }, 1000);
    } else if (pomoTime === 0) {
      setPomoActive(false);
      handleFinishPomo();
    }
    return () => clearInterval(interval);
  }, [pomoActive, pomoTime]);

  const handleFinishPomo = () => {
    // Narrate text alert
    try {
      const alertUtterance = new SpeechSynthesisUtterance(
        pomoMode === "focus"
          ? "Study Pomodoro focus round accomplished! Exceptional job! Rest for five minutes before your next homework sprint."
          : "Break period over! Time to focus on your studies."
      );
      window.speechSynthesis.speak(alertUtterance);
    } catch (e) {
      console.warn(e);
    }

    if (pomoMode === "focus") {
      alert("🍅 Focus Finished! Excellent streak! Take a 5 minute break.");
      setPomoMode("break");
      setPomoTime(5 * 60);
    } else {
      alert("🎒 Break Over! Let's solve more assignments.");
      setPomoMode("focus");
      setPomoTime(25 * 60);
    }
  };

  const handleTogglePomo = () => {
    setPomoActive(!pomoActive);
  };

  const handleResetPomo = () => {
    setPomoActive(false);
    setPomoMode("focus");
    setPomoTime(25 * 60);
  };

  const formatPomoDisplay = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  // AI Exam Study Flashcard generation
  const handleGenerateFlashcards = async () => {
    if (!activeSession) return;
    setFlashcardLoading(true);
    setFlashcardError(null);
    setFlashcards([]);
    setCurrentCardIndex(0);
    setCardFlipped(false);

    try {
      const response = await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          solution: activeSession.solution,
          subject: activeSession.subject,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || "Failed to create study cards.");
      }

      setFlashcards(data.flashcards || []);
    } catch (err: any) {
      console.error(err);
      setFlashcardError(err.message || "Could not spin flashcard deck. Please try again.");
      // Fallback static educational cards so the offline sandbox works
      const defaultCards = [
        { question: "1. Core Objective", answer: "Identify coordinates, constant rates, or standard given parameters." },
        { question: "2. Key Mathematical Equation", answer: "Recall core equations like laws, principles, or rules." },
        { question: "3. Verification Step", answer: "Ensure units balance and values reconcile logically." },
      ];
      setFlashcards(defaultCards);
    } finally {
      setFlashcardLoading(false);
    }
  };

  // Quick Insertion of Formulas from Cheat Sheets
  const handleInsertFormulaStr = (formulaCode: string) => {
    setTextPrompt((p) => p + (p ? " " : "") + formulaCode);
    alert(`✨ Formula inserted into your Workspace! Scroll down to edit.`);
  };

  // Scroll to bottom of follow-up chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeSession?.chatHistory, chatLoading]);

  // Handle Drag & Drop logic
  const [dragOver, setDragOver] = useState(false);
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };
  const handleDragLeave = () => {
    setDragOver(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  // File to Base64 conversions for Preview & Upload
  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Only image files are supported for homework reading.");
      return;
    }
    setImageMimeType(file.type);
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setImagePreview(e.target.result as string);
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Main Solver Request
  const handleSolveHomework = async () => {
    if (!textPrompt.trim() && !imagePreview) {
      setErrorMsg("Please type a question, formula, or upload/scribble a photo of your assignment.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textPrompt,
          image: imagePreview,
          mimeType: imageMimeType,
          subject: selectedSubject,
          tutorMode: selectedTutorMode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "An error occurred while generating solution.");
      }

      // Format elegant heading for title matching
      const extractedTitle = textPrompt.trim()
        ? textPrompt.slice(0, 48) + (textPrompt.length > 48 ? "..." : "")
        : `${selectedSubject} Image Capture`;

      const newSession: SolvedSession = {
        id: "session_" + Date.now(),
        title: extractedTitle,
        prompt: textPrompt,
        image: imagePreview || "",
        subject: selectedSubject,
        tutorMode: selectedTutorMode,
        solution: data.solution,
        chatHistory: [],
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      const updated = [newSession, ...sessions];
      saveSessionsToLocal(updated);
      setActiveSession(newSession);

      // Increment gaming streak!
      handleIncrementStreak();

      // Clear input form
      setTextPrompt("");
      setImagePreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to reach server. Please ensure your setup instructions are followed.");
    } finally {
      setLoading(false);
    }
  };

  // Follow-up Chat Message Stream
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeSession || chatLoading) return;

    const userMsg: ChatMessage = {
      id: "msg_" + Date.now(),
      role: "user",
      content: chatInput,
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    };

    // Reactively update current chat state
    const currentSession = { ...activeSession };
    const updatedHistory = [...currentSession.chatHistory, userMsg];
    currentSession.chatHistory = updatedHistory;

    setActiveSession(currentSession);
    setChatInput("");
    setChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedHistory,
          subject: currentSession.subject,
          tutorMode: currentSession.tutorMode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Failed to generate chat follow-up response.");
      }

      const assistantMsg: ChatMessage = {
        id: "msg_bot_" + Date.now(),
        role: "assistant",
        content: data.response,
        timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      };

      const finalHistory = [...updatedHistory, assistantMsg];

      // Update the session inside master state
      const finalSession = { ...currentSession, chatHistory: finalHistory };
      const updatedSessions = sessions.map((s) => (s.id === finalSession.id ? finalSession : s));

      saveSessionsToLocal(updatedSessions);
      setActiveSession(finalSession);
    } catch (err: any) {
      setErrorMsg(`Chat error: ${err.message || "Unable to send message to tutor."}`);
    } finally {
      setChatLoading(false);
    }
  };

  // Delete a session
  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = sessions.filter((s) => s.id !== id);
    saveSessionsToLocal(filtered);
    if (activeSession?.id === id) {
      setActiveSession(filtered.length > 0 ? filtered[0] : null);
    }
  };

  // Load predetermined sample questions to play around
  const handleLoadSample = (sampleText: string, subject: SubjectType) => {
    setTextPrompt(sampleText);
    setSelectedSubject(subject);
  };

  const activeSubjectData = SUBJECTS.find((s) => s.id === selectedSubject) || SUBJECTS[7];

  // Gaming badge definitions based on streakDAYS value
  const getStreakRank = (streak: number) => {
    if (streak >= 15) return { name: "AI Study Sage", color: "bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-100" };
    if (streak >= 10) return { name: "Academic Overlord", color: "bg-cyan-600 text-white border-cyan-500 shadow-md shadow-cyan-100" };
    if (streak >= 6) return { name: "Honor Roll Scholar", color: "bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-100" };
    return { name: "Rising Scholar", color: "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-100" };
  };

  const badgeObj = getStreakRank(streakDays);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* Premium Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm px-4 py-3.5 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white p-2.5 rounded-xl shadow-md cursor-pointer hover:rotate-12 transition duration-200">
              <GraduationCap className="h-6 w-6" id="logo-icon" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display font-extrabold text-xl md:text-2xl text-slate-800 tracking-tight">
                  AI Homework Solver & Tutor
                </h1>
                <span className="bg-indigo-50 text-indigo-700 text-xs px-2.5 py-0.5 rounded-full font-semibold border border-indigo-100">
                  Multiverse Subject Solver v3.6
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Cognitive neural step solver, drawing workbench & revision study lounge
              </p>
            </div>
          </div>

          {/* Leaderboard Streaks / Badge */}
          <div className="flex items-center justify-start sm:justify-end gap-3 flex-wrap">
            {/* Gamification Level badge */}
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold leading-none select-none ${badgeObj.color}`}>
              <Award className="h-4 w-4 shrink-0" />
              <span>{badgeObj.name}</span>
            </div>

            {/* Streak count indicator */}
            <div className="flex items-center gap-1.5 bg-rose-50 text-rose-700 border border-rose-100 px-3 py-1.5 rounded-lg text-xs font-bold shadow-xs">
              <Flame className="h-4 w-4 text-rose-500 fill-rose-500 animate-pulse" />
              <span>{streakDays} Day Study Streak</span>
            </div>

            <button
              onClick={() => setSidebarOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 rounded-lg shadow-sm transition"
              id="btn-journal"
            >
              <History className="h-4 w-4 text-slate-500" />
              <span>Journal ({sessions.length})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Input Workspace & Form Settings */}
        <div className="lg:col-span-5 space-y-6 flex flex-col">
          
          {/* Work Station Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md p-5 md:p-6 flex-1 flex flex-col space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display font-extrabold text-lg text-slate-800 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-500 animate-pulse" />
                Assignment Desk
              </h2>
              <span className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-100/50 font-bold px-2.5 py-1 rounded-md">
                Step Solver
              </span>
            </div>

            {/* Step 1: Subject Category Picker */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                1. Academic Subject Area
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {SUBJECTS.map((sub) => {
                  const isSelected = selectedSubject === sub.id;
                  let IconComponent = HelpCircle;
                  if (sub.iconName === "Calculator") IconComponent = Calculator;
                  else if (sub.iconName === "Compass") IconComponent = Compass;
                  else if (sub.iconName === "BrainCircuit") IconComponent = BrainCircuit;
                  else if (sub.iconName === "BookOpen") IconComponent = BookOpen;
                  else if (sub.iconName === "FileText") IconComponent = FileText;
                  else if (sub.iconName === "Terminal") IconComponent = Terminal;
                  else if (sub.iconName === "TrendingUp") IconComponent = TrendingUp;

                  return (
                    <button
                      key={sub.id}
                      onClick={() => setSelectedSubject(sub.id)}
                      className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition duration-150 group ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-500/5 shadow-sm ring-1 ring-indigo-500"
                          : "border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300"
                      }`}
                      id={`subject-tab-${sub.id.toLowerCase()}`}
                    >
                      <IconComponent className={`h-4.5 w-4.5 mb-1 group-hover:scale-110 transition ${isSelected ? "text-indigo-600" : "text-slate-500"}`} />
                      <span className={`text-[10px] font-extrabold tracking-tight truncate w-full ${isSelected ? "text-indigo-900" : "text-slate-700"}`}>
                        {sub.name.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Form Input */}
            <div className="flex-1 flex flex-col space-y-3.5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="problemPrompt" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    2. Describe Your Problem Below
                  </label>
                  <button
                    onClick={() => {
                      // Load simple example based on subject
                      let sample = "";
                      if (selectedSubject === "Math") {
                        sample = "Find the values of x in the quadratic equation: 2x^2 - 11x + 15 = 0";
                      } else if (selectedSubject === "Science") {
                        sample = "An apple falls from a height of 20 meters. Calculate its velocity just before hitting the ground. (g = 9.8 m/s^2)";
                      } else if (selectedSubject === "Chemistry") {
                        sample = "Balance this chemical reaction equation: Al + O2 -> Al2O3, and show how the molar weights check out.";
                      } else if (selectedSubject === "Coding") {
                        sample = "Write a clear, commented Python function that checks if a string is a palindrome. Explain Big-O time and space.";
                      } else if (selectedSubject === "Economics") {
                        sample = "A family deposits $10,000 in an account with an annual compound interest rate of 4.5% compounded quarterly. Find its total value after 7 years.";
                      } else if (selectedSubject === "History") {
                        sample = "Briefly summarize the causes and significance of the signing of the Magna Carta in 1215.";
                      } else if (selectedSubject === "Literature") {
                        sample = "Analyze how F. Scott Fitzgerald represents the Valley of Ashes in the Great Gatsby.";
                      } else {
                        sample = "Explain the fundamental difference between eukaryotic and prokaryotic cells with neat structure bullets.";
                      }
                      handleLoadSample(sample, selectedSubject);
                    }}
                    className="text-[11px] text-indigo-600 hover:underline font-bold flex items-center gap-1"
                    id="sample-btn"
                  >
                    <span>✨ Try Sample Question</span>
                  </button>
                </div>
                <textarea
                  id="problemPrompt"
                  className="w-full text-sm p-3 border border-slate-200 rounded-xl bg-slate-50/10 focus:bg-white transition resize-none focus:ring-3 focus:ring-indigo-100 duration-150 font-medium placeholder-slate-400"
                  style={{ minHeight: "115px" }}
                  placeholder={activeSubjectData.placeholderText}
                  value={textPrompt}
                  onChange={(e) => setTextPrompt(e.target.value)}
                />
              </div>

              {/* Image Preview attachment logic */}
              <div>
                {!imagePreview ? (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-3 text-center cursor-pointer transition flex flex-col items-center justify-center space-y-1 ${
                      dragOver
                        ? "border-indigo-500 bg-indigo-50/60"
                        : "border-slate-200 hover:border-indigo-300 bg-slate-50/30 hover:bg-slate-50"
                    }`}
                    id="dropzone-area"
                  >
                    <Upload className="h-5 w-5 text-indigo-500" />
                    <div className="text-xs font-bold text-slate-700">
                      <span>Click to upload workspace photo</span> <span className="text-slate-400 font-normal">or drag it here</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium">Supports assignment sheets, handwritten equations, static captures</p>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/*"
                      className="hidden"
                      id="upload-file-input"
                    />
                  </div>
                ) : (
                  <div className="relative rounded-xl border border-indigo-100 overflow-hidden bg-indigo-50/10 p-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-14 w-14 object-cover rounded-md border border-slate-200 bg-white"
                        id="image-preview"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-700 truncate max-w-[200px]">
                          Problems screenshot.jpg
                        </p>
                        <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider flex items-center gap-1">
                          <Check className="h-3 w-3 shrink-0" />
                          Ready for neural parse
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={clearImage}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition"
                      title="Delete photograph"
                      id="remove-image-btn"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Step 3: Tutor Setting Models */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                3. Choose Cognitive Tutoring Style
              </label>
              <div className="grid grid-cols-2 gap-2">
                {TUTOR_MODES.map((mode) => {
                  const isSelected = selectedTutorMode === mode.id;

                  return (
                    <button
                      key={mode.id}
                      onClick={() => setSelectedTutorMode(mode.id)}
                      className={`p-2.5 rounded-xl border text-left transition duration-150 ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/40 text-indigo-900"
                          : "border-slate-200 hover:bg-slate-50 bg-white"
                      }`}
                      id={`mode-card-${mode.id}`}
                    >
                      <p className="text-xs font-bold leading-tight">
                        {mode.name}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-1 leading-tight line-clamp-2 select-none">
                        {mode.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Errors display */}
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-xs font-bold flex items-start gap-2.5 animate-fade-in" id="error-alert">
                <span className="font-black bg-rose-100 text-rose-800 h-5 w-5 rounded-full flex items-center justify-center text-xs shrink-0">
                  !
                </span>
                <div className="flex-1 leading-relaxed">{errorMsg}</div>
              </div>
            )}

            {/* Main Submit CTA */}
            <button
              onClick={handleSolveHomework}
              disabled={loading || (!textPrompt.trim() && !imagePreview)}
              className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-lg hover:shadow-indigo-100 transition duration-150 flex items-center justify-center gap-2 disabled:bg-slate-300 disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-500 disabled:shadow-none disabled:cursor-not-allowed"
              id="solve-button-cta"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin text-white" />
                  <span>Dual Tutors solving with AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5 text-white" />
                  <span>Evaluate with AI Step-Solver</span>
                </>
              )}
            </button>
          </div>

          {/* SECOND WORKBENCH: Drawing Canvas, Formula Cheat Sheets & Pomodoro Clock Tabs */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-4 flex flex-col min-h-[350px]">
            {/* Workbench Navigation tabs */}
            <div className="flex border-b border-slate-100 pb-2 mb-3 gap-1 select-none">
              <button
                onClick={() => setActiveInteractiveTab("scribble")}
                className={`flex-1 flex items-center justify-center gap-1 pb-1.5 text-xs font-bold border-b-2 transition ${
                  activeInteractiveTab === "scribble"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-400 hover:text-slate-600"
                }`}
              >
                <PenTool className="h-3.5 w-3.5" />
                <span>Scribble Board</span>
              </button>
              <button
                onClick={() => setActiveInteractiveTab("cheatsheet")}
                className={`flex-1 flex items-center justify-center gap-1 pb-1.5 text-xs font-bold border-b-2 transition ${
                  activeInteractiveTab === "cheatsheet"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-400 hover:text-slate-600"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Cheat Sheets</span>
              </button>
              <button
                onClick={() => setActiveInteractiveTab("pomodoro")}
                className={`flex-1 flex items-center justify-center gap-1 pb-1.5 text-xs font-bold border-b-2 transition ${
                  activeInteractiveTab === "pomodoro"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-400 hover:text-slate-600"
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Focus Clock</span>
              </button>
            </div>

            {/* Tab 1: Interactive Touch Scribble Canvas */}
            {activeInteractiveTab === "scribble" && (
              <div className="flex-1 flex flex-col space-y-3 animate-fade-in">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span className="font-bold text-slate-700">Stylus & Touch Drawing Workbench</span>
                  <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px] font-bold">Whiteboard</span>
                </div>

                {/* Drawing Box Frame */}
                <div className="relative border border-slate-200/80 rounded-xl overflow-hidden bg-white shadow-inner flex-1">
                  <canvas
                    ref={canvasRef}
                    width={420}
                    height={180}
                    onMouseDown={handleStartDraw}
                    onMouseMove={handleDrawing}
                    onMouseUp={handleStopDraw}
                    onMouseLeave={handleStopDraw}
                    onTouchStart={handleStartDraw}
                    onTouchMove={handleDrawing}
                    onTouchEnd={handleStopDraw}
                    className="w-full h-[180px] cursor-crosshair bg-white touch-none"
                    title="Draw here using your mouse or screen finger/stylus!"
                  />
                  {isDrawing && (
                    <span className="absolute bottom-2 right-2 bg-indigo-600 text-white text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded shadow">
                      Drawing
                    </span>
                  )}
                </div>

                {/* Drawing toolbox options */}
                <div className="flex items-center justify-between gap-2.5 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    {/* Tool selection toggle */}
                    <button
                      onClick={() => setWhiteboardTool("pencil")}
                      className={`p-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 transition ${
                        whiteboardTool === "pencil" ? "bg-indigo-50 border-indigo-200 text-indigo-700" : "bg-white border-slate-200 text-slate-500"
                      }`}
                      title="Pencil Tool"
                    >
                      <PenTool className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setWhiteboardTool("eraser")}
                      className={`p-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 transition ${
                        whiteboardTool === "eraser" ? "bg-indigo-50 border-indigo-200 text-indigo-700" : "bg-white border-slate-200 text-slate-500"
                      }`}
                      title="Eraser Tool"
                    >
                      <Eraser className="h-3.5 w-3.5" />
                    </button>

                    {/* Color picking */}
                    {whiteboardTool === "pencil" && (
                      <div className="flex items-center gap-1 ml-1 border-l border-slate-250 pl-2">
                        {["#000000", "#4F46E5", "#DC2626", "#16A34A"].map((c) => (
                          <button
                            key={c}
                            onClick={() => setCanvasStrokeColor(c)}
                            className={`h-4.5 w-4.5 rounded-full border transition ${
                              canvasStrokeColor === c ? "scale-125 ring-2 ring-indigo-200" : "hover:scale-110"
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleClearWhiteboard}
                      className="text-slate-500 hover:text-slate-800 p-1.5 rounded-lg hover:bg-slate-100 border border-slate-200 transition text-[11px] font-bold flex items-center gap-1"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset</span>
                    </button>
                    <button
                      onClick={handleAttachScribble}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1.5 rounded-lg transition text-[11px] font-black flex items-center gap-1 shadow-sm"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Attach Scribble</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Formula Quick-Cheat Sheets Insertion */}
            {activeInteractiveTab === "cheatsheet" && (
              <div className="flex-1 flex flex-col space-y-3.5 animate-fade-in">
                <div className="text-xs font-medium text-slate-500">
                  <p className="font-bold text-slate-800">Quick-Inject Scholar Cheat Sheets</p>
                  <p className="text-[10.5px]">Click any formula below to append it into your assignment box:</p>
                </div>

                <div className="flex-1 overflow-y-auto max-h-[220px] pr-1 space-y-3 text-xs">
                  {/* Select based on current selected subject */}
                  <div>
                    <h4 className="font-bold text-indigo-600 capitalize mb-1 bg-indigo-50/50 px-2 py-0.5 rounded text-[10.5px] uppercase">
                      Formula catalog: {selectedSubject}
                    </h4>
                    <div className="grid grid-cols-1 gap-1.5">
                      {(CHEAT_SHEETS[selectedSubject] || CHEAT_SHEETS["General"]).map((formula, i) => (
                        <div
                          key={i}
                          onClick={() => handleInsertFormulaStr(formula.code)}
                          className="p-2 border border-slate-200 hover:border-indigo-400 bg-white hover:bg-indigo-50/5 rounded-xl cursor-all-scroll transition flex items-center justify-between text-left group"
                          title="Click to insert into prompt desc box"
                        >
                          <div>
                            <p className="font-bold text-slate-700 text-[11px]">{formula.title}</p>
                            <p className="font-mono text-[10px] text-indigo-500 truncate max-w-[280px] mt-0.5">{formula.code}</p>
                          </div>
                          <span className="text-[10px] text-indigo-600 font-extrabold group-hover:underline self-center">
                            + Insert
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Homework Pomodoro Timer */}
            {activeInteractiveTab === "pomodoro" && (
              <div className="flex-1 flex flex-col items-center justify-center p-4 text-center space-y-4 animate-fade-in bg-rose-50/10 rounded-2xl border border-rose-100/30">
                <div>
                  <h4 className="font-display font-black text-rose-800 flex items-center gap-1 justify-center text-sm">
                    <Clock className="h-4 w-4 text-rose-500 animate-pulse" />
                    STUDY POMODORO FOCUS ROOM
                  </h4>
                  <p className="text-[10px] text-slate-500 mt-1">Study 25m continuously on difficult steps, then break 5m!</p>
                </div>

                {/* Clockface display */}
                <div className="bg-white border-2 border-rose-100/80 px-6 py-4 rounded-3xl shadow-sm text-center">
                  <p className="font-mono font-black text-3xl text-rose-600 tracking-wider">
                    {formatPomoDisplay(pomoTime)}
                  </p>
                  <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest mt-0.5">
                    {pomoMode === "focus" ? "📚 Focus Segment" : "✨ Break rest"}
                  </p>
                </div>

                {/* Control elements */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleTogglePomo}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition flex items-center gap-1 shadow-sm uppercase ${
                      pomoActive ? "bg-amber-500 hover:bg-amber-600 text-white" : "bg-rose-600 hover:bg-rose-700 text-white"
                    }`}
                  >
                    {pomoActive ? "Pause" : "Start Focus"}
                  </button>
                  <button
                    onClick={handleResetPomo}
                    className="bg-white text-slate-500 hover:bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase"
                  >
                    Reset Clock
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Active Solution Display & Interactive Socratic Chat */}
        <div className="lg:col-span-12 xl:col-span-7 flex flex-col space-y-6">
          {activeSession ? (
            <div className="space-y-6 flex flex-col flex-1">
              
              {/* PRIMARY WINDOW: The Master Solution & Homework details */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden flex flex-col">
                
                {/* Banner Header with metadata */}
                <div className="bg-slate-50 border-b border-slate-200/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-100 text-indigo-700">
                        {activeSession.subject}
                      </span>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-amber-50 border border-amber-100 text-amber-700">
                        {TUTOR_MODES.find((m) => m.id === activeSession.tutorMode)?.name || activeSession.tutorMode}
                      </span>
                    </div>
                    <h3 className="font-display font-extrabold text-slate-800 text-base md:text-lg mt-1 truncate max-w-[450px]" title={activeSession.title}>
                      {activeSession.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                    <button
                      onClick={() => copyToClipboard(activeSession.solution)}
                      className="p-2 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-100/80 border border-slate-200 transition flex items-center gap-1 text-xs font-bold"
                      title="Copy Solution text"
                      id="copy-text-btn"
                    >
                      {isCopied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                      <span>{isCopied ? "Copied!" : "Copy"}</span>
                    </button>
                    <button
                      onClick={(e) => handleDeleteSession(activeSession.id, e)}
                      className="p-2 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50 border border-slate-200 hover:border-rose-100 transition"
                      title="Delete Entry"
                      id="delete-session-btn"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Speech Synthesis Voice Helper Widget Row */}
                <div className="bg-indigo-50/40 border-b border-indigo-100 px-5 py-2.5 flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Volume2 className="h-4 w-4 text-indigo-600" />
                    <span className="text-xs font-bold text-indigo-900 tracking-tight">Audio Narrator Reading Companion</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Speed:</span>
                    <select
                      value={narrationSpeed}
                      onChange={(e) => setNarrationSpeed(parseFloat(e.target.value))}
                      className="text-xs bg-white border border-slate-200 rounded px-1.5 py-0.5 font-semibold font-sans text-slate-700 outline-none focus:ring-1 focus:ring-indigo-300"
                    >
                      <option value="0.75">0.75x slow</option>
                      <option value="1">1.0x Normal</option>
                      <option value="1.25">1.25x Fast</option>
                      <option value="1.5">1.5x speed</option>
                    </select>

                    {isSpeaking ? (
                      <button
                        onClick={handleTTSStop}
                        className="bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1 shadow-sm transition"
                      >
                        <Square className="h-3 w-3 fill-white" />
                        <span>Stop Voice</span>
                      </button>
                    ) : (
                      <button
                        onClick={handleTTSPlay}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1 shadow-sm transition"
                      >
                        <Play className="h-3 w-3 fill-white" />
                        <span>Speak Aloud</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* The Answer Markdown Content viewport */}
                <div className="p-6 md:p-8 overflow-y-auto max-h-[500px] prose prose-indigo max-w-none prose-sm prose-slate" id="solution-markdown">
                  
                  {/* Photo attachment from saved history */}
                  {activeSession.image && (
                    <div className="mb-6 rounded-xl overflow-hidden border border-slate-200/80 shadow-sm max-w-sm">
                      <div className="bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-600 flex items-center gap-1 border-b border-slate-200">
                        <ImageIcon className="h-3.5 w-3.5 text-indigo-500" />
                        <span>Analyzed Problem Screenshot / Scribble sketch</span>
                      </div>
                      <img src={activeSession.image} alt="homework source" className="w-[300px] h-auto max-h-[180px] object-contain block mx-auto bg-white" />
                    </div>
                  )}

                  {/* Rendered markdown solution output */}
                  <div className="space-y-4">
                    <ReactMarkdown
                      components={{
                        h1: ({node, ...props}) => <h1 className="font-display font-extrabold text-slate-800 text-xl border-b border-slate-100 pb-2 mt-4" {...props} />,
                        h2: ({node, ...props}) => <h2 className="font-display font-bold text-indigo-950 text-lg mt-3" {...props} />,
                        h3: ({node, ...props}) => <h3 className="font-display font-bold text-slate-800 text-base mt-2" {...props} />,
                        p: ({node, ...props}) => <p className="text-slate-700 leading-relaxed text-sm my-2 text-justify" {...props} />,
                        ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-1 my-2 text-sm text-slate-700" {...props} />,
                        ol: ({node, ...props}) => <ol className="list-decimal pl-5 space-y-1.5 my-2.5 text-sm text-slate-700" {...props} />,
                        li: ({node, ...props}) => <li className="pl-0.5" {...props} />,
                        code: ({node, ...props}) => <code className="px-1.5 py-0.5 font-mono text-xs text-rose-600 bg-rose-50 rounded border border-rose-100/40" {...props} />,
                        pre: ({node, ...props}) => <pre className="bg-slate-50 border border-slate-200 rounded-xl p-4 overflow-x-auto text-xs my-4 font-mono text-slate-800" {...props} />,
                        blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-indigo-500 bg-indigo-50/20 font-medium italic text-slate-700 py-2 pl-4 pr-3.5 rounded-r-xl my-4 text-xs" {...props} />,
                        table: ({node, ...props}) => <table className="min-w-full divide-y divide-slate-200 my-4 text-xs border border-slate-200 rounded-lg overflow-hidden" {...props} />,
                        th: ({node, ...props}) => <th className="px-3 py-2 bg-slate-50 font-bold text-slate-700 text-left border-b border-slate-200" {...props} />,
                        td: ({node, ...props}) => <td className="px-3 py-2 border-b border-slate-100 text-slate-600" {...props} />
                      }}
                    >
                      {activeSession.solution}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>

              {/* STUDY CHIP DECK: Interactive Revision Flashcards Generator Box */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-5 flex flex-col space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-display font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                      <Award className="h-4.5 w-4.5 text-indigo-500 animate-bounce" />
                      🎓 STUDY HUB: REVISION FLASHCARDS
                    </h3>
                    <p className="text-[10px] text-slate-500">Transform this academic solution into an interactive flashcard revision study deck</p>
                  </div>
                  {flashcards.length === 0 ? (
                    <button
                      onClick={handleGenerateFlashcards}
                      disabled={flashcardLoading}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1 transition"
                    >
                      {flashcardLoading ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Generating Deck...</span>
                        </>
                      ) : (
                        <>
                          <Sparkle className="h-3.5 w-3.5 shrink-0" />
                          <span>Create Revision Deck</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={handleGenerateFlashcards}
                      className="text-xs text-indigo-600 hover:underline font-bold flex items-center gap-1 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Rebuild Deck</span>
                    </button>
                  )}
                </div>

                {/* Flashcards study space */}
                {flashcards.length > 0 && (
                  <div className="space-y-4">
                    {/* card Flip Viewer using genuine 3D perspective */}
                    <div
                      onClick={() => setCardFlipped(!cardFlipped)}
                      className="relative w-full h-44 cursor-pointer [perspective:1000px]"
                    >
                      <div className={`relative w-full h-full duration-500 [transform-style:preserve-3d] transition-transform ${cardFlipped ? "[transform:rotateY(180deg)]" : ""}`}>
                        {/* Front (Question) */}
                        <div className="absolute inset-0 w-full h-full bg-indigo-50/50 border border-indigo-100 p-5 rounded-2xl flex flex-col justify-between [backface-visibility:hidden] shadow-sm">
                          <div className="flex justify-between items-center text-[9px] uppercase tracking-wider font-extrabold text-indigo-600">
                            <span>Revision Concept #{currentCardIndex + 1}</span>
                            <span className="bg-white/80 border px-1.5 py-0.5 rounded">Question</span>
                          </div>
                          <p className="text-center font-display font-semibold text-slate-800 text-sm py-2">
                            {flashcards[currentCardIndex]?.question}
                          </p>
                          <div className="text-center text-[10px] text-indigo-400 font-bold uppercase animate-pulse">
                            🖱️ Click on Study Card to Reveal Explanation
                          </div>
                        </div>

                        {/* Back (Answer) */}
                        <div className="absolute inset-0 w-full h-full bg-emerald-50/50 border border-emerald-100 p-5 rounded-2xl flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)] shadow-sm">
                          <div className="flex justify-between items-center text-[9px] uppercase tracking-wider font-extrabold text-emerald-700">
                            <span>Revision Answer #{currentCardIndex + 1}</span>
                            <span className="bg-white/80 border px-1.5 py-0.5 rounded">Answer Key</span>
                          </div>
                          <p className="text-center text-slate-800 text-xs py-2 font-medium overflow-y-auto leading-relaxed max-h-[70px]">
                            {flashcards[currentCardIndex]?.answer}
                          </p>
                          <div className="text-center text-[10px] text-emerald-500 font-bold uppercase">
                            Flip Back or Click Next below to continue
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Pagination control */}
                    <div className="flex items-center justify-between text-xs select-none">
                      <span className="text-slate-500 font-bold">
                        Card {currentCardIndex + 1} of {flashcards.length}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setCardFlipped(false);
                            setCurrentCardIndex((i) => Math.max(0, i - 1));
                          }}
                          disabled={currentCardIndex === 0}
                          className="p-1.5 rounded-lg border bg-white border-slate-200 hover:bg-slate-50 disabled:opacity-40"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            setCardFlipped(false);
                            setCurrentCardIndex((i) => Math.min(flashcards.length - 1, i + 1));
                          }}
                          disabled={currentCardIndex === flashcards.length - 1}
                          className="p-1.5 rounded-lg border bg-white border-slate-200 hover:bg-slate-50 disabled:opacity-40"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Empty flashcard state instructions */}
                {flashcards.length === 0 && !flashcardLoading && (
                  <div className="p-3.5 border border-dashed border-slate-200/80 rounded-xl text-center bg-slate-50/20 text-slate-500 text-xs leading-normal">
                    <p className="font-semibold text-slate-700">Ready to boost retention?</p>
                    <p className="text-[10.5px] mt-0.5 max-w-sm mx-auto select-none">Generating revision flashcards will isolate formulas and terms into flipped cards to help prepare for exams. Click 'Create Revision Deck' key above.</p>
                  </div>
                )}
              </div>

              {/* SECONDARY WINDOW: Socratic Follow-up Interactive Chat */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden flex flex-col flex-1">
                
                {/* Chat banner label */}
                <div className="bg-indigo-950 text-white px-5 py-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="bg-indigo-800 text-indigo-200 p-1.5 rounded-lg">
                      <MessageSquare className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="font-display font-extrabold text-sm tracking-wide">
                        Interactive Socratic Tutor Companion
                      </h4>
                      <p className="text-[10px] text-indigo-200/80">
                        Ask about equations, request explanations for separate steps, or test code snippets
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-900 border border-indigo-700 text-indigo-300 font-bold">
                    Live Chat
                  </span>
                </div>

                {/* Conversational Screen area */}
                <div className="p-4 md:p-5 flex-1 overflow-y-auto max-h-[320px] min-h-[220px] space-y-4 bg-slate-50/40" id="chat-messages-container">
                  {activeSession.chatHistory.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-2">
                      <div className="bg-white border border-slate-200 shadow-sm p-3 rounded-full text-indigo-500">
                        <MessageSquare className="h-6 w-6" id="chat-intro-icon" />
                      </div>
                      <p className="font-bold text-xs text-slate-700">No follow-ups logged yet!</p>
                      <p className="text-[11px] text-slate-500 max-w-sm">
                        Are you stuck on a certain formula line, need help with units, or want an explanation simplified? Ask below!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {activeSession.chatHistory.map((msg) => {
                        const isStudent = msg.role === "user";
                        return (
                          <div
                            key={msg.id}
                            className={`flex ${isStudent ? "justify-end" : "justify-start"} animate-fade-in`}
                          >
                            <div className={`flex items-start gap-2.5 max-w-[85%] ${isStudent ? "flex-row-reverse" : "flex-row"}`}>
                              
                              {/* Avatar placeholder */}
                              <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 shadow-sm ${
                                isStudent
                                  ? "bg-slate-800 text-white"
                                  : "bg-indigo-600 text-white"
                              }`}>
                                {isStudent ? "ST" : "AI"}
                              </div>

                              <div>
                                <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                                  isStudent
                                    ? "bg-slate-800 text-white rounded-tr-none font-medium"
                                    : "bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-xs"
                                }`}>
                                  {!isStudent ? (
                                    <div className="markdown-chat-body whitespace-pre-wrap prose prose-sm max-w-none text-slate-800">
                                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                                    </div>
                                  ) : (
                                    <p className="whitespace-pre-wrap">{msg.content}</p>
                                  )}
                                </div>
                                <span className={`text-[10px] text-slate-400 mt-1 block ${isStudent ? "text-right" : "text-left"}`}>
                                  {msg.timestamp}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {chatLoading && (
                        <div className="flex justify-start items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-black shrink-0 animate-pulse">
                            AI
                          </div>
                          <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-tl-none text-xs text-slate-550 shadow-xs flex items-center gap-1.5">
                            <Loader2 className="h-3 w-3 animate-spin text-indigo-600" />
                            <span className="font-medium text-slate-500">Tutor calculations active...</span>
                          </div>
                        </div>
                      )}
                      
                      <div ref={chatEndRef} />
                    </div>
                  )}
                </div>

                {/* Form Input for Follow up message */}
                <form onSubmit={handleSendChatMessage} className="p-3 border-t border-slate-200 bg-white flex gap-2" id="chat-form">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    disabled={chatLoading}
                    placeholder="Ask standard math steps, request code correction, or write 'explain covalent bonding'..."
                    className="flex-1 text-xs border border-slate-200 hover:border-slate-300 rounded-xl px-3.5 focus:bg-white bg-slate-50/50 py-3 transition duration-150 font-medium text-slate-800 outline-none placeholder-slate-400"
                  />
                  <button
                    type="submit"
                    disabled={chatLoading || !chatInput.trim()}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-xl shadow-md transition duration-150 inline-flex items-center justify-center shrink-0 disabled:bg-slate-200 disabled:shadow-none disabled:text-slate-400 disabled:cursor-not-allowed"
                    id="submit-chat-msg-btn"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>

              </div>
            </div>
          ) : (
            // EMPTY STATE PROMPT SCREEN: No active resolution
            <div className="bg-white rounded-2xl border border-slate-200 p-10 shadow-sm text-center h-full flex flex-col items-center justify-center space-y-5">
              <div className="bg-indigo-50 text-indigo-600 p-5 rounded-full border border-indigo-105">
                <BookOpen className="h-10 w-10 animate-pulse" id="empty-state-icon" />
              </div>
              <div className="max-w-md">
                <h3 className="font-display font-extrabold text-slate-800 text-lg">
                  Welcome to Your AI Academic Study Room
                </h3>
                <p className="text-xs text-slate-500 mt-2.5 leading-relaxed">
                  Describe a complex assignment question, click to inject standard science formulas, or draw utilizing the interactive scribble blackboard on your tablet: <strong>Step Solver Dual-Tutor AI</strong> solves all subjects with comprehensive cognitive breakdowns!
                </p>
              </div>

              {/* Sample Quick Board */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full max-w-lg mt-6">
                <div
                  onClick={() => handleLoadSample("Explain the difference between eukaryotic and prokaryotic cells with examples.", "Science")}
                  className="p-3.5 border border-slate-200 hover:border-indigo-400 rounded-xl text-left hover:bg-indigo-50/5 cursor-pointer transition animate-fade-in text-xs group"
                >
                  <p className="font-bold text-slate-800 flex items-center gap-1">🔬 Cell Biology <ArrowRight className="h-3.5 w-3.5 text-indigo-500 group-hover:translate-x-1 transition" /></p>
                  <p className="text-slate-400 text-[10.5px] mt-1 line-clamp-2">"Explain the difference between eukaryotic and prokaryotic cells..."</p>
                </div>
                <div
                  onClick={() => handleLoadSample("Find the general solution to the trigonometric equations: 2sin^2(t) - sin(t) - 1 = 0", "Math")}
                  className="p-3.5 border border-slate-200 hover:border-indigo-400 rounded-xl text-left hover:bg-indigo-50/5 cursor-pointer transition animate-fade-in text-xs group"
                >
                  <p className="font-bold text-slate-800 flex items-center gap-1">📐 Trig Equations <ArrowRight className="h-3.5 w-3.5 text-indigo-500 group-hover:translate-x-1 transition" /></p>
                  <p className="text-slate-400 text-[10.5px] mt-1 line-clamp-2">"Find the general solution to the trigonometric equations..."</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Persistence Drawer / Learning Journal Slideout Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" id="journal-drawer-overlay">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity" onClick={() => setSidebarOpen(false)} />
          <div className="absolute inset-y-0 right-0 max-w-full pl-10 flex">
            <div className="w-screen max-w-md bg-white shadow-2xl border-l border-slate-200 flex flex-col h-full animate-fade-in" id="journal-drawer-container">
              
              {/* Drawer header */}
              <div className="px-5 py-4.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2 select-none">
                  <History className="h-5 w-5 text-indigo-500 animate-spin" />
                  <h3 className="font-display font-extrabold text-slate-800 text-sm tracking-tight">
                    Your Learning Journal Diary
                  </h3>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="px-2.5 py-1 text-slate-400 hover:text-slate-600 border border-slate-200 hover:border-slate-300 rounded-lg text-xs font-bold"
                  id="close-drawer-btn"
                >
                  Close
                </button>
              </div>

              {/* Drawer content listings */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/30">
                {sessions.length === 0 ? (
                  <div className="h-64 flex flex-col items-center justify-center text-center p-8 text-xs text-slate-400 space-y-1.5">
                    <History className="h-8 w-8 text-slate-300" />
                    <p className="font-bold text-slate-700">No study logged history</p>
                    <p className="text-[11px] text-slate-400 max-w-[200px] leading-relaxed select-none">
                      Your evaluated complex homework tasks are archived automatically in this offline journal dashboard!
                    </p>
                  </div>
                ) : (
                  sessions.map((s) => {
                    const isActive = activeSession?.id === s.id;
                    const subjectData = SUBJECTS.find((sub) => sub.id === s.subject) || SUBJECTS[7];

                    return (
                      <div
                        key={s.id}
                        onClick={() => {
                          setActiveSession(s);
                          setSidebarOpen(false);
                        }}
                        className={`group relative p-3.5 rounded-xl border cursor-pointer transition text-left flex items-start gap-3 bg-white ${
                          isActive
                            ? "border-indigo-600 shadow-sm ring-1 ring-indigo-500"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                        id={`session-item-${s.id}`}
                      >
                        {/* Status tag */}
                        <div className="mt-0.5 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider shrink-0 bg-indigo-50 text-indigo-700 border border-indigo-100">
                          {s.subject}
                        </div>

                        {/* Title details */}
                        <div className="flex-1 min-w-0 font-medium">
                          <p className={`text-xs font-semibold truncate ${isActive ? "text-indigo-900 font-extrabold" : "text-slate-800"}`}>
                            {s.title}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1.5 font-bold">
                            <span>{s.date}</span>
                            <span>•</span>
                            <span>{s.chatHistory.length + 1} rounds</span>
                          </p>
                        </div>

                        {/* Delete entry action icon */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteSession(s.id, e);
                          }}
                          className="text-slate-400 hover:text-rose-500 p-1 rounded hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition self-center shrink-0"
                          id={`delete-btn-inside-${s.id}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Drawer footer */}
              <div className="p-4 border-t border-slate-200 bg-white">
                <button
                  onClick={() => {
                    if (confirm("Are you sure you want to clear your entire local journal history? This cannot be undone.")) {
                      saveSessionsToLocal([]);
                      setActiveSession(null);
                      setSidebarOpen(false);
                    }
                  }}
                  disabled={sessions.length === 0}
                  className="w-full text-center text-xs text-rose-600 hover:text-rose-700 font-bold py-2.5 border border-dashed border-rose-250 hover:border-rose-300 rounded-xl hover:bg-rose-50/40 disabled:opacity-50 disabled:cursor-not-allowed transition uppercase"
                  id="clear-journal-btn"
                >
                  Clear Journal ({sessions.length})
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Styled Footer */}
      <footer className="mt-auto py-5 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 md:px-8 text-center sm:flex sm:items-center sm:justify-between select-none">
          <p className="text-xs text-slate-500">
            &copy; 2026 Dual AI Homework Solver & Socratic Reading Companion. Built with Inter and Outfit Display.
          </p>
          <div className="flex items-center justify-center gap-4 mt-2 sm:mt-0 text-xs text-slate-500 font-bold">
            <span className="flex items-center gap-1 text-emerald-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block animate-ping"></span>
              Synchronized Local Sandbox
            </span>
            <span>•</span>
            <span>Structured LaTeX Equations</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
