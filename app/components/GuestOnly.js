'use client';
// Copy meant for visitors ("No account needed") that would read oddly once signed in.
import { useAuth } from '../contexts/AuthContext';

export default function GuestOnly({ children }) {
    const { user, loading } = useAuth();
    return user || loading ? null : children;
}
