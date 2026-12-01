'use client'

import * as React from 'react'
import {
  ThemeProvider as NextThemesProvider,
  type ThemeProviderProps,
} from '@teispace/next-themes'

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return React.createElement(NextThemesProvider, props, children)
}
