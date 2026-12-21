import React, { createContext, useContext, ReactNode, useEffect } from 'react';
import { UserProfile, Course, ChatMessage, SkillLevel, AIConfig } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface AppState {
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  updateUserLevel: (level: SkillLevel) => void;
  updateAIConfig: (config: AIConfig) => void;
  addCourse: (course: Course) => void;
  updateCourse: (courseId: string, updates: Partial<Course>) => void;
  addChatMessage: (courseId: string, message: ChatMessage) => void;
  updateChatMessage: (courseId: string, messageId: string, updates: Partial<ChatMessage>) => void;
  completeModule: (courseId: string, moduleId: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useLocalStorage<UserProfile | null>('instructor_user', null);
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('instructor_theme', 'dark');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const updateUserLevel = (level: SkillLevel) => {
    if (user) {
      setUser({ ...user, level });
    }
  };

  const updateAIConfig = (config: AIConfig) => {
    if (user) {
      setUser({ ...user, aiConfig: config });
    }
  };

  const addCourse = (course: Course) => {
    if (user) {
      setUser({ ...user, courses: [course, ...user.courses] });
    }
  };

  const updateCourse = (courseId: string, updates: Partial<Course>) => {
    if (user) {
      setUser({
        ...user,
        courses: user.courses.map(c => c.id === courseId ? { ...c, ...updates } : c)
      });
    }
  };

  const addChatMessage = (courseId: string, message: ChatMessage) => {
    if (user) {
      setUser({
        ...user,
        courses: user.courses.map(c => {
          if (c.id === courseId) {
            return { ...c, chatHistory: [...c.chatHistory, message] };
          }
          return c;
        })
      });
    }
  };

  const updateChatMessage = (courseId: string, messageId: string, updates: Partial<ChatMessage>) => {
    if (user) {
      setUser({
        ...user,
        courses: user.courses.map(c => {
          if (c.id === courseId) {
            return {
              ...c,
              chatHistory: c.chatHistory.map(m => m.id === messageId ? { ...m, ...updates } : m)
            };
          }
          return c;
        })
      });
    }
  };

  const completeModule = (courseId: string, moduleId: string) => {
    if (user) {
      setUser({
        ...user,
        courses: user.courses.map(c => {
          if (c.id === courseId) {
            const updatedSyllabus = c.syllabus.map((m, index, arr) => {
              if (m.id === moduleId) {
                return { ...m, completed: true };
              }
              // Unlock the next module
              if (index > 0 && arr[index - 1].id === moduleId) {
                return { ...m, locked: false };
              }
              return m;
            });
            const completedCount = updatedSyllabus.filter(m => m.completed).length;
            const progress = Math.round((completedCount / updatedSyllabus.length) * 100);
            
            // Find next current module
            const nextModule = updatedSyllabus.find(m => !m.completed && !m.locked);

            return { 
              ...c, 
              syllabus: updatedSyllabus, 
              progress,
              currentModuleId: nextModule ? nextModule.id : c.currentModuleId
            };
          }
          return c;
        })
      });
    }
  };

  return (
    <AppContext.Provider value={{
      user, setUser, updateUserLevel, updateAIConfig, addCourse, updateCourse, addChatMessage, updateChatMessage, completeModule, theme, toggleTheme
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppStore must be used within an AppProvider');
  }
  return context;
}
