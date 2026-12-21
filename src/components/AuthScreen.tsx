import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { GraduationCap, Sparkles, BookOpen, Zap, Brain } from 'lucide-react';
import { motion } from 'motion/react';

export function AuthScreen() {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const { setUser } = useAppStore();

  const handleEnter = () => {
    if (!name.trim()) {
      setError('Please enter your name to continue');
      return;
    }
    setUser({
      name: name.trim(),
      level: '101',
      courses: [],
      aiConfig: {
        provider: 'gemini',
        modelName: 'gemini-3.1-pro-preview',
        apiKey: ''
      }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-[-30%] left-[-20%] w-[70%] h-[70%] bg-primary/20 rounded-full blur-[180px]" />
        <div className="absolute bottom-[-30%] right-[-20%] w-[60%] h-[60%] bg-purple-500/10 rounded-full blur-[180px]" />
      </div>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Left: Hero */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center lg:text-left space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Sparkles size={16} />
            AI-Powered Learning
          </div>
          
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
            Turn Any Documents Into{' '}
            <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
              Interactive Courses
            </span>
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-md mx-auto lg:mx-0">
            Upload PDFs, notes, or code. Get personalized lessons, quizzes, and adaptive learning—instantly.
          </p>

          <div className="flex flex-wrap gap-4 justify-center lg:justify-start pt-2">
            {[
              { icon: Brain, label: 'AI-Powered' },
              { icon: BookOpen, label: 'Structured' },
              { icon: Zap, label: 'Adaptive' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                  <item.icon size={16} className="text-primary" />
                </div>
                {item.label}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right: Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="border-primary/20 shadow-2xl shadow-primary/10 bg-card/90 backdrop-blur-sm">
            <CardHeader className="text-center pt-8 pb-4">
              <div className="mx-auto w-14 h-14 bg-gradient-to-br from-primary to-purple-600 rounded-xl flex items-center justify-center text-white mb-4 shadow-lg shadow-primary/30">
                <GraduationCap size={28} />
              </div>
              <CardTitle className="text-2xl font-bold tracking-tight">Welcome</CardTitle>
              <CardDescription className="text-base mt-1">
                Enter your name to get started
              </CardDescription>
            </CardHeader>
            
            <CardContent className="px-8 pb-8 space-y-5">
              <Input
                label="What should we call you?"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => { setName(e.target.value); setError(''); }}
                onKeyDown={(e) => e.key === 'Enter' && handleEnter()}
                error={error}
                autoFocus
              />
              <Button 
                className="w-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-lg shadow-primary/25" 
                size="lg"
                onClick={handleEnter}
                disabled={!name.trim()}
              >
                Get Started
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
