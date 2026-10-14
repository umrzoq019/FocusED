'use client';
import { AuthProvider } from '../contexts/AuthContext';
import { DataProvider } from '../contexts/DataContext';
import { ThemeProvider } from '../contexts/ThemeContext';
import { LanguageProvider } from '../contexts/LanguageContext';
import { ToastProvider } from './Toast';
import AppFrame from './AppFrame';
export default function ClientProviders({ children }) {
 return <ThemeProvider><AuthProvider><LanguageProvider><DataProvider><ToastProvider><AppFrame>{children}</AppFrame></ToastProvider></DataProvider></LanguageProvider></AuthProvider></ThemeProvider>;
}
