import React, { useState } from 'react';
import OnboardingSimulator from './components/OnboardingSimulator';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [userSession, setUserSession] = useState<string | null>(null);

  const handleLoginSuccess = (athleteCode: string) => {
    console.log('Login efetuado com sucesso para:', athleteCode);
    setUserSession(athleteCode);
  };

  return (
    <div
      className={`min-h-screen w-full flex flex-col ${
        theme === 'light' ? 'bg-[#f5f5f7]' : 'bg-black'
      }`}
    >
      {!userSession ? (
        <OnboardingSimulator
          onLoginSuccess={handleLoginSuccess}
          theme={theme}
          setTheme={setTheme}
        />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center font-mono">
          <p className={theme === 'light' ? 'text-neutral-900' : 'text-white'}>
            SESSÃO INICIADA:{' '}
            <span className="text-emerald-400 font-bold">{userSession}</span>
          </p>
          <button
            onClick={() => setUserSession(null)}
            className="mt-4 px-4 py-1.5 border border-red-500/30 text-red-400 text-xs rounded hover:bg-red-500/10 transition-all cursor-pointer"
          >
            SAIR DA SESSÃO
          </button>
        </div>
      )}
    </div>
  );
}
