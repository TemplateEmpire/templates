'use client';

import { useContext, type ContextType } from 'react';
import { ThemeContext } from '@/components/layout/theme-provider';

export function useTheme(): NonNullable<ContextType<typeof ThemeContext>> {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
