import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppStore } from '../store/useAppStore';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Container } from './primitives/Layout';
import { useToast } from './primitives/Toast';
import { Modal } from './primitives/Modal';
import { Settings } from './Settings';
import { 
  UploadCloud, Moon, Sun, LogOut, BookOpen, CheckCircle2, 
  GraduationCap, Settings as SettingsIcon, FolderOpen, FileText,
  Sparkles, Zap, Brain, Target, Rocket, Play
} from 'lucide-react';
import { SkillLevel, Course } from '../types';
import { generateSyllabus } from '../services/ai';

export function Dashboard({ onSelectCourse }: { onSelectCourse: (course: Course) => void }) {
  const { user, setUser, updateUserLevel, addCourse, theme, toggleTheme } = useAppStore();
  const { addToast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [aiProgress, setAiProgress] = useState(0);
  const [showAiDemo, setShowAiDemo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  if (!user) return null;

  const levels: { value: SkillLevel; label: string; desc: string }[] = [
    { value: '101', label: 'Beginner', desc: 'Foundational concepts' },
    { value: 'Intermediate', label: 'Intermediate', desc: 'Practical skills' },
    { value: 'Advanced', label: 'Advanced', desc: 'Deep expertise' },
    { value: 'Expert', label: 'Expert', desc: 'Mastery level' },
  ];

  const demoCourses = [
    { title: 'Intro to Machine Learning', modules: 8, lessons: 32 },
    { title: 'Advanced React Architecture', modules: 6, lessons: 24 },
    { title: 'Cybersecurity Fundamentals', modules: 10, lessons: 40 },
  ];

  const processFiles = async (files: FileList | File[]) => {
    setIsUploading(true);
    setAiProgress(0);
    setShowAiDemo(true);
    
    try {
      const fileData: { name: string; content: string; path: string }[] = [];
      const courseName = files[0]?.webkitRelativePath?.split('/')[0] || files[0]?.name.split('.')[0] || "New Course";

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.size > 1024 * 1024) continue;
        const content = await file.text();
        fileData.push({
          name: file.name,
          content,
          path: (file as any).webkitRelativePath || file.name
        });
        setAiProgress(Math.round((i / files.length) * 30));
      }

      if (fileData.length === 0) {
        throw new Error("No valid files found. Maximum size is 1MB per file.");
      }

      setAiProgress(40);
      await new Promise(r => setTimeout(r, 500));
      setAiProgress(60);
      
      const syllabus = await generateSyllabus(courseName, user.aiConfig);
      setAiProgress(90);
      
      const newCourse: Course = {
        id: `course-${Date.now()}`,
        title: courseName,
        syllabus,
        progress: 0,
        chatHistory: [],
        currentModuleId: syllabus[0]?.id || null,
        files: fileData
      };
      
      setAiProgress(100);
      addCourse(newCourse);
      addToast({ type: 'success', title: 'Course created!', description: `"${courseName}" is ready to learn.` });
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to create course', description: err.message });
    } finally {
      setIsUploading(false);
      setTimeout(() => setShowAiDemo(false), 1000);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (folderInputRef.current) folderInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) processFiles(e.dataTransfer.files);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Settings isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 space-y-10">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-primary to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary/25">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg">The Instructor</h1>
              <p className="text-xs text-muted-foreground">AI-Powered Learning</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => setIsSettingsOpen(true)} icon={<SettingsIcon size={18} />} />
            <Button variant="ghost" size="sm" onClick={toggleTheme} icon={theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />} />
            <Button variant="ghost" size="sm" onClick={() => setShowLogoutConfirm(true)} icon={<LogOut size={18} />} />
          </div>
        </header>

        {/* Hero Section */}
        <section className="text-center space-y-6 py-8">
          <div className="space-y-4">
            <Badge variant="secondary" className="rounded-full px-4 py-1.5 text-sm">
              <Sparkles size={14} className="mr-1.5 text-primary" />
              Welcome back, {user.name}
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Turn Any Documents Into a{' '}
              <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                Structured AI Course
              </span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Upload PDFs, notes, or code. Get lessons, quizzes, and adaptive learning—instantly.
            </p>
          </div>

          {/* Primary CTA */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Button 
              size="lg" 
              onClick={() => fileInputRef.current?.click()}
              icon={<Rocket size={18} />}
              className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-lg shadow-primary/25 text-base px-8"
            >
              Create My First Course
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              icon={<Play size={18} />}
              className="text-base px-6"
            >
              View Demo
            </Button>
          </div>
        </section>

        {/* Two Column: Upload + AI Preview */}
        <section className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Upload Zone */}
          <div className="lg:col-span-3 relative">
            <input type="file" ref={fileInputRef} onChange={(e) => e.target.files && processFiles(e.target.files)} className="hidden" multiple />
            <input type="file" ref={folderInputRef} onChange={(e) => e.target.files && processFiles(e.target.files)} className="hidden" {...({ webkitdirectory: "", directory: "" } as any)} />
            
            <motion.div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              animate={{ 
                borderColor: isDragging ? 'hsl(var(--primary))' : 'hsl(var(--border))',
                scale: isDragging ? 1.02 : 1
              }}
              className={`relative rounded-2xl border-2 border-dashed p-8 transition-all ${
                isDragging 
                  ? 'bg-primary/5 border-primary shadow-lg shadow-primary/10' 
                  : 'hover:border-primary/50 hover:bg-muted/30'
              }`}
            >
              <AnimatePresence>
                {isUploading && (
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-10 bg-background/95 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center"
                  >
                    <div className="relative">
                      <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                      <Brain className="absolute inset-0 m-auto w-6 h-6 text-primary" />
                    </div>
                    <p className="mt-6 font-semibold text-lg">Creating your course...</p>
                    <div className="mt-3 w-48 h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-gradient-to-r from-primary to-purple-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${aiProgress}%` }}
                      />
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{aiProgress}% complete</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-purple-500/10 flex items-center justify-center mb-4">
                  <UploadCloud className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold text-xl mb-2">Upload Materials</h3>
                <p className="text-muted-foreground mb-6 max-w-sm">
                  Drag files or an entire folder. We'll extract topics, build modules, and generate quizzes.
                </p>
                <div className="flex gap-3">
                  <Button 
                    variant="primary" 
                    onClick={() => fileInputRef.current?.click()} 
                    icon={<FileText size={16} />}
                  >
                    Choose Files
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => folderInputRef.current?.click()} 
                    icon={<FolderOpen size={16} />}
                  >
                    Choose Folder
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-4">
                  PDF, MD, TXT, JS, TS, PY • Max 1MB per file
                </p>
              </div>
            </motion.div>
          </div>

          {/* AI Preview Panel */}
          <div className="lg:col-span-2">
            <Card className="h-full bg-gradient-to-br from-card to-muted/30 border-primary/20">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Brain size={16} className="text-primary" />
                  </div>
                  <CardTitle className="text-base">What AI Does</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { icon: Target, label: 'Extracts Topics', desc: 'Identifies key concepts' },
                  { icon: BookOpen, label: 'Builds Modules', desc: 'Structures lessons' },
                  { icon: Zap, label: 'Generates Quizzes', desc: 'Tests knowledge' },
                  { icon: Sparkles, label: 'Adapts to You', desc: 'Personalizes pace' },
                ].map((item, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <item.icon size={14} className="text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Difficulty Level */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">Difficulty Level</h3>
              <p className="text-sm text-muted-foreground">AI adjusts depth, pace, and quiz complexity</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {levels.map((level) => (
              <motion.button
                key={level.value}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => updateUserLevel(level.value)}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  user.level === level.value
                    ? 'border-primary bg-primary/10 shadow-lg shadow-primary/10'
                    : 'border-border hover:border-primary/50 hover:bg-muted/50'
                }`}
              >
                <p className="font-semibold">{level.label}</p>
                <p className="text-xs text-muted-foreground">{level.desc}</p>
              </motion.button>
            ))}
          </div>
        </section>

        {/* Courses Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-xl">Your Courses</h3>
              <p className="text-sm text-muted-foreground">Continue learning where you left off</p>
            </div>
            {user.courses.length > 0 && (
              <Badge variant="secondary" className="rounded-full">
                {user.courses.length} Active
              </Badge>
            )}
          </div>

          {user.courses.length === 0 ? (
            <div className="space-y-6">
              {/* Ghost Course Cards */}
              <p className="text-sm text-muted-foreground text-center">
                Here's what your AI courses will look like:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {demoCourses.map((course, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="relative group"
                  >
                    <Card className="h-full opacity-60 hover:opacity-100 transition-opacity border-dashed">
                      <CardHeader>
                        <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center mb-3">
                          <BookOpen size={18} className="text-muted-foreground" />
                        </div>
                        <CardTitle className="text-base line-clamp-2">{course.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex gap-4 text-xs text-muted-foreground">
                          <span>{course.modules} modules</span>
                          <span>{course.lessons} lessons</span>
                        </div>
                      </CardContent>
                    </Card>
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent rounded-2xl pointer-events-none" />
                  </motion.div>
                ))}
              </div>
              
              {/* Empty State CTA */}
              <div className="text-center py-6">
                <Button 
                  size="lg"
                  onClick={() => fileInputRef.current?.click()}
                  icon={<Rocket size={18} />}
                  className="bg-gradient-to-r from-primary to-purple-600 shadow-lg shadow-primary/25"
                >
                  Create Your First Course
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {user.courses.map((course) => (
                <CourseCard key={course.id} course={course} onClick={() => onSelectCourse(course)} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Logout Confirmation Modal */}
      <Modal
        open={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        title="Sign Out"
        description="Are you sure you want to sign out? Your progress is saved locally."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowLogoutConfirm(false)}>Cancel</Button>
            <Button variant="destructive" onClick={() => { setUser(null); setShowLogoutConfirm(false); }}>Sign Out</Button>
          </>
        }
      />
    </div>
  );
}

function CourseCard({ course, onClick }: { course: Course; onClick: () => void }) {
  const completedCount = course.syllabus.filter(m => m.completed).length;
  
  return (
    <motion.div whileHover={{ y: -4, scale: 1.01 }} transition={{ duration: 0.2 }}>
      <Card className="h-full flex flex-col cursor-pointer group hover:shadow-xl hover:border-primary/30 transition-all" onClick={onClick}>
        <CardHeader>
          <div className="flex items-start justify-between mb-2">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary/10 to-purple-500/10 flex items-center justify-center group-hover:from-primary group-hover:to-purple-600 transition-all group-hover:text-white">
              <BookOpen size={20} />
            </div>
            <Badge variant={course.progress === 100 ? 'default' : 'secondary'} className="rounded-full text-xs">
              {course.progress === 100 ? 'Complete' : `${course.progress}%`}
            </Badge>
          </div>
          <CardTitle className="line-clamp-2 text-base">{course.title}</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 space-y-3">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Progress</span>
              <span>{course.progress}%</span>
            </div>
            <Progress value={course.progress} className="h-2" />
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <CheckCircle2 size={12} />
              {completedCount}/{course.syllabus.length} modules
            </span>
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" size="md">
            {course.progress === 0 ? 'Start Learning' : 'Continue'}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
