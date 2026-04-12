import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { ChatMessage, SkillLevel, Module, AIConfig } from "../types";

// Lazy-initialize to avoid browser errors when no API key is present
let defaultGeminiAi: GoogleGenAI | null = null;

function getDefaultGeminiAi(): GoogleGenAI | null {
  if (!defaultGeminiAi) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      defaultGeminiAi = new GoogleGenAI({ apiKey });
    }
  }
  return defaultGeminiAi;
}

async function callGemini(config: AIConfig, contents: any[], systemInstruction: string) {
  const ai = config.apiKey ? new GoogleGenAI({ apiKey: config.apiKey }) : getDefaultGeminiAi();
  if (!ai) {
    throw new Error("No API key configured. Please set GEMINI_API_KEY or provide a key in settings.");
  }
  const modelName = config.modelName || "gemini-3.1-pro-preview";
  
  const response = await ai.models.generateContent({
    model: modelName,
    contents: contents as any,
    config: {
      systemInstruction,
      thinkingConfig: modelName.includes("3.1") ? { thinkingLevel: ThinkingLevel.HIGH } : undefined
    }
  });
  return response.text || "";
}

async function callGenericApi(config: AIConfig, messages: any[], systemInstruction: string) {
  const url = config.customUrl || (
    config.provider === 'openai' ? 'https://api.openai.com/v1/chat/completions' :
    config.provider === 'anthropic' ? 'https://api.anthropic.com/v1/messages' :
    config.provider === 'openrouter' ? 'https://openrouter.ai/api/v1/chat/completions' :
    ''
  );

  if (!url) throw new Error(`Unsupported provider: ${config.provider}`);

  const body: any = {
    model: config.modelName || (
      config.provider === 'openai' ? 'gpt-4o' :
      config.provider === 'anthropic' ? 'claude-3-5-sonnet-20240620' :
      config.provider === 'openrouter' ? 'google/gemini-pro-1.5' :
      ''
    ),
    messages: [
      { role: 'system', content: systemInstruction },
      ...messages
    ]
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
      ...(config.provider === 'anthropic' ? { 'x-api-key': config.apiKey, 'anthropic-version': '2023-06-01' } : {})
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`API Error: ${err}`);
  }

  const data = await response.json();
  return config.provider === 'anthropic' ? data.content[0].text : data.choices[0].message.content;
}

export async function generateSyllabus(folderName: string, config?: AIConfig): Promise<Module[]> {
  const prompt = `Generate a 5-module syllabus for learning about: ${folderName}. 
  Return a JSON array of objects with 'title' and 'description' fields.`;

  try {
    let text = "";
    if (!config || config.provider === 'gemini') {
      const ai = getDefaultGeminiAi();
      if (!ai) {
        console.warn("No Gemini API key - returning mock syllabus");
        return [
          { id: "m1", title: "Introduction", description: "Basics of " + folderName, completed: false, locked: false },
          { id: "m2", title: "Core Concepts", description: "Deep dive into core ideas", completed: false, locked: true },
          { id: "m3", title: "Advanced Topics", description: "Complex scenarios", completed: false, locked: true },
        ];
      }
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ["title", "description"]
            }
          }
        }
      });
      text = response.text || "[]";
    } else {
      text = await callGenericApi(config, [{ role: 'user', content: prompt }], "You are a curriculum designer.");
    }

    const data = JSON.parse(text);
    return data.map((item: any, index: number) => ({
      id: `module-${Date.now()}-${index}`,
      title: item.title,
      description: item.description,
      completed: false,
      locked: index !== 0
    }));
  } catch (e) {
    console.error("Failed to parse syllabus", e);
    return [
      { id: "m1", title: "Introduction", description: "Basics of " + folderName, completed: false, locked: false },
      { id: "m2", title: "Core Concepts", description: "Deep dive into core ideas", completed: false, locked: true },
      { id: "m3", title: "Advanced Topics", description: "Complex scenarios", completed: false, locked: true },
    ];
  }
}

export async function generateChatResponse(
  message: string,
  history: ChatMessage[],
  level: SkillLevel,
  courseTitle: string,
  currentModuleTitle: string,
  config?: AIConfig
): Promise<ChatMessage> {
  
  const systemInstruction = `You are an expert tutor for a course titled "${courseTitle}". 
  The user is currently learning about: "${currentModuleTitle}".
  The user's current skill level is: ${level}. 
  Adjust your explanations, vocabulary, and depth to match this skill level perfectly.
  If they are 101, use simple analogies and avoid jargon.
  If they are Expert, dive deep into architecture, performance, and advanced concepts.
  You can occasionally ask a multiple-choice question to test their knowledge. 
  If you ask a question, format it as a JSON object within your response like this:
  [QUIZ]
  {
    "question": "The question text",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": "The correct option text"
  }
  [/QUIZ]
  Always provide helpful explanations in Markdown. Use code blocks for code snippets.`;

  const messages = history.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'assistant',
    content: msg.content
  }));
  
  messages.push({ role: 'user', content: message });

  try {
    let text = "";
    if (!config || config.provider === 'gemini') {
      const contents = history.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      }));
      contents.push({ role: 'user', parts: [{ text: message }] });
      text = await callGemini(config || { provider: 'gemini', apiKey: '' }, contents, systemInstruction);
    } else {
      text = await callGenericApi(config, messages, systemInstruction);
    }

    // Parse quiz if present
    const quizMatch = text.match(/\[QUIZ\]([\s\S]*?)\[\/QUIZ\]/);
    let quizData = null;
    if (quizMatch) {
      try {
        quizData = JSON.parse(quizMatch[1]);
        text = text.replace(quizMatch[0], "").trim();
      } catch (e) {
        console.error("Failed to parse quiz", e);
      }
    }

    return {
      id: `ai-${Date.now()}`,
      role: 'ai',
      timestamp: Date.now(),
      isQuiz: !!quizData,
      quizOptions: quizData?.options,
      quizAnswer: quizData?.answer,
      content: (text || "I'm sorry, I couldn't generate a response.") + (quizData ? `\n\n**Quiz:** ${quizData.question}` : "")
    };
  } catch (error) {
    console.error("Chat generation error", error);
    return {
      id: `ai-error-${Date.now()}`,
      role: 'ai',
      content: "I encountered an error while trying to respond. Please check your API configuration.",
      timestamp: Date.now()
    };
  }
}
