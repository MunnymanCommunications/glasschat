import React from 'react';
import { ChatMode } from '../types';
import SparklesIcon from './icons/SparklesIcon';
import ThinkingIcon from './icons/ThinkingIcon';

interface ModeToggleProps {
  chatMode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
}

const ModeToggle: React.FC<ModeToggleProps> = ({ chatMode, onModeChange }) => {
  const activeClass = 'bg-black/20 dark:bg-white/30 text-gray-800 dark:text-white';
  const inactiveClass = 'bg-black/5 dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-black/10 dark:hover:bg-white/20';
  const isActiveQuick = chatMode === ChatMode.QUICK;
  const isActiveDeep = chatMode === ChatMode.DEEP_DIVE;

  return (
    <div className="flex items-center justify-center p-1 rounded-full bg-gray-200/50 dark:bg-black/20 backdrop-blur-sm border border-gray-300/50 dark:border-white/10">
      <button
        onClick={() => onModeChange(ChatMode.QUICK)}
        className={`liquid-toggle-button flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-full transition-transform duration-150 active:scale-95 ${isActiveQuick ? `${activeClass} active-mode` : inactiveClass}`}
      >
        <SparklesIcon className="w-4 h-4" />
        Quick Answer
      </button>
      <button
        onClick={() => onModeChange(ChatMode.DEEP_DIVE)}
        className={`liquid-toggle-button flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-full transition-transform duration-150 active:scale-95 ${isActiveDeep ? `${activeClass} active-mode` : inactiveClass}`}
      >
        <ThinkingIcon className="w-4 h-4" />
        Deep Dive
      </button>
    </div>
  );
};

export default ModeToggle;