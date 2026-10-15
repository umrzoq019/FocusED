// PostgreSQL ILIKE treats these characters as pattern syntax. Login is always
// an exact, case-insensitive lookup, including usernames containing underscores.
export function loginIdentifier(identifier) {
  const value = identifier.trim().toLowerCase();
  return { column: value.includes('@') ? 'email' : 'username', pattern: value.replace(/[\\%_]/g, char => '\\' + char) };
}
