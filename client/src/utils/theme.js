const THEME_STORAGE_KEY = 'placement-tracker-theme-v2';

export const getInitialTheme = () => {
  const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
  return 'light';
};

export const applyTheme = (theme, persist = true) => {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  document.documentElement.style.colorScheme = theme;
  if (persist) window.localStorage.setItem(THEME_STORAGE_KEY, theme);
};
