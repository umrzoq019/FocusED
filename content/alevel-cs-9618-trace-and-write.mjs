// Cambridge 9618 Computer Science Papers 2 and 4: trace-table and write-the-code questions.
// Each question gives Cambridge-style pseudocode or assembly code as its own block, so the practice page
// shows it in a fixed-width face. Every traced value was checked by running the same algorithm.
const P = 'focused-international-v1-unit-cambridge-9618-information-representation-';
const unit = (slug, ord, name, questions) => ({ id: P + slug, ord, slug, name, questions, cards: [] });

export const CS_9618_TRACE_AND_WRITE_PACK = {
    subjectId: 'focused-international-v1-subject-cambridge-9618-information-representation',
    idPrefix: 'focused-9618-trace',
    questionsOnly: true,
    summary: 'Cambridge 9618 Computer Science: add trace-table and write-the-code questions for processor fundamentals, algorithm design, data structures, programming, software development, translation, Paper 4 algorithms and further programming.',
    units: [
        unit('processor-fundamentals', 6, '4. Processor fundamentals', [
            [`Memory addresses 200 and 201 hold 12 and 8. The program starts at address 100.

100 LDD 200
101 ADD 201
102 STO 202
103 LDD 202
104 CMP #20
105 JPE 108
106 INC ACC
107 STO 202
108 END

State the value in address 202 when the program ends. Then state the value in 202 if address 201 held 5 instead.`,
             'With 12 and 8: the accumulator becomes 20 and is stored in 202. CMP #20 sets the flag because the values are equal, so JPE jumps to 108 and the program ends with 202 = 20. With 12 and 5: the accumulator becomes 17 and is stored. The comparison is not equal, so INC ACC makes 18 and STO 202 stores it, giving 202 = 18.'],
            [`Address 301 holds 3 and address 302 holds 7.

100 LDM #0
101 STO 300
102 LDD 301
103 CMP #0
104 JPE 111
105 DEC ACC
106 STO 301
107 LDD 300
108 ADD 302
109 STO 300
110 JMP 102
111 END

Give the values in 300 and 301 when the program ends, and describe what the program does.`,
             'The loop runs three times. Each pass decrements 301 and adds 7 to 300, so 300 goes 0, 7, 14, 21 and 301 goes 3, 2, 1, 0. When 301 is 0 the comparison is equal and JPE jumps to END. Final values: 300 = 21 and 301 = 0. The program multiplies the value in 302 by the value in 301 using repeated addition, and stores the product in 300.'],
            ['The accumulator holds 1011 0110. Give its contents after each separate instruction: (a) AND #B00001111 (b) XOR #B11111111. Then give the result of OR #B10000000 when the accumulator holds 0011 0101.',
             '(a) AND with 0000 1111 keeps only the low nibble: 0000 0110. (b) XOR with 1111 1111 inverts every bit: 0100 1001. OR with 1000 0000 sets the most significant bit and leaves the others unchanged: 1011 0101.'],
            ['The accumulator holds 0001 0110 (denary 22). Give its contents after LSL #2 and the denary value. Then give the result of LSR #1 when the accumulator holds 1001 0100 (denary 148).',
             'LSL #2 moves every bit two places left and fills with zeros: 0101 1000, which is 88, so the value is multiplied by 4. LSR #1 moves every bit one place right: 0100 1010, which is 74, so an unsigned value is divided by 2. A logical shift brings in zeros, so it does not keep the sign of a two’s complement number.'],
            ['Addresses 400, 401 and 402 hold 5, 9 and 14. Address 500 holds 402. The index register holds 2. State the value loaded into the accumulator by (a) LDX 400 (b) LDI 500 (c) LDD 500 (d) LDM #500.',
             '(a) Indexed: the address used is 400 + 2 = 402, so 14 is loaded. (b) Indirect: 500 holds the address 402, so 14 is loaded. (c) Direct: the contents of 500 are loaded, which is 402. (d) Immediate: the operand itself is loaded, which is 500.'],
            ['Write assembly language code to swap the contents of addresses 200 and 201. Use address 202 for temporary storage.',
             `LDD 200
STO 202
LDD 201
STO 200
LDD 202
STO 201
END`],
            ['Write assembly language code to multiply the unsigned value in address 200 by 8 and store the result in address 201. Do not use repeated addition.',
             `LDD 200
LSL #3
STO 201
END`],
        ]),
        unit('algorithm-design', 11, '9. Algorithm design and problem-solving', [
            [`The array Values holds 12, 7, 30, 10, 18 in elements 1 to 5.

Total ← 0
Count ← 0
FOR Index ← 1 TO 5
  IF Values[Index] > 10 THEN
    Total ← Total + Values[Index]
    Count ← Count + 1
  ENDIF
NEXT Index
OUTPUT Total / Count

Trace the algorithm and state the output.`,
             'Index 1: 12 > 10, so Total = 12 and Count = 1. Index 2: 7 is not greater than 10, no change. Index 3: Total = 42 and Count = 2. Index 4: 10 is not greater than 10 because the test is strictly greater, no change. Index 5: Total = 60 and Count = 3. The output is 60 / 3 = 20.'],
            [`The array Names has 8 elements.

Found ← FALSE
Index ← 1
WHILE Found = FALSE AND Index <= 8
  IF Names[Index] = SearchName THEN
    Found ← TRUE
  ELSE
    Index ← Index + 1
  ENDIF
ENDWHILE

(a) Explain why a WHILE loop is used instead of a FOR loop. (b) State how many comparisons are made when the name is in element 6. (c) State the value of Index when the name is not in the array.`,
             '(a) The loop must stop as soon as the name is found, and the number of passes is not known in advance. (b) 6 comparisons, one for each of elements 1 to 6. (c) Index is 9, because it is incremented after the failed comparison with element 8; the algorithm must check Found, not Index, after the loop.'],
            ['The array 5, 1, 4, 2, 8 is sorted into ascending order with a bubble sort. Give the contents of the array after the first pass and state how many swaps were made in that pass.',
             'Compare 5 and 1: swap, giving 1, 5, 4, 2, 8. Compare 5 and 4: swap, giving 1, 4, 5, 2, 8. Compare 5 and 2: swap, giving 1, 4, 2, 5, 8. Compare 5 and 8: no swap. After the first pass the array is 1, 4, 2, 5, 8, with 3 swaps. The largest value is now in its final position.'],
            ['Write pseudocode that inputs 20 temperatures and outputs the highest, the lowest and the mean temperature.',
             `DECLARE Temp, Highest, Lowest, Total : REAL
DECLARE Count : INTEGER
INPUT Temp
Highest ← Temp
Lowest ← Temp
Total ← Temp
FOR Count ← 2 TO 20
  INPUT Temp
  IF Temp > Highest THEN
    Highest ← Temp
  ENDIF
  IF Temp < Lowest THEN
    Lowest ← Temp
  ENDIF
  Total ← Total + Temp
NEXT Count
OUTPUT "Highest: ", Highest
OUTPUT "Lowest: ", Lowest
OUTPUT "Mean: ", Total / 20`],
            [`This function should count the vowels in Word but it contains an error.

FUNCTION CountVowels(Word : STRING) RETURNS INTEGER
  DECLARE Count, i : INTEGER
  Count ← 0
  FOR i ← 0 TO LENGTH(Word)
    IF MID(Word, i, 1) = "A" OR MID(Word, i, 1) = "E" THEN
      Count ← Count + 1
    ENDIF
  NEXT i
  RETURN Count
ENDFUNCTION

Identify two errors and give the corrected lines.`,
             'The loop starts at 0, but string positions in Cambridge pseudocode start at 1, so MID(Word, 0, 1) is invalid. The correct line is FOR i ← 1 TO LENGTH(Word). The condition only tests A and E, so I, O and U are not counted. The condition must also test MID(Word, i, 1) = "I", "O" and "U", for example by checking whether the character is in the string "AEIOU".'],
            [`Rewrite this algorithm using a REPEAT … UNTIL loop so that it gives the same output.

FOR Count ← 1 TO 10
  OUTPUT Count * Count
NEXT Count`,
             `Count ← 1
REPEAT
  OUTPUT Count * Count
  Count ← Count + 1
UNTIL Count > 10`],
        ]),
        unit('data-types-structures', 12, '10. Data types and structures', [
            [`Grid is a 2D array with rows 1 to 3 and columns 1 to 4.

FOR Row ← 1 TO 3
  FOR Col ← 1 TO 4
    Grid[Row, Col] ← Row * Col - Col
  NEXT Col
NEXT Row

State the value of Grid[3, 2] and the total of the values in row 2.`,
             'Grid[3, 2] = 3 × 2 − 2 = 4. Row 2 holds 2 × Col − Col = Col, so its values are 1, 2, 3, 4 and the total is 10. Every value in row 1 is 0, because 1 × Col − Col = 0.'],
            ['A stack is stored in an array with 5 elements. TopPointer starts at 0 and is incremented before each push. The operations are: PUSH 7, PUSH 3, POP, PUSH 9, PUSH 4, POP, PUSH 6. State the values removed by each POP, the final contents of the stack from bottom to top, and the final value of TopPointer.',
             'The first POP removes 3 and the second POP removes 4. The stack goes 7; 7, 3; 7; 7, 9; 7, 9, 4; 7, 9; 7, 9, 6. Final contents from bottom to top: 7, 9, 6. TopPointer is 3. A popped value can still be in the array, but it is no longer part of the stack.'],
            ['A circular queue is stored in an array with elements 1 to 5. HeadPointer starts at 1, TailPointer at 0 and NumberInQueue at 0. The operations are: enqueue A, B, C and D, dequeue twice, then enqueue E, F and G. State the final values of HeadPointer, TailPointer and NumberInQueue, and whether enqueue H would succeed.',
             'A, B, C and D go into elements 1 to 4, so TailPointer is 4. Two dequeues remove A and B, so HeadPointer is 3. E goes into element 5. F wraps round to element 1 and G goes into element 2, so TailPointer is 2. Final values: HeadPointer = 3, TailPointer = 2 and NumberInQueue = 5. Enqueue H fails, because the queue is full.'],
            ['Write pseudocode to declare a record type Book with the fields Title (string), Author (string), Pages (integer) and OnLoan (Boolean). Then declare an array Library of 100 books and set the title of the first book to "Dune".',
             `TYPE Book
  DECLARE Title : STRING
  DECLARE Author : STRING
  DECLARE Pages : INTEGER
  DECLARE OnLoan : BOOLEAN
ENDTYPE
DECLARE Library : ARRAY[1:100] OF Book
Library[1].Title ← "Dune"`],
            ['A linked list is stored in arrays Data and Pointer. A null pointer is 0. StartPointer is 2 and FreePointer is 5. Node 1: Data "Lee", Pointer 4. Node 2: "Ana", 3. Node 3: "Ben", 1. Node 4: "Tom", 0. Node 5: empty, 0. (a) Give the output when the list is traversed from StartPointer. (b) "Kim" is inserted in alphabetical order. State every pointer that changes and its new value.',
             '(a) Ana, Ben, Lee, Tom. (b) Kim is stored in node 5, the first free node. Kim goes between Ben and Lee, so the pointer of node 3 (Ben) changes from 1 to 5, and the pointer of node 5 (Kim) becomes 1. FreePointer changes from 5 to 0, because node 5 pointed to no other free node. StartPointer stays at 2.'],
            ['A stack is stored in a global array Stack[1:10] with a global integer TopPointer, which is 0 when the stack is empty. Write a function Push that takes an integer, adds it to the stack and returns FALSE if the stack is full or TRUE if the item was added.',
             `FUNCTION Push(Item : INTEGER) RETURNS BOOLEAN
  IF TopPointer = 10 THEN
    RETURN FALSE
  ENDIF
  TopPointer ← TopPointer + 1
  Stack[TopPointer] ← Item
  RETURN TRUE
ENDFUNCTION`],
        ]),
        unit('programming', 13, '11. Programming', [
            [`Word ← "COMPUTER"
Result ← ""
FOR i ← 1 TO LENGTH(Word) STEP 2
  Result ← Result & MID(Word, i, 1)
NEXT i
OUTPUT Result

State the output.`,
             'i takes the values 1, 3, 5 and 7, so the characters at those positions are joined: C, M, U and E. The output is CMUE.'],
            [`FOR Row ← 1 TO 4
  Line ← ""
  FOR Col ← 1 TO Row
    Line ← Line & NUM_TO_STR(Col)
  NEXT Col
  OUTPUT Line
NEXT Row

State the four lines of output.`,
             'The inner loop runs Row times, so the lines are 1, then 12, then 123, then 1234.'],
            [`PROCEDURE Change(BYVAL A : INTEGER, BYREF B : INTEGER)
  A ← A * 2
  B ← B + A
ENDPROCEDURE

X ← 3
Y ← 5
CALL Change(X, Y)
OUTPUT X, " ", Y

State the output and explain the difference between BYVAL and BYREF.`,
             'The output is 3 11. A is a copy of X, so A becomes 6 but X stays 3. B refers to Y itself, so B + A = 5 + 6 = 11 is stored in Y. A BYVAL parameter passes a copy of the value, so changes inside the procedure do not affect the original variable. A BYREF parameter passes the address of the variable, so changes inside the procedure change the original.'],
            [`Number ← 4725
Sum ← 0
WHILE Number > 0
  Sum ← Sum + Number MOD 10
  Number ← Number DIV 10
ENDWHILE
OUTPUT Sum

Trace the algorithm, state the output and say what it calculates.`,
             'Pass 1: Sum = 5, Number = 472. Pass 2: Sum = 7, Number = 47. Pass 3: Sum = 14, Number = 4. Pass 4: Sum = 18, Number = 0, so the loop ends. The output is 18. The algorithm adds the digits of a positive integer: MOD 10 gives the last digit and DIV 10 removes it.'],
            ['Write a function CountChar that takes a string Text and a character Ch and returns the number of times Ch appears in Text.',
             `FUNCTION CountChar(Text : STRING, Ch : CHAR) RETURNS INTEGER
  DECLARE Count, i : INTEGER
  Count ← 0
  FOR i ← 1 TO LENGTH(Text)
    IF MID(Text, i, 1) = Ch THEN
      Count ← Count + 1
    ENDIF
  NEXT i
  RETURN Count
ENDFUNCTION`],
            ['The text file Scores.txt holds one integer score on each line. Write pseudocode that reads the file and outputs every score above 50, then the number of scores above 50.',
             `DECLARE Line : STRING
DECLARE Count : INTEGER
Count ← 0
OPENFILE "Scores.txt" FOR READ
WHILE NOT EOF("Scores.txt")
  READFILE "Scores.txt", Line
  IF STR_TO_NUM(Line) > 50 THEN
    OUTPUT Line
    Count ← Count + 1
  ENDIF
ENDWHILE
CLOSEFILE "Scores.txt"
OUTPUT "Scores above 50: ", Count`],
            ['Write a function Grade that takes an integer Mark from 0 to 100 and returns "A" for 80 to 100, "B" for 65 to 79, "C" for 50 to 64 and "U" for anything lower. Use a CASE statement.',
             `FUNCTION Grade(Mark : INTEGER) RETURNS STRING
  DECLARE Result : STRING
  CASE OF Mark
    80 TO 100 : Result ← "A"
    65 TO 79 : Result ← "B"
    50 TO 64 : Result ← "C"
    OTHERWISE : Result ← "U"
  ENDCASE
  RETURN Result
ENDFUNCTION`],
        ]),
        unit('software-development', 14, '12. Software development', [
            ['A validation routine accepts whole numbers from 1 to 50 inclusive. Give one item of test data of each type, with the expected result: normal, extreme, abnormal and boundary.',
             'Normal: 25, accepted. Extreme: 1 or 50, accepted, because they are the largest and smallest valid values. Abnormal: 75 or "ten", rejected, because they are outside the range or the wrong type. Boundary: test both sides of each limit, 0 rejected and 1 accepted, 50 accepted and 51 rejected.'],
            [`This algorithm should output the largest value in the array Values[1:3].

Max ← 0
FOR i ← 1 TO 3
  IF Values[i] > Max THEN
    Max ← Values[i]
  ENDIF
NEXT i
OUTPUT Max

Dry-run it with the values −4, −9, −2. Identify the error and correct it.`,
             'No value is greater than 0, so Max is never changed and the output is 0, but the expected output is −2. This is a logic error: Max must start at a value from the data, not 0. Correct it with Max ← Values[1], and the loop can then start at 2.'],
            ['State the type of error in each case: (a) an IF statement has no ENDIF, (b) a program calculates a mean by dividing by Count when Count is 0, (c) a loop that should process elements 1 to 10 uses FOR i ← 1 TO 9.',
             '(a) Syntax error: the code breaks the rules of the language, so it will not translate. (b) Run-time error: the program translates but crashes when it divides by zero. (c) Logic error: the program runs but gives the wrong result, because element 10 is never processed.'],
            [`Count ← 0
Num ← 1
WHILE Num < 10
  Num ← Num + 2
  Count ← Count + 1
ENDWHILE
OUTPUT Count, " ", Num

Complete a trace and state the output.`,
             'Num goes 1, 3, 5, 7, 9, 11 and Count goes 0, 1, 2, 3, 4, 5. When Num is 9 the condition 9 < 10 is still true, so the loop runs once more. The output is 5 11.'],
            [`IF Age >= 18 THEN
  IF Member = TRUE THEN
    Price ← 8
  ELSE
    Price ← 10
  ENDIF
ELSE
  Price ← 5
ENDIF

Give the smallest set of test data that makes every path run once, with the expected Price for each.`,
             'Three tests are needed. Age 30 with Member TRUE gives Price 8. Age 30 with Member FALSE gives Price 10. Age 12, with either value of Member, gives Price 5. This is white-box testing, because the test data is chosen from the structure of the code.'],
            [`REPEAT
  INPUT Value
UNTIL Value >= 1 AND Value <= 50

The user enters 0, then 75, then 40. State how many times the loop body runs and what happens to each input.`,
             'The loop body runs 3 times. 0 fails the condition, so the loop repeats. 75 fails the condition, so the loop repeats. 40 meets the condition, so the loop ends with Value = 40. A REPEAT loop always runs at least once.'],
        ]),
        unit('further-system-software', 18, '16. Further system software', [
            ['Convert the infix expression (A + B) * C − D into Reverse Polish notation.',
             'A B + C * D −. The bracket makes A + B first, the result is multiplied by C, then D is subtracted.'],
            ['Evaluate the Reverse Polish expression 6 2 3 + * 4 − using a stack. Show the stack after each symbol.',
             '6: [6]. 2: [6, 2]. 3: [6, 2, 3]. +: pop 3 and 2, push 5, giving [6, 5]. *: pop 5 and 6, push 30, giving [30]. 4: [30, 4]. −: pop 4 and 30, push 30 − 4 = 26, giving [26]. The result is 26.'],
            ['Evaluate the Reverse Polish expression 8 2 / 3 4 * + and give the equivalent infix expression.',
             '8 2 / gives 4. 3 4 * gives 12. Then 4 + 12 = 16. The infix expression is 8 / 2 + 3 * 4. For − and /, the first value popped is the right-hand operand.'],
            [`<digit> ::= 0|1|2|3|4|5|6|7|8|9
<letter> ::= A|B|C
<code> ::= <letter><digit>|<letter><code>

State whether each string is a valid <code>: (a) A7 (b) BC3 (c) 3A (d) AB.`,
             '(a) Valid: a letter followed by a digit. (b) Valid: B followed by the code C3. (c) Invalid: a code must start with a letter. (d) Invalid: a code must end with a digit. The rule is recursive, so a code is one or more letters followed by exactly one digit.'],
            ['Write a BNF rule for <number>, which is one or more digits. Assume <digit> is already defined.',
             `<number> ::= <digit>|<digit><number>`],
            ['Put these stages of compilation in order and state what each produces: code generation, syntax analysis, lexical analysis, optimisation.',
             'Lexical analysis removes white space and comments and turns the source code into tokens. Syntax analysis checks the tokens against the grammar and builds a parse tree. Code generation produces object code. Optimisation makes the object code use fewer instructions or less memory, so it runs faster.'],
        ]),
        unit('advanced-algorithms', 21, '19. Computational thinking and problem-solving', [
            ['The sorted array 3, 8, 12, 17, 21, 25, 30, 34, 41, 46, 52, 58, 63, 70, 77 is in elements 1 to 15. A binary search uses Mid ← (Low + High) DIV 2. Give the values of Mid examined when searching for (a) 58 (b) 20, and state the outcome of each search.',
             '(a) Mid = 8 (34): 34 < 58, so Low = 9. Mid = 12 (58): found after 2 comparisons. (b) Mid = 8 (34): 34 > 20, so High = 7. Mid = 4 (17): 17 < 20, so Low = 5. Mid = 6 (25): 25 > 20, so High = 5. Mid = 5 (21): 21 > 20, so High = 4. Low is now greater than High, so 20 is not found after 4 comparisons.'],
            ['Sort 29, 10, 14, 37, 13 into ascending order with an insertion sort. Give the array after each pass.',
             'Pass 1: 10, 29, 14, 37, 13. Pass 2: 10, 14, 29, 37, 13. Pass 3: 10, 14, 29, 37, 13, with no change because 37 is already larger than 29. Pass 4: 10, 13, 14, 29, 37.'],
            [`FUNCTION Mystery(N : INTEGER) RETURNS INTEGER
  IF N <= 1 THEN
    RETURN 1
  ELSE
    RETURN N + Mystery(N - 2)
  ENDIF
ENDFUNCTION

State the values returned by Mystery(7) and Mystery(6), and the number of calls made for Mystery(7).`,
             'Mystery(7) = 7 + 5 + 3 + Mystery(1) = 7 + 5 + 3 + 1 = 16, using 4 calls: Mystery(7), Mystery(5), Mystery(3) and Mystery(1). Mystery(6) = 6 + 4 + 2 + Mystery(0) = 6 + 4 + 2 + 1 = 13. The base case is N <= 1; without it the calls would never stop.'],
            ['State the Big O time complexity of a linear search, a binary search and a bubble sort. Then state the largest number of comparisons a binary search needs to find an item in a sorted array of 1000 items.',
             'Linear search O(n), binary search O(log n), bubble sort O(n²). Each comparison halves the part of the array left to search, and 2¹⁰ = 1024 is the first power of 2 above 1000, so at most 10 comparisons are needed.'],
            ['The values 50, 30, 70, 20, 40, 60, 80, 35 are inserted in that order into an empty binary search tree. Give the in-order, pre-order and post-order traversals.',
             'In-order: 20, 30, 35, 40, 50, 60, 70, 80, which is the values in ascending order. Pre-order: 50, 30, 20, 40, 35, 70, 60, 80. Post-order: 20, 35, 40, 30, 60, 80, 70, 50. 35 is the left child of 40, because it is less than 50, more than 30 and less than 40.'],
            ['Write a recursive function BinarySearch that takes a sorted global array Data, a search value and the lower and upper bounds, and returns the index of the value or −1 if it is not found.',
             `FUNCTION BinarySearch(Item : INTEGER, Low : INTEGER, High : INTEGER) RETURNS INTEGER
  DECLARE Mid : INTEGER
  IF Low > High THEN
    RETURN -1
  ENDIF
  Mid ← (Low + High) DIV 2
  IF Data[Mid] = Item THEN
    RETURN Mid
  ENDIF
  IF Data[Mid] < Item THEN
    RETURN BinarySearch(Item, Mid + 1, High)
  ENDIF
  RETURN BinarySearch(Item, Low, Mid - 1)
ENDFUNCTION`],
        ]),
        unit('further-programming', 22, '20. Further programming', [
            ['Write pseudocode for a class Account with a private attribute Balance (real), a constructor that sets Balance to 0, a method Deposit that adds an amount, and a method Withdraw that subtracts an amount and returns FALSE if there is not enough money.',
             `CLASS Account
  PRIVATE Balance : REAL
  PUBLIC PROCEDURE NEW()
    Balance ← 0
  ENDPROCEDURE
  PUBLIC PROCEDURE Deposit(Amount : REAL)
    Balance ← Balance + Amount
  ENDPROCEDURE
  PUBLIC FUNCTION Withdraw(Amount : REAL) RETURNS BOOLEAN
    IF Amount > Balance THEN
      RETURN FALSE
    ENDIF
    Balance ← Balance - Amount
    RETURN TRUE
  ENDFUNCTION
ENDCLASS`],
            ['SavingsAccount inherits from Account and adds a private attribute Rate (real). Write the class header, the attribute and a method AddInterest that deposits Balance × Rate. Assume Account has a public method GetBalance.',
             `CLASS SavingsAccount INHERITS Account
  PRIVATE Rate : REAL
  PUBLIC PROCEDURE AddInterest()
    Deposit(GetBalance() * Rate)
  ENDPROCEDURE
ENDCLASS`],
            ['Balance is declared PRIVATE, so code outside the class can only read or change it through the class’s own methods. Write a public getter GetBalance that returns it.',
             `PUBLIC FUNCTION GetBalance() RETURNS REAL
  RETURN Balance
ENDFUNCTION`],
            [`parent(ann, bob).
parent(bob, cara).
parent(bob, dan).
parent(cara, eve).
grandparent(X, Z) :- parent(X, Y), parent(Y, Z).

State the results of (a) grandparent(ann, W) (b) grandparent(X, eve) (c) parent(X, dan).`,
             '(a) W = cara and W = dan, because ann is the parent of bob and bob is the parent of both. (b) X = bob, because bob is the parent of cara and cara is the parent of eve. (c) X = bob.'],
            ['Write pseudocode that inputs two integers and outputs the first divided by the second. Use exception handling so that the program outputs an error message instead of crashing when the second number is 0.',
             `DECLARE A, B : INTEGER
INPUT A
INPUT B
TRY
  OUTPUT A / B
EXCEPT
  OUTPUT "Error: cannot divide by zero"
ENDTRY`],
            ['Records of type StockItem are stored in the random file Stock.dat. The record for item number N is at address N. Write pseudocode to read the record for item 42, add 10 to its Quantity field and write it back.',
             `DECLARE Item : StockItem
OPENFILE "Stock.dat" FOR RANDOM
SEEK "Stock.dat", 42
GETRECORD "Stock.dat", Item
Item.Quantity ← Item.Quantity + 10
SEEK "Stock.dat", 42
PUTRECORD "Stock.dat", Item
CLOSEFILE "Stock.dat"`],
        ]),
    ],
};
