import React, { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Course, ChatMessage, Module, SkillLevel } from '../types';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Circle, 
  Lock, 
  Send, 
  ChevronRight, 
  Menu, 
  X, 
  Moon, 
  Sun,
  Copy,
  Check,
  GraduationCap,
  AlertCircle,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { generateChatResponse } from '../services/ai';

const CodeBlock = ({ language, value }: { language: string, value: string }) => {
  const [copied, setCopied] = useState(false);
  const { theme } = useAppStore();

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group my-4">
      <div className="absolute right-2 top-2 z-10">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 bg-zinc-800/50 hover:bg-zinc-800 text-white border-none"
          onClick={handleCopy}
          icon={copied ? <Check size={14} /> : <Copy size={14} />}
        />
      </div>
      <SyntaxHighlighter
        language={language || 'text'}
        style={theme === 'dark' ? vscDarkPlus : vs}
        customStyle={{
          margin: 0,
          borderRadius: '0.75rem',
          fontSize: '0.875rem',
        }}
      >
        {value}
      </SyntaxHighlighter>
    </div>
  );
};

const QuizCard = ({ message, onAnswer }: { message: ChatMessage, onAnswer: (answer: string) => void }) => {
  if (!message.isQuiz || !message.quizOptions) return null;

  return (
    <Card className="my-4 border-indigo-200 dark:border-indigo-900 bg-indigo-50/30 dark:bg-indigo-900/10">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <GraduationCap size={16} className="text-indigo-600" />
          Knowledge Check
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-2">
          {message.quizOptions.map((option) => {
            const isSelected = message.quizUserAnswer === option;
            const isCorrect = message.quizAnswer === option;
            const showResult = !!message.quizUserAnswer;

            // Determine button styling based on quiz state
            let variant: "outline" | "primary" = "outline";
            let resultClassName = "";
            if (showResult) {
              if (isCorrect) {
                resultClassName = 'bg-green-600 hover:bg-green-700 text-white border-none';
              } else if (isSelected && !isCorrect) {
                resultClassName = 'bg-red-600 hover:bg-red-700 text-white border-none';
              }
            } else if (isSelected) {
              variant = "primary";
            }

            return (
              <Button
                key={option}
                variant={variant}
                className={`justify-start h-auto py-3 px-4 text-left whitespace-normal ${resultClassName}`}
                onClick={() => !showResult && onAnswer(option)}
                disabled={showResult}
              >
                <span className="flex-1">{option}</span>
                {showResult && isCorrect && <CheckCircle2 size={16} className="ml-2" />}
                {showResult && isSelected && !isCorrect && <AlertCircle size={16} className="ml-2" />}
              </Button>
            );
          })}
        </div>
        
        <AnimatePresence>
          {message.quizUserAnswer && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 rounded-lg text-sm flex items-start gap-2 ${
                message.isCorrect ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
              }`}
            >
              {message.isCorrect ? <ThumbsUp size={16} className="mt-0.5" /> : <ThumbsDown size={16} className="mt-0.5" />}
              <p>{message.quizFeedback || (message.isCorrect ? "Correct! Great job." : `Incorrect. The correct answer was: ${message.quizAnswer}`)}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
};

export function Classroom({ courseId, onBack }: { courseId: string, onBack: () => void }) {
  const { user, updateUserLevel, addChatMessage, updateChatMessage, completeModule, theme, toggleTheme } = useAppStore();
  const course = user?.courses.find(c => c.id === courseId);
  
  const [input, setInput] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [course?.chatHistory, isLoading]);

  if (!user || !course) return null;

  const currentModule = course.syllabus.find(m => m.id === course.currentModuleId) || course.syllabus[0];

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: Date.now()
    };

    addChatMessage(courseId, userMessage);
    setInput('');
    setIsLoading(true);

    try {
      const aiResponse = await generateChatResponse(
        userMessage.content,
        course.chatHistory,
        user.level,
        course.title,
        currentModule.title,
        user.aiConfig
      );
      addChatMessage(courseId, aiResponse);
    } catch (error) {
      console.error("Failed to get AI response", error);
      addChatMessage(courseId, {
        id: `error-${Date.now()}`,
        role: 'ai',
        content: "I'm having trouble connecting to the AI. Please check your settings.",
        timestamp: Date.now()
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuizAnswer = (messageId: string, answer: string) => {
    const message = course.chatHistory.find(m => m.id === messageId);
    if (!message) return;

    const isCorrect = message.quizAnswer === answer;
    updateChatMessage(courseId, messageId, {
      quizUserAnswer: answer,
      isCorrect,
      quizFeedback: isCorrect ? "Excellent! You've grasped this concept perfectly." : "Not quite. Let's review this topic again."
    });
  };

  const handleNextTopic = () => {
    if (currentModule) {
      completeModule(courseId, currentModule.id);
    }
  };

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden selection:bg-primary/20">
      {/* Sidebar - Syllabus */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: -320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -320, opacity: 0 }}
            className="fixed inset-y-0 left-0 z-50 w-80 bg-card/50 backdrop-blur-xl border-r border-border/40 flex flex-col lg:relative lg:translate-x-0 shadow-2xl lg:shadow-none"
          >
            <div className="p-6 border-b border-border/40 flex items-center justify-between bg-muted/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-primary to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/25">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-base tracking-tight">Syllabus</h3>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">Course Structure</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" className="lg:hidden rounded-xl hover:bg-background/80 w-8 h-8" onClick={() => setIsSidebarOpen(false)} icon={<X size={20} />} />
            </div>
            
            <ScrollArea className="flex-1 px-4 py-6">
              <div className="space-y-2">
                {course.syllabus.map((module, index) => (
                  <motion.div
                    key={module.id}
                    whileHover={!module.locked ? { x: 4, backgroundColor: 'var(--muted)' } : {}}
                    className={`group p-4 rounded-2xl border transition-all duration-300 cursor-pointer relative overflow-hidden ${
                      module.id === course.currentModuleId
                        ? 'bg-primary/5 border-primary/30 shadow-sm'
                        : module.locked
                        ? 'opacity-40 border-transparent cursor-not-allowed'
                        : 'border-transparent hover:border-border/40'
                    }`}
                  >
                    {module.id === course.currentModuleId && (
                      <motion.div 
                        layoutId="active-module"
                        className="absolute left-0 top-0 bottom-0 w-1 bg-primary"
                      />
                    )}
                    <div className="flex items-start gap-4">
                      <div className="mt-1 shrink-0">
                        {module.completed ? (
                          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-green-500/20">
                            <CheckCircle2 size={14} strokeWidth={3} />
                          </div>
                        ) : module.locked ? (
                          <div className="w-6 h-6 flex items-center justify-center text-muted-foreground/40">
                            <Lock size={16} />
                          </div>
                        ) : (
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${module.id === course.currentModuleId ? 'border-primary' : 'border-muted-foreground/20'}`}>
                            {module.id === course.currentModuleId && <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />}
                          </div>
                        )}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-muted-foreground/50">{(index + 1).toString().padStart(2, '0')}</span>
                          <p className={`font-bold text-sm leading-tight transition-colors ${module.id === course.currentModuleId ? 'text-primary' : 'group-hover:text-foreground'}`}>
                            {module.title}
                          </p>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2 font-medium opacity-80">
                          {module.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </ScrollArea>

            <div className="p-8 border-t border-border/40 bg-muted/30 space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground opacity-60">Overall Mastery</p>
                    <p className="text-2xl font-bold tracking-tighter">{course.progress}%</p>
                  </div>
                  <div className="text-[10px] font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
                    {course.syllabus.filter(m => m.completed).length}/{course.syllabus.length}
                  </div>
                </div>
                <Progress value={course.progress} className="h-2 rounded-full bg-muted border border-border/20" />
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-background relative">
        {/* Top Navigation */}
        <header className="h-20 border-b border-border/40 flex items-center justify-between px-6 lg:px-10 bg-background/80 backdrop-blur-xl sticky top-0 z-40">
          <div className="flex items-center gap-6">
            <Button variant="ghost" size="sm" className="rounded-xl hover:bg-muted/80 border border-transparent hover:border-border/40 w-8 h-8" onClick={onBack} icon={<ArrowLeft size={18} />} />
            <div className="hidden sm:block space-y-0.5">
              <h2 className="font-bold text-base tracking-tight truncate max-w-[200px] lg:max-w-md">{course.title}</h2>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[9px] uppercase tracking-[0.15em] font-bold py-0 h-4 border-primary/30 text-primary bg-primary/5">Active Module</Badge>
                <p className="text-[11px] text-muted-foreground font-bold truncate max-w-[150px]">{currentModule.title}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1 bg-muted/30 p-1 rounded-xl border border-border/40 backdrop-blur-sm">
              {['101', 'Intermediate', 'Advanced', 'Expert'].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => updateUserLevel(lvl as SkillLevel)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${
                    user.level === lvl 
                    ? 'bg-background text-primary shadow-sm border border-border/40' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
            <div className="w-px h-6 bg-border/40 mx-1 hidden md:block" />
            <Button variant="ghost" size="sm" className="rounded-xl hover:bg-muted/80 w-8 h-8" onClick={toggleTheme} icon={theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />} />
            <Button variant="ghost" size="sm" className="lg:hidden rounded-xl hover:bg-muted/80 w-8 h-8" onClick={() => setIsSidebarOpen(true)} icon={<Menu size={18} />} />
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-hidden relative flex flex-col">
          <ScrollArea className="flex-1 px-6 lg:px-10 py-10" ref={scrollRef}>
            <div className="max-w-4xl mx-auto space-y-12 pb-40">
              {course.chatHistory.length === 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center py-20 space-y-6"
                >
                  <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-3xl flex items-center justify-center mx-auto">
                    <GraduationCap className="text-primary" size={40} />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-3xl font-bold tracking-tight">Welcome to the Classroom</h3>
                    <p className="text-muted-foreground max-w-md mx-auto text-lg leading-relaxed">
                      I've analyzed your materials and structured a custom syllabus. 
                      What would you like to dive into first?
                    </p>
                  </div>
                  <div className="flex justify-center gap-4 pt-4">
                    <Button variant="outline" size="lg" className="rounded-2xl" onClick={() => setInput(`Tell me about ${currentModule.title}`)}>
                      Start Module
                    </Button>
                    <Button variant="primary" size="lg" className="rounded-2xl" onClick={handleNextTopic}>
                      Skip to Next
                    </Button>
                  </div>
                </motion.div>
              )}

              {course.chatHistory.map((msg, idx) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[90%] lg:max-w-[80%] space-y-3`}>
                    <div className={`flex items-center gap-3 mb-1 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold shadow-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground border border-border/40'}`}>
                        {msg.role === 'user' ? user.name[0].toUpperCase() : 'AI'}
                      </div>
                      <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground opacity-50">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div
                      className={`p-6 rounded-2xl shadow-sm border transition-all duration-300 ${
                        msg.role === 'user'
                          ? 'bg-primary text-primary-foreground rounded-tr-none border-primary/20 shadow-xl shadow-primary/10'
                          : 'bg-card text-card-foreground rounded-tl-none border-border/60'
                      }`}
                    >
                      <div className={`prose prose-sm max-w-none ${msg.role === 'user' ? 'prose-invert' : 'dark:prose-invert'} leading-relaxed`}>
                        <ReactMarkdown
                          components={{
                            code({ node, inline, className, children, ...props }: any) {
                              const match = /language-(\w+)/.exec(className || '');
                              return !inline && match ? (
                                <CodeBlock
                                  language={match[1]}
                                  value={String(children).replace(/\n$/, '')}
                                  {...props}
                                />
                              ) : (
                                <code className={`${className} bg-muted/50 px-1.5 py-0.5 rounded text-xs font-mono`} {...props}>
                                  {children}
                                </code>
                              );
                            },
                          }}
                        >
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                      
                      {msg.isQuiz && (
                        <QuizCard 
                          message={msg} 
                          onAnswer={(answer) => handleQuizAnswer(msg.id, answer)} 
                        />
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-card border border-border p-6 rounded-2xl rounded-tl-none shadow-sm">
                    <div className="flex gap-2">
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          animate={{ 
                            y: [0, -6, 0],
                            opacity: [0.3, 1, 0.3]
                          }}
                          transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                          className="w-2.5 h-2.5 bg-primary rounded-full"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-10 bg-gradient-to-t from-background via-background/95 to-transparent pointer-events-none">
            <div className="max-w-4xl mx-auto pointer-events-auto">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 to-indigo-500/30 rounded-3xl blur-xl opacity-0 group-focus-within:opacity-100 transition duration-700" />
                <div className="relative flex gap-3 bg-card/80 backdrop-blur-2xl border border-border/60 p-3 rounded-3xl shadow-2xl shadow-primary/10">
                  <div className="flex-1 relative">
                    <Textarea
                      placeholder="Ask your tutor anything..."
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSend();
                        }
                      }}
                      className="min-h-[60px] max-h-[200px] resize-none py-4 px-6 border-none focus-visible:ring-0 bg-transparent text-lg font-medium placeholder:text-muted-foreground/30"
                    />
                  </div>
                  <div className="flex items-end gap-2 pb-1.5 pr-1.5">
                    <Button 
                      variant="secondary" 
                      size="lg"
                      className="rounded-2xl font-bold hidden sm:flex items-center gap-2 hover:bg-primary hover:text-primary-foreground transition-all duration-500 border border-border/40"
                      onClick={handleNextTopic}
                    >
                      <span>Next Topic</span>
                      <ChevronRight size={18} />
                    </Button>
                    <Button
                      variant="primary"
                      size="lg"
                      className="rounded-2xl shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all w-12"
                      onClick={handleSend}
                      disabled={!input.trim() || isLoading}
                      icon={<Send size={18} />}
                    />
                  </div>
                </div>
              </div>
              <p className="text-center text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mt-4 opacity-40">
                Press Enter to send • Shift + Enter for new line
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

const BookOpen = ({ size, className }: { size?: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
);
