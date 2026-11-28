import { createSlice } from '@reduxjs/toolkit';

const isBrowser = typeof window !== 'undefined';

const getInitialTheme = () => {
  if (!isBrowser) return 'light';
  try {
    const stored = localStorage.getItem('crm_theme');
    if (stored) return stored;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch (_) {}
  return 'light';
};

const applyTheme = (theme) => {
  if (!isBrowser) return;
  try {
    const isDark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('crm_theme', theme);
  } catch (_) {}
};

const themeSlice = createSlice({
  name: 'theme',
  initialState: { current: getInitialTheme() },
  reducers: {
    setTheme: (state, action) => {
      state.current = action.payload;
      applyTheme(action.payload);
    },
  },
});

export const { setTheme } = themeSlice.actions;
export default themeSlice.reducer;
