'use client';
import { AuthProvider } from '../contexts/AuthContext';
import { DataProvider } from '../contexts/DataContext';
import { ThemeProvider } from '../contexts/ThemeContext';
import { LanguageProvider } from '../contexts/LanguageContext';
import { ToastProvider } from './Toast';
import AppFrame from './AppFrame';
import RouteProgress from './RouteProgress';
import CommandPalette from './CommandPalette';
import { AICreditsProvider } from '../contexts/AICreditsContext';
export default function ClientProviders({ children }) {
 return <ThemeProvider><RouteProgress /><AuthProvider><AICreditsProvider><LanguageProvider><DataProvider><ToastProvider><CommandPalette /><AppFrame>{children}</AppFrame></ToastProvider></DataProvider></LanguageProvider></AICreditsProvider></AuthProvider></ThemeProvider>;
}
