'use client';
import { AuthProvider } from '../contexts/AuthContext';
import { DataProvider } from '../contexts/DataContext';
import { ThemeProvider } from '../contexts/ThemeContext';
import { LanguageProvider } from '../contexts/LanguageContext';
import { ToastProvider } from './Toast';
import AppFrame from './AppFrame';
import { AICreditsProvider } from '../contexts/AICreditsContext';
export default function ClientProviders({ children }) {
 return <ThemeProvider><AuthProvider><AICreditsProvider><LanguageProvider><DataProvider><ToastProvider><AppFrame>{children}</AppFrame></ToastProvider></DataProvider></LanguageProvider></AICreditsProvider></AuthProvider></ThemeProvider>;
}
