import { useState } from 'react';
import { MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import { applyTheme, getInitialTheme } from '../utils/theme';

export default function ThemeToggle() {
  const [theme, setTheme] = useState(getInitialTheme);
  const nextTheme = theme === 'dark' ? 'light' : 'dark';
  const label = `Switch to ${nextTheme} theme`;

  const toggleTheme = () => {
    applyTheme(nextTheme);
    setTheme(nextTheme);
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      aria-pressed={theme === 'dark'}
      className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-gray-200 bg-surface text-gray-700 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
    >
      {theme === 'dark'
        ? <SunIcon className="h-5 w-5" aria-hidden="true" />
        : <MoonIcon className="h-5 w-5" aria-hidden="true" />}
    </button>
  );
}
