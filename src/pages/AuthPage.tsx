import React, { useState } from 'react';
import { Send, Moon, Sun, Sparkles } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useUIStore } from '../store/useUIStore';

export const AuthPage: React.FC = () => {
  const { login, register, loginDemo, isLoading, error, clearError } = useAuthStore();
  const { darkMode, toggleDarkMode } = useUIStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('alexmercer');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('demo1234');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      await login(username, password);
    } else {
      await register({ name, username, phone, password });
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F4F4F5] dark:bg-[#0F0F0F] flex flex-col items-center justify-center p-4 relative">
      <button
        onClick={toggleDarkMode}
        className="absolute top-5 right-5 p-2.5 rounded-full bg-white dark:bg-tg-bg-dark shadow-sm border border-tg-border-light dark:border-tg-border-dark text-tg-text-secondary dark:text-white hover:text-tg-blue transition"
        title="Toggle Theme"
      >
        {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>

      <div className="w-full max-w-[400px] bg-white dark:bg-tg-bg-dark rounded-3xl shadow-tg-modal border border-tg-border-light dark:border-tg-border-dark p-8">
        <div className="flex flex-col items-center text-center mb-7">
          <div className="w-20 h-20 rounded-full bg-tg-blue flex items-center justify-center text-white shadow-md mb-4">
            <Send className="w-9 h-9 -ml-0.5" />
          </div>
          <h1 className="text-[24px] font-bold text-tg-text-primary dark:text-white">
            Sign in to Telegram Web
          </h1>
          <p className="text-[13.5px] text-tg-text-secondary dark:text-tg-text-dark-secondary mt-1.5">
            {mode === 'login'
              ? 'Enter your username and password, or launch instant Demo Mode.'
              : 'Create a new account to start messaging in real time.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-500/10 text-red-500 text-[13px] font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-[12px] font-semibold text-tg-text-secondary mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    clearError();
                    setName(e.target.value);
                  }}
                  placeholder="Alex Mercer"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F4F4F5] dark:bg-[#2C2C2E] text-[14.5px] text-tg-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-tg-blue"
                  required
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-tg-text-secondary mb-1">
                  Phone Number (optional)
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 415 555 0199"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F4F4F5] dark:bg-[#2C2C2E] text-[14.5px] text-tg-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-tg-blue"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-[12px] font-semibold text-tg-text-secondary mb-1">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => {
                clearError();
                setUsername(e.target.value);
              }}
              placeholder="@alexmercer"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F4F4F5] dark:bg-[#2C2C2E] text-[14.5px] text-tg-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-tg-blue"
              required
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-tg-text-secondary mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                clearError();
                setPassword(e.target.value);
              }}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F4F4F5] dark:bg-[#2C2C2E] text-[14.5px] text-tg-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-tg-blue"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-tg-blue hover:bg-tg-blue-dark text-white font-semibold text-[15px] transition disabled:opacity-60"
          >
            {isLoading
              ? 'Please wait...'
              : mode === 'login'
                ? 'NEXT'
                : 'CREATE ACCOUNT'}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3">
          <div className="flex-1 h-px bg-tg-border-light dark:bg-tg-border-dark" />
          <span className="text-[12px] text-tg-text-secondary">or</span>
          <div className="flex-1 h-px bg-tg-border-light dark:bg-tg-border-dark" />
        </div>

        <button
          onClick={loginDemo}
          className="w-full py-2.5 rounded-xl bg-tg-blue/10 hover:bg-tg-blue/20 text-tg-blue font-semibold text-[14px] flex items-center justify-center gap-2 transition"
        >
          <Sparkles className="w-4 h-4" />
          Continue in Instant Demo Mode
        </button>

        <div className="mt-5 text-center">
          <button
            onClick={() => {
              clearError();
              setMode(mode === 'login' ? 'register' : 'login');
            }}
            className="text-[13.5px] font-medium text-tg-blue hover:underline"
          >
            {mode === 'login'
              ? 'New here? Create an account'
              : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
};
