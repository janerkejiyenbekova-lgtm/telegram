import React, { useEffect } from 'react';
import { useAuthStore } from './store/useAuthStore';
import { AuthPage } from './pages/AuthPage';
import { MainLayout } from './pages/MainLayout';

export function App() {
  const { currentUser, initAuth } = useAuthStore();

  useEffect(() => {
    initAuth();
  }, []);

  if (!currentUser) {
    return <AuthPage />;
  }

  return <MainLayout />;
}

export default App;
