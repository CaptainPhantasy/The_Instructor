import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useToast } from './primitives/Toast';
import { AIProvider, AIConfig } from '../types';
import { Settings as SettingsIcon, X, Shield, Cpu, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function Settings({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const { user, updateAIConfig } = useAppStore();
  const { addToast } = useToast();
  const [config, setConfig] = useState<AIConfig>(user?.aiConfig || {
    provider: 'gemini',
    apiKey: '',
    modelName: 'gemini-3.1-pro-preview'
  });

  const handleSave = () => {
    updateAIConfig(config);
    addToast({ type: 'success', title: 'Settings saved', description: 'Your AI configuration has been updated.' });
    onClose();
  };

  const providers: { id: AIProvider, name: string, icon: any, desc: string }[] = [
    { id: 'gemini', name: 'Google Gemini', icon: Shield, desc: 'Fast & Reliable' },
    { id: 'openai', name: 'OpenAI', icon: Cpu, desc: 'GPT-4o / GPT-4' },
    { id: 'anthropic', name: 'Anthropic', icon: Globe, desc: 'Claude 3.5' },
    { id: 'openrouter', name: 'OpenRouter', icon: Globe, desc: 'Unified Access' },
    { id: 'custom', name: 'Custom API', icon: SettingsIcon, desc: 'Self-Hosted' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-background/80 backdrop-blur-xl overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-full max-w-2xl my-auto"
          >
            <Card className="border-border shadow-2xl rounded-3xl bg-card flex flex-col max-h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-3rem)]">
              <CardHeader className="flex flex-row items-center justify-between p-6 sm:p-8 pb-4 shrink-0">
                <div className="space-y-1">
                  <CardTitle className="text-2xl font-bold tracking-tight">AI Engine</CardTitle>
                  <CardDescription className="text-sm font-medium">Configure your preferred intelligence provider.</CardDescription>
                </div>
                <Button variant="ghost" size="sm" onClick={onClose} className="rounded-xl w-8 h-8" icon={<X size={20} />} />
              </CardHeader>
              <CardContent className="p-6 sm:p-8 space-y-8 sm:space-y-10 overflow-y-auto">
                <div className="space-y-4">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Select Provider</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {providers.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setConfig(prev => prev.provider === p.id ? prev : { provider: p.id, apiKey: '', modelName: '' })}
                        className={`p-4 rounded-2xl border-2 text-left transition-all duration-300 flex flex-col gap-3 ${
                          config.provider === p.id 
                          ? 'border-primary bg-primary/5 shadow-lg shadow-primary/5' 
                          : 'border-border hover:border-primary/30 hover:bg-muted/50'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${config.provider === p.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                          <p.icon size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-sm">{p.name}</p>
                          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{p.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-6 bg-muted/30 p-6 rounded-3xl border border-border">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">API key (this session only)</label>
                    <Input
                      type="password"
                      placeholder="Enter your secret API key"
                      value={config.apiKey}
                      onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                      className="h-12 rounded-xl border-border bg-background"
                    />
                  </div>

                  {config.provider === 'custom' && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Endpoint URL</label>
                      <Input
                        placeholder="https://api.example.com/v1/chat/completions"
                        value={config.customUrl || ''}
                        onChange={(e) => setConfig({ ...config, apiKey: '', customUrl: e.target.value })}
                        className="h-12 rounded-xl border-border bg-background"
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Model Identifier</label>
                    <Input
                      placeholder="e.g. gpt-4o, claude-3-5-sonnet"
                      value={config.modelName}
                      onChange={(e) => setConfig({ ...config, modelName: e.target.value })}
                      className="h-12 rounded-xl border-border bg-background"
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="p-6 sm:p-8 pt-0 flex justify-end gap-3 shrink-0">
                <Button variant="ghost" onClick={onClose} className="rounded-xl px-6 font-bold">Cancel</Button>
                <Button onClick={handleSave} className="rounded-xl px-8 font-bold shadow-lg shadow-primary/20">Apply Changes</Button>
              </CardFooter>
            </Card>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
