import React, { useState } from 'react';
import { AppProvider, useAppStore } from './store/useAppStore';
import { ToastProvider } from './components/primitives/Toast';
import { AuthScreen } from './components/AuthScreen';
import { Dashboard } from './components/Dashboard';
import { Classroom } from './components/Classroom';
import { Course } from './types';

function AppContent() {
  const { user } = useAppStore();
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  if (!user) {
    return <AuthScreen />;
  }

  if (selectedCourseId) {
    return (
      <Classroom 
        courseId={selectedCourseId} 
        onBack={() => setSelectedCourseId(null)} 
      />
    );
  }

  return (
    <Dashboard 
      onSelectCourse={(course: Course) => setSelectedCourseId(course.id)} 
    />
  );
}

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AppProvider>
  );
}
