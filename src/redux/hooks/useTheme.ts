// hooks/useTheme.ts
import { useState } from 'react';

export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('light');
  return { theme, setTheme };
}
