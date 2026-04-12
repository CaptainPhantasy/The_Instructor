export type SkillLevel = '101' | 'Intermediate' | 'Advanced' | 'Expert';

export type AIProvider = 'gemini' | 'openai' | 'anthropic' | 'openrouter' | 'custom';

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  customUrl?: string;
  modelName?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: number;
  isQuiz?: boolean;
  quizOptions?: string[];
  quizAnswer?: string;
  quizUserAnswer?: string;
  quizFeedback?: string;
  isCorrect?: boolean;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  locked: boolean;
  content?: string; // AI generated content for the module
}

export interface Course {
  id: string;
  title: string;
  syllabus: Module[];
  progress: number;
  chatHistory: ChatMessage[];
  currentModuleId: string | null;
  files?: { name: string; content: string; path: string }[];
}

export interface UserProfile {
  name: string;
  level: SkillLevel;
  courses: Course[];
  aiConfig?: AIConfig;
}
