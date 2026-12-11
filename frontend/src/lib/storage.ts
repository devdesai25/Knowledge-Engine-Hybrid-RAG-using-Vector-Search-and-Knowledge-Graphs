import { User } from '@/types';

const TOKEN_KEY = 'ke_auth_token';
const USER_KEY = 'ke_auth_user';
const THEME_KEY = 'ke_theme';

export const storage = {
  affectsToken: (key: string | null): boolean => key === null || key === TOKEN_KEY,
  getToken: (): string | null => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  setToken: (token: string): void => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch (e) {
      console.error('Failed to save token to localStorage', e);
    }
  },
  removeToken: (): void => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch (e) {
      console.error('Failed to remove token from localStorage', e);
    }
  },
  getUser: (): User | null => {
    try {
      const item = localStorage.getItem(USER_KEY);
      return item ? (JSON.parse(item) as User) : null;
    } catch {
      return null;
    }
  },
  setUser: (user: User): void => {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (e) {
      console.error('Failed to save user to localStorage', e);
    }
  },
  removeUser: (): void => {
    try {
      localStorage.removeItem(USER_KEY);
    } catch (e) {
      console.error('Failed to remove user from localStorage', e);
    }
  },
  clearAuth: (): void => {
    storage.removeToken();
    storage.removeUser();
  },
  getTheme: (): 'light' | 'dark' | 'system' => {
    try {
      return (localStorage.getItem(THEME_KEY) as 'light' | 'dark' | 'system') || 'system';
    } catch {
      return 'system';
    }
  },
  setTheme: (theme: 'light' | 'dark' | 'system'): void => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      console.error('Failed to save theme', e);
    }
  },
};
