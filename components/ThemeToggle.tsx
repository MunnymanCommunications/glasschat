import React from 'react';
import { Theme } from '../types';
import SunIcon from './icons/SunIcon';
import MoonIcon from './icons/MoonIcon';

interface ThemeToggleProps {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ theme, onThemeChange }) => {
  const isDark = theme === 'dark';

  const toggleTheme = () => {
    onThemeChange(isDark ? 'light' : 'dark');
  };

  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className="liquid-theme-button flex items-center justify-center w-10 h-10 rounded-full bg-gray-200/50 dark:bg-black/20 backdrop-blur-sm border border-gray-300/50 dark:border-white/10 text-gray-800 dark:text-white transition-transform duration-150 active:scale-95"
    >
      {isDark ? (
        <SunIcon className="w-5 h-5" />
      ) : (
        <MoonIcon className="w-5 h-5" />
      )}
    </button>
  );
};

export default ThemeToggle;