import assert from 'node:assert/strict';
import { isPseudocodeBlock } from '../app/lib/pseudocode-block.mjs';

assert.equal(isPseudocodeBlock('Count ← 0\nFOR Index ← 1 TO 50\n    IF Scores[Index] > 70 THEN\n        Count ← Count + 1\n    ENDIF\nNEXT Index\nOUTPUT Count'), true, 'pseudocode loop is a code block');
assert.equal(isPseudocodeBlock('<digit> ::= 0 | 1 | 2\n<integer> ::= <digit> | <digit><integer>'), true, 'BNF rules are a code block');
assert.equal(isPseudocodeBlock('sibling(X, Y) :- parent(P, X), parent(P, Y), X \\= Y.\nThey share a parent.'), false, 'one Prolog line with prose is not enough');
assert.equal(isPseudocodeBlock('KE = ½mv² = 3.2 × 10⁻¹⁶ J.\nv = √(2KE/m) = 6.2 × 10⁵ m s⁻¹.'), false, 'physics working stays prose');
assert.equal(isPseudocodeBlock('If the gas expands, it does work.\nOtherwise no work is done.'), false, 'sentences starting with If are prose');
assert.equal(isPseudocodeBlock('SELECT ClassID, AVG(Mark) FROM Result GROUP BY ClassID;'), false, 'a single line stays inline');
assert.equal(isPseudocodeBlock(null), false);
console.log('Pseudocode answers are detected without catching prose or physics working.');
