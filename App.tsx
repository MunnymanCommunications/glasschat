import React, { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { ChatMode, Message, Source, Theme } from './types';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';
import ModeToggle from './components/ModeToggle';
import ThemeToggle from './components/ThemeToggle';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'model',
      content: 'Hello! How can I help you today? Choose a mode above to get started.',
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chatMode, setChatMode] = useState<ChatMode>(ChatMode.QUICK);
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    return 'light';
  });

  const quickChatSession = useRef<Chat | null>(null);
  const deepChatSession = useRef<Chat | null>(null);
  
  const ai = useRef<GoogleGenAI | null>(null);
  
  const appContainerRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const appContainer = appContainerRef.current;
    const chatContainer = chatContainerRef.current;
    if (!appContainer || !chatContainer) return;

    const handleMouseMove = (e: MouseEvent) => {
        const { clientX, clientY } = e;
        const { offsetWidth, offsetHeight } = appContainer;
        
        const x = (clientX - offsetWidth / 2) / (offsetWidth / 2);
        const y = (clientY - offsetHeight / 2) / (offsetHeight / 2);
        
        const rotateX = -y * 3;
        const rotateY = x * 3;

        chatContainer.style.transform = `perspective(1500px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    };

    const handleMouseLeave = () => {
        if (chatContainer) {
            chatContainer.style.transform = 'perspective(1500px) rotateX(0deg) rotateY(0deg)';
        }
    };

    appContainer.addEventListener('mousemove', handleMouseMove);
    appContainer.addEventListener('mouseleave', handleMouseLeave);

    return () => {
        appContainer.removeEventListener('mousemove', handleMouseMove);
        appContainer.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const getAiInstance = useCallback(() => {
    if (!ai.current) {
        if (!process.env.API_KEY) {
            throw new Error("API_KEY environment variable not set");
        }
        ai.current = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return ai.current;
  }, []);

  const handleModeChange = (mode: ChatMode) => {
    setChatMode(mode);
    setMessages((prev) => [
        ...prev,
        {
            id: `mode-switch-${Date.now()}`,
            role: 'model',
            content: mode === ChatMode.DEEP_DIVE 
                ? "Deep Dive mode activated. I'll use advanced reasoning and search to provide in-depth, sourced answers for complex questions." 
                : "Quick Answer mode activated. I'll provide fast, accurate answers with sources.",
        }
    ]);
  };

  const handleSubmit = async (userMessage: string) => {
    setIsLoading(true);
    setError(null);
    const newMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: userMessage,
    };
    setMessages((prevMessages) => [...prevMessages, newMessage]);

    try {
      const genAI = getAiInstance();
      let response;
      
      if (chatMode === ChatMode.QUICK) {
        if (!quickChatSession.current) {
          quickChatSession.current = genAI.chats.create({
            model: 'gemini-2.5-flash',
            config: { tools: [{ googleSearch: {} }] },
          });
        }
        response = await quickChatSession.current.sendMessage({ message: userMessage });
      } else { // DEEP_DIVE
        if (!deepChatSession.current) {
            deepChatSession.current = genAI.chats.create({
            model: 'gemini-2.5-pro',
            config: {
              tools: [{ googleSearch: {} }],
              thinkingConfig: { thinkingBudget: 32768 },
            },
          });
        }
        response = await deepChatSession.current.sendMessage({ message: userMessage });
      }

      const text = response.text;
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      
      const sources: Source[] = groundingChunks
        ?.map((chunk: any) => ({
            uri: chunk.web?.uri,
            title: chunk.web?.title,
        }))
        .filter((source: Source) => source.uri);

      const modelMessage: Message = {
        id: `model-${Date.now()}`,
        role: 'model',
        content: text,
        sources: sources,
      };
      setMessages((prevMessages) => [...prevMessages, modelMessage]);

    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(errorMessage);
      const errorResponse: Message = {
        id: `error-${Date.now()}`,
        role: 'model',
        content: `Sorry, something went wrong: ${errorMessage}`,
      };
      setMessages((prevMessages) => [...prevMessages, errorResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div ref={appContainerRef} className="h-screen w-screen flex flex-col items-center justify-center font-sans p-4 overflow-hidden">
      <div 
        ref={chatContainerRef} 
        className="relative h-full w-full max-w-4xl flex flex-col bg-white/60 dark:bg-black/20 rounded-2xl shadow-2xl border border-gray-300 dark:border-white/10 backdrop-blur-2xl overflow-hidden transition-transform duration-300 ease-out transition-colors"
      >
        <header className="flex-shrink-0 p-4 flex justify-center items-center z-10 gap-4">
          <ModeToggle chatMode={chatMode} onModeChange={handleModeChange} />
          <ThemeToggle theme={theme} onThemeChange={setTheme} />
        </header>
        <ChatWindow messages={messages} isLoading={isLoading} chatMode={chatMode} />
        {error && <div className="text-red-500 dark:text-red-400 text-center text-sm pb-2 px-4 animate-fade-in">{error}</div>}
        <div className="flex-shrink-0 bg-white/50 dark:bg-black/10 backdrop-blur-lg border-t border-gray-200 dark:border-white/20">
          <ChatInput onSubmit={handleSubmit} isLoading={isLoading} />
          <footer className="text-center pb-3 text-xs text-gray-500 dark:text-gray-400">
            View project on <a href="https://ai.harveyio.com/#/public/1e4c144d-fd69-466f-b840-8e542c5832f0" target="_blank" rel="noopener noreferrer" className="underline hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors">Harvey.IO AI</a>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default App;