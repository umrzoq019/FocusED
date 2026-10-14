/** Passwords are managed exclusively by Supabase Auth. */
export const sanitize = value => typeof value === 'string' ? value.replace(/[<>]/g, '').trim() : value;
export const validatePassword = value => typeof value === 'string' && /^(?=.*[A-Z])(?=.*\d).{8,128}$/.test(value);
export const validateEmail = value => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const validateUsername = value => typeof value === 'string' && /^[a-zA-Z0-9_]{3,20}$/.test(value);
