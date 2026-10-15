import assert from 'node:assert/strict';
import { loginIdentifier } from '../app/lib/login-identifier.mjs';

const examples = [
  [' Student_One ', 'username', 'student\\_one'],
  ['VENERABLE', 'username', 'venerable'],
  ['student%one', 'username', 'student\\%one'],
  ['student\\one', 'username', 'student\\\\one'],
  [' Student_One@Example.COM ', 'email', 'student\\_one@example.com'],
  ['student@example.com', 'email', 'student@example.com'],
];
// Model PostgreSQL LIKE escapes, rather than merely matching helper output:
// a pattern must match the identifier itself and never a wildcard substitute.
function likeExpression(pattern) {
  let result = '^';
  for (let i = 0; i < pattern.length; i++) {
    let literal = pattern[i];
    if (literal === '\\') literal = pattern[++i];
    else if (literal === '_') { result += '.'; continue; }
    else if (literal === '%') { result += '.*'; continue; }
    result += literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(result + '$', 'i');
}
for (const [input, column, pattern] of examples) {
  const actual = loginIdentifier(input);
  assert.deepEqual(actual, { column, pattern });
  assert.ok(likeExpression(actual.pattern).test(input.trim()));
}
assert.equal(likeExpression(loginIdentifier('student_one').pattern).test('studentXone'), false);
assert.equal(likeExpression(loginIdentifier('student%one').pattern).test('studentANYone'), false);
console.log('Login identifiers: 8 exact-match and case-insensitivity checks passed.');
