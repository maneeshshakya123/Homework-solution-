import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set higher limits for base64 image uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Helper to initialize Gemini Client dynamically inside route handler (lazy loading)
  function getGeminiClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured in environment variables.");
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }

  // Robust helper to perform requests with automatic retries and model fallbacks
  async function robustGenerateContent(ai: any, contentsParts: any[], systemInstruction: string, temperature = 0.3) {
    const modelsToTry = ["gemini-3.5-flash", "gemini-2.5-flash", "gemini-3.1-flash-lite", "gemini-2.5-pro"];
    let lastError: any = null;

    for (const model of modelsToTry) {
      // Try up to 3 times per model with backoff to tolerate short spikes
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          console.log(`[API Solver] Model: ${model} - Attempt ${attempt}/3`);
          const response = await ai.models.generateContent({
            model,
            contents: { parts: contentsParts },
            config: {
              systemInstruction,
              temperature,
            },
          });
          console.log(`[API Solver] Successfully generated solution using ${model} on attempt ${attempt}`);
          return response;
        } catch (err: any) {
          lastError = err;
          const status = err?.status || err?.code || "";
          console.warn(`[API Solver] ${model} attempt ${attempt} failed: ${err.message || err}`);

          // If last attempt of last model, don't sleep
          if (model === modelsToTry[modelsToTry.length - 1] && attempt === 3) {
            break;
          }

          // Backoff delay: heavier sleep if 503 (UNAVAILABLE) or 429 (RESOURCE_EXHAUSTED)
          const isRateOrUnavailable = status === "UNAVAILABLE" || status === 503 || status === "RESOURCE_EXHAUSTED" || status === 429 || String(err).includes("503") || String(err).includes("429");
          const delay = isRateOrUnavailable ? attempt * 1500 : attempt * 600;
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }
    throw lastError;
  }

  // Robust chat helper with automatic retries and model fallbacks
  async function robustSendMessage(ai: any, chatHistory: any[], latestMessage: string, systemInstruction: string, temperature = 0.4) {
    const modelsToTry = ["gemini-3.5-flash", "gemini-2.5-flash", "gemini-3.1-flash-lite", "gemini-2.5-pro"];
    let lastError: any = null;

    for (const model of modelsToTry) {
      // Try up to 3 times per model with backoff to tolerate short spikes
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          console.log(`[API Chat] Model: ${model} - Attempt ${attempt}/3`);
          const chat = ai.chats.create({
            model,
            config: {
              systemInstruction,
              temperature,
            },
            history: chatHistory,
          });

          const response = await chat.sendMessage({
            message: latestMessage,
          });
          console.log(`[API Chat] Successfully completed chat response using ${model} on attempt ${attempt}`);
          return response;
        } catch (err: any) {
          lastError = err;
          const status = err?.status || err?.code || "";
          console.warn(`[API Chat] ${model} attempt ${attempt} failed: ${err.message || err}`);

          if (model === modelsToTry[modelsToTry.length - 1] && attempt === 3) {
            break;
          }

          const isRateOrUnavailable = status === "UNAVAILABLE" || status === 503 || status === "RESOURCE_EXHAUSTED" || status === 429 || String(err).includes("503") || String(err).includes("429");
          const delay = isRateOrUnavailable ? attempt * 1500 : attempt * 600;
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }
    throw lastError;
  }

  // --- API Endpoint: Solve Homework ---
  app.post("/api/solve", async (req, res) => {
    try {
      const { prompt, image, mimeType, subject, tutorMode } = req.body;

      if (!prompt && !image) {
        return res.status(400).json({ error: "Please provide either a text prompt or an image." });
      }

      let ai;
      try {
        ai = getGeminiClient();
      } catch (err: any) {
        return res.status(500).json({
          error: "API Key Missing",
          message: "Please add your GEMINI_API_KEY into Settings > Secrets in AI Studio to activate the solver.",
        });
      }

      // Build System Instructions based on the tutor mode selected
      let systemInstruction = "";
      const selectedSubject = subject ? `[Subject: ${subject}] ` : "";

      switch (tutorMode) {
        case "socratic":
          systemInstruction = `${selectedSubject}You are an encouraging, friendly Socratic academic tutor. Your main goal is NOT to give the direct answer immediately, but to guide the student so they can solve it themselves.
First, state what the problem is about and compliment their curiosity or effort.
Next, ask 1-2 guiding questions or provide 1-2 helpful hints that break down the first logical step of the problem.
Crucially, do NOT solve the entire problem or reveal the final answer. Ask the student to reply with their thought process or answer to the first step so you can guide them. Keep it conversational, warm, and highly engaging.`;
          break;

        case "direct":
          systemInstruction = `${selectedSubject}You are a highly efficient master academic solver. Provide the final solution immediately in a bold, prominent section 'Direct Solution'.
Then, provide a concise, rigorous mathematical, scientific, or logical proof explanation of the work. Keep it clear, direct, and professional without extra chatter.`;
          break;

        case "practice":
          systemInstruction = `${selectedSubject}You are an expert academic curriculum developer. Your goal is to solve the problem and then immediately encourage learning with a practice test.
First, provide a full step-by-step solution to the user's uploaded problem including a bolded 'Quick Answer' and detailed steps.
Second, create a brand-new, highly relevant 'Similar Practice Problem' of a similar difficulty level.
Third, provide the step-by-step solution for this practice problem inside a collapsed HTML details block (<details><summary>Click to view solution</summary>...</details>) so they can try it themselves first and then check. Encourage them to try solving the practice problem in their notebook!`;
          break;

        case "step-by-step":
        default:
          systemInstruction = `${selectedSubject}You are an encouraging, supportive master academic tutor. Focus on helping the student understand the core logic and learn how to solve it.
First, provide the direct, clear bolded answer in a 'Quick Answer' section.
Next, provide a clear, elegant, numbered step-by-step logical breakdown of the solution.
Next, include a 'Key Concept Explained' section where you teach the underlying academic theory/concept in simple, visual, or relatable terms.
Finally, wrap up with an encouraging, micro-personalized sentence wishing them success. Use clean Markdown styling with headers, lists, and bold text.`;
          break;
      }

      // Build content parts
      const contentsParts: any[] = [];

      if (image) {
        // Strip data url prefix if exists
        const base64Data = image.includes("base64,") ? image.split("base64,")[1] : image;
        contentsParts.push({
          inlineData: {
            mimeType: mimeType || "image/png",
            data: base64Data,
          },
        });
      }

      // Attach textual prompt
      contentsParts.push({
        text: prompt || "Please solve and teach this problem shown in the image step-by-step.",
      });

      // Call Gemini using our resilient robustGenerateContent function
      const response = await robustGenerateContent(ai, contentsParts, systemInstruction, 0.3);

      const responseText = response.text || "I was unable to analyze this question. Please make sure the image or text is clear.";
      return res.json({ solution: responseText });
    } catch (error: any) {
      console.error("Error in /api/solve:", error);
      const errStr = String(error.message || error || "");
      const isTransient = errStr.includes("503") || errStr.includes("UNAVAILABLE") || errStr.includes("demand") || errStr.includes("RESOURCE_EXHAUSTED") || errStr.includes("429") || errStr.includes("limit");

      if (isTransient) {
        return res.json({
          solution: `### 📚 Socratic Tutor's Temporary Recess (High Demand Warning)

Our tutoring servers are experiencing exceptionally high demand right now. Let's work through this problem together!

**Here is a universal step-by-step strategy you can use to solve your question right now:**

1. **Write Down What You Know (Given Data)**:
   - Carefully read the question or inspect the image.
   - List the numbers, variables, constants, or formulas provided (e.g., $v = 10 \\text{ m/s}$, $a = 9.8 \\text{ m/s}^2$).

2. **Define Your Goal (Target Variable)**:
   - What exactly is the problem asking you to find (e.g., "Find the final temperature", "Simplify the algebraic expression")?

3. **Select Your Formula or Academic Approach**:
   - Recall or look up the core equations that connect what you have with what you want to find.
   - *Example*: In Physics, $d = Vt$. In Algebra, factor out terms. In Chemistry, use $PV = nRT$.

4. **Execute & Check Your Work**:
   - Substitute the values step-by-step.
   - Solve carefully, double-checking your sign operations and arithmetic.

*Please try clicking **"Solve with AI"** again in a moment! High demand spikes are usually extremely brief, and your tutor will be right back online.*`,
        });
      }

      return res.status(500).json({
        error: "Generation Failed",
        message: error.message || "An error occurred while communicating with Gemini.",
      });
    }
  });

  // --- API Endpoint: Follow-up Chat ---
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, subject, tutorMode } = req.body;

      if (!messages || !Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: "Missing or invalid chat messages history." });
      }

      let ai;
      try {
        ai = getGeminiClient();
      } catch (err: any) {
        return res.status(500).json({
          error: "API Key Missing",
          message: "Please add your GEMINI_API_KEY in Settings > Secrets to chat with your tutor.",
        });
      }

      // Convert messages to Gemini's expected format (role 'user' or 'model')
      const chatHistory = messages.map((msg: any) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      }));

      // Extract the last message as the current user message
      const latestMessage = chatHistory.pop();
      if (!latestMessage) {
        return res.status(400).json({ error: "User message is empty." });
      }

      const activeSubject = subject ? `[Subject: ${subject}] ` : "";
      const systemInstruction = `You are the student's active tutoring companion in a follow-up chat session.
You previously solved their homework or gave them Socratic hints, and they are now asking clarification questions.
Your role:
- Answer follow-up questions about the homework, formulas, steps, or subject.
- Maintain the active tutor style: be encouraging, pedagogically sound, and focus on student comprehension.
- Never write overly complex math explanations without breaking them down.
- Maintain a highly friendly Socratic guiding tone if the tutorMode is 'socratic', otherwise explain the steps with patience.
- Do not let the history break your identity. Your current context is: ${activeSubject} with mode ${tutorMode}.`;

      // Call robust chat helper with resilient model fallback
      const response = await robustSendMessage(
        ai,
        chatHistory,
        latestMessage.parts[0].text,
        systemInstruction,
        0.4
      );

      return res.json({ response: response.text });
    } catch (error: any) {
      console.error("Error in /api/chat:", error);
      const errStr = String(error.message || error || "");
      const isTransient = errStr.includes("503") || errStr.includes("UNAVAILABLE") || errStr.includes("demand") || errStr.includes("RESOURCE_EXHAUSTED") || errStr.includes("429") || errStr.includes("limit");

      if (isTransient) {
        return res.json({
          response: `The tutoring classroom is super busy right now due to a brief peak in student requests! 🎒

While we wait a few seconds for a slot to clear, could you try re-submitting your clarification question? Often, simply clicking send again works perfectly on the very next attempt since these service peaks are temporary. Let's keep learning together!`,
        });
      }

      return res.status(500).json({
        error: "Chat Generation Failed",
        message: error.message || "Could not continue the chat session.",
      });
    }
  });

  // --- API Endpoint: Generate Studying Flashcards ---
  app.post("/api/flashcards", async (req, res) => {
    try {
      const { solution, subject } = req.body;
      if (!solution) {
        return res.status(400).json({ error: "Missing solution content for flashcard deck generation." });
      }

      let ai;
      try {
        ai = getGeminiClient();
      } catch (err: any) {
        return res.status(500).json({
          error: "API Key Missing",
          message: "Please configure your GEMINI_API_KEY in Settings > Secrets to generate Flashcard decks.",
        });
      }

      const promptText = `Analyze the following academic homework solution which belongs to the subject "${subject || "General"}". 
Extract 4 to 6 critical concepts, formulas, definitions, key arguments, or verification steps from it.
Create a series of interactive flashcard questions and answers to help the student revise these concepts. 
Each card must contain:
1. "question": A bite-sized concept question, core formula query, or puzzle. Keep it short (under 75 characters).
2. "answer": A clear, concise, direct explanatory answer. Keep it informative yet compact (under 160 characters).

Return ONLY a JSON array containing these objects. Ensure no Markdown formatting wrapping the list.`;

      const systemInstruction = "You are a master academic curriculum builder. You specialize in generating high-retention flashcard questions and answers for test reviews. Always output valid JSON strictly as configured in responseSchema.";
      
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: {
          systemInstruction,
          temperature: 0.4,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: {
                  type: Type.STRING,
                  description: "Revision or retrieval question about a term, step, or concept from the homework.",
                },
                answer: {
                  type: Type.STRING,
                  description: "Direct, precise answer or solution details answering the question.",
                },
              },
              required: ["question", "answer"],
            },
          },
        },
      });

      const cardsText = response.text || "[]";
      let parsedCards = [];
      try {
        parsedCards = JSON.parse(cardsText.trim());
      } catch (parseErr) {
        console.error("Failed to parse flashcards JSON response. Clean and retry.", cardsText);
        const rawString = cardsText.replace(/```json/g, "").replace(/```/g, "").trim();
        parsedCards = JSON.parse(rawString);
      }

      return res.json({ flashcards: parsedCards });
    } catch (error: any) {
      console.error("Error in /api/flashcards:", error);
      return res.status(500).json({
        error: "Flashcards Generation Failed",
        message: error.message || "Could not construct revision flashcards deck.",
      });
    }
  });

  // --- Serve Standalone HTML version ---
  app.get("/homework_solver_standalone.html", (req, res) => {
    res.sendFile(path.join(process.cwd(), "homework_solver_standalone.html"));
  });

  // --- Serve Client Bundle ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Homework Solver Server is active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
