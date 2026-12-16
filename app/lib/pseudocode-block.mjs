// Worked answers are plain text. An answer that is a block of Cambridge-style pseudocode, BNF or
// Prolog reads best in a fixed-width face with its indentation kept, and must not be typeset as
// mathematics. A block needs at least two lines that look like code. Cambridge assembly lines
// (optionally after an address) and Prolog facts count, so trace questions keep their layout.
const ASSEMBLY_LINE = /^(\d+\s+)?(LDM|LDD|LDI|LDX|LDR|MOV|STO|ADD|SUB|INC|DEC|JMP|CMP|CMI|JPE|JPN|IN|OUT|END|AND|OR|XOR|LSL|LSR)(\s+[#&]?[A-Za-z0-9]+)?\s*$/;
const PROLOG_FACT = /^[a-z]\w*\([^()]*\)\.\s*$/;
const CODE_LINE = /^(\s{2,}\S|(FOR|NEXT|IF|ELSE|ENDIF|WHILE|ENDWHILE|REPEAT|UNTIL|PROCEDURE|ENDPROCEDURE|FUNCTION|ENDFUNCTION|RETURN|DECLARE|CONSTANT|TYPE|ENDTYPE|CLASS|ENDCLASS|OPENFILE|READFILE|WRITEFILE|CLOSEFILE|CASE OF|ENDCASE|OTHERWISE|OUTPUT|INPUT|CALL|PUBLIC|PRIVATE|SELECT|INSERT|UPDATE|DELETE)\b|.*\s←\s|<[a-z][\w-]*>\s*::=|.*:-)/;

export function isPseudocodeBlock(text) {
    if (typeof text !== 'string' || !text.includes('\n')) return false;
    const lines = text.split('\n').filter(line => line.trim());
    return lines.filter(line => CODE_LINE.test(line) || ASSEMBLY_LINE.test(line) || PROLOG_FACT.test(line)).length >= 2;
}
