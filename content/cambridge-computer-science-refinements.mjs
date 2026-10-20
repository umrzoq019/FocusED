// Original worked additions for existing 9618 lessons; no new syllabus units.
const fence = text => '\n```text\n' + text.trim() + '\n```\n';

export const CAMBRIDGE_COMPUTER_SCIENCE_REFINEMENTS = {
    'cpu-cycle': `
## Connect a peripheral through an appropriate port
A port supplies a defined electrical/signalling interface as well as a connector. USB carries digital data between a host and supported peripherals such as a keyboard, webcam or external drive; it can also supply power within the capabilities of the connection. HDMI carries digital video and can carry audio to a compatible display or receiver. VGA carries analogue video and does not carry the accompanying audio. A connector's shape alone does not establish its speed, supported signal modes or power capacity.

| Requirement | Appropriate connection | Reason and remaining check |
| --- | --- | --- |
| Keyboard input to a desktop | USB | Transfers keyboard reports; the OS needs suitable device support |
| Picture and sound to a modern classroom display | HDMI | Can carry both digitally; check that the source, display and settings support the required modes/audio |
| Picture to an older VGA-only projector | VGA | Matches its analogue video input; use a separate audio connection if sound is needed |

### Worked port decision and answer
A teacher has a USB webcam, a monitor with HDMI input and an old projector with VGA input. Connect the webcam by USB because its captured data must reach the computer. Use HDMI for the monitor; the availability of HDMI audio does not itself prove that this monitor contains speakers. Use a compatible VGA output for the old projector, with separate audio if required. If the computer has only digital video outputs, a suitable digital-to-analogue converter may be necessary; changing the plug shape cannot by itself convert a digital signal into an analogue one.

### Check your understanding
Can plugging an external disk into HDMI replace its USB connection? Answer: No. Those interfaces serve different communication roles; an HDMI display connection is not the disk's host-storage interface. Does VGA carry sound with the picture? Answer: No; provide a separate supported audio path.
`,
    'assembly-bits': `
## Assemble labels in two passes
A forward reference names a location before its label has been encountered. A two-pass assembler separates locating labels from generating the final instruction words. In pass one it maintains a location counter and records label/address pairs in a symbol table. It advances the counter by each instruction or data item's allocated size. In pass two it translates mnemonics, resolves symbolic operands through that table and produces the encoded program, reporting undefined symbols or invalid instructions. Duplicate label definitions must also be rejected. Assemblers may perform additional work, but these are the two responsibilities in this model.

### Worked example: a forward data reference
Assume the program begins at address 100 and every listed instruction and data item occupies one memory word. This exercise declares its own small encoding below; Cambridge does not require these invented opcode bit patterns to be memorised.
` + fence(`Start:  LDD Value
        ADD #3
        STO Result
        END
Value:  4
Result: 0`) + `
Pass one assigns addresses 100, 101, 102, 103, 104 and 105 in order. The symbol table is therefore:

| Symbol | Address | Meaning |
| --- | --- | --- |
| Start | 100 | First instruction |
| Value | 104 | Data word initially containing 4 |
| Result | 105 | Data word initially containing 0 |

The operand of LDD is the address 104, rather than the initial value 4 stored there. ADD #3 has an immediate operand, so its operand field contains 3. A first pass cannot replace Value with 4 merely because that data appears later in the source.

For this example only, use a 12-bit instruction word containing a four-bit opcode and an eight-bit unsigned operand. Declare LDD direct = 0001, ADD immediate = 0010, STO direct = 0011 and END = 0000; END uses an all-zero operand field. Pass two produces:

| Address | Source | Encoded instruction |
| --- | --- | --- |
| 100 | LDD Value | 0001 01101000 |
| 101 | ADD #3 | 0010 00000011 |
| 102 | STO Result | 0011 01101001 |
| 103 | END | 0000 00000000 |

The final two words hold the 12-bit data values 000000000100 and 000000000000. Those are data words, not instructions selected by an opcode. On execution, ACC becomes 4, then 7, and memory[105] becomes 7 before END. The assembler resolves names and encodes instructions; executing the assembled instructions performs that calculation.

### Check the effect of a source change
Insert one additional one-word instruction immediately before Value and assemble again. Answer: Value moves to address 105 and Result to 106; pass two must change LDD's operand to 01101001 and STO's operand to 01101010. The immediate literal in ADD #3 stays 3. Keeping the old symbol table would address the wrong words.
`,
    'records-arrays-files': `
## Write the complete array algorithms
An array trace explains one execution. To implement the method, declarations, bounds, loop conditions and updates must also be specified. The following pseudocode uses inclusive FOR bounds and integer indices.

### Worked example: total each row of a two-dimensional array
Declare three learners and two test marks per learner. The first index identifies the learner; the second identifies the test.
` + fence(`DECLARE Marks : ARRAY[1:3, 1:2] OF INTEGER
DECLARE Learner, Test, RowTotal, GrandTotal : INTEGER
Marks[1,1] ← 10
Marks[1,2] ← 20
Marks[2,1] ← 15
Marks[2,2] ← 25
Marks[3,1] ← 30
Marks[3,2] ← 40
GrandTotal ← 0
FOR Learner ← 1 TO 3
    RowTotal ← 0
    FOR Test ← 1 TO 2
        RowTotal ← RowTotal + Marks[Learner, Test]
    NEXT Test
    OUTPUT Learner, RowTotal
    GrandTotal ← GrandTotal + RowTotal
NEXT Learner
OUTPUT GrandTotal`) + `
The learner/total pairs are (1,30), (2,40) and (3,70); the grand total is 140. RowTotal resets inside the outer loop because each row needs its own subtotal. GrandTotal resets before both loops because it spans all rows. If RowTotal were reset only once, the reported totals would incorrectly become 30,70,140; adding those to GrandTotal would incorrectly produce 240. This concrete failure is a useful test of the variable's intended scope.

### Worked example: implement ascending bubble sort
Use a nonempty array of N integers and exchange adjacent elements only when the left one is greater. After each pass the largest remaining value is in its final position, so the next pass can stop one position earlier.
` + fence(`DECLARE Values : ARRAY[1:4] OF INTEGER
DECLARE N, Last, Index, Temp : INTEGER
DECLARE Swapped : BOOLEAN
Values[1] ← 8
Values[2] ← 3
Values[3] ← 5
Values[4] ← 1
N ← 4
Last ← N
REPEAT
    Swapped ← FALSE
    FOR Index ← 1 TO Last - 1
        IF Values[Index] > Values[Index + 1] THEN
            Temp ← Values[Index]
            Values[Index] ← Values[Index + 1]
            Values[Index + 1] ← Temp
            Swapped ← TRUE
        ENDIF
    NEXT Index
    Last ← Last - 1
UNTIL Swapped = FALSE OR Last <= 1`) + `
Pass 1 changes [8,3,5,1] into [3,5,1,8]. Pass 2 changes the unsorted prefix into [3,1,5,8]. Pass 3 produces [1,3,5,8]. The temporary value prevents overwriting an element before its old value has been copied. Using > rather than >= avoids unnecessary exchanges of equal items. For a general implementation, handle N less than 2 before entering the pass loop instead of relying on a language's behaviour for an empty FOR range.

### Check your implementation
Test sorted [1,2,3,4], reverse-sorted [4,3,2,1] and duplicates [2,1,2,1]. Answers: all finish in ascending order; the sorted input needs one no-swap pass in this implementation, and the duplicate result is [1,1,2,2]. The largest valid access is Values[Last], reached through Index+1; allowing Index to reach Last would read beyond that pass's bound.
`,
    'develop-test-maintain': `
## Work from a structure chart to pseudocode
A structure chart is a module hierarchy. Its connecting lines mean calls, and annotated data/control couples describe the information passed through each interface. A flowchart instead describes execution paths. State which convention your drawing uses so a connecting line is not mistaken for an ordinary data-flow arrow.

### Worked module chart with parameter directions
This original quiz always has three questions. IN means a value is supplied to a module; OUT means the module supplies a result to its caller. OUT values can be implemented through reference parameters in the following pseudocode.
` + fence(`RunQuiz
├── LoadQuestions
│     OUT: Questions[1:3], AnswerKey[1:3]
├── AskQuestion                 [repeat for Index = 1..3]
│     IN: Questions[Index]      OUT: Responses[Index]
├── CalculateScore
│     IN: AnswerKey, Responses  OUT: Score
└── DisplayReport
      IN: Score, QuestionCount`) + `
LoadQuestions supplies ["2+2?","3×3?","5−1?"] and answer strings ["4","9","4"]. AskQuestion displays its one supplied question and reads one response. CalculateScore gives one mark per exact matching answer in this deliberately simple model. DisplayReport displays Score and the fixed QuestionCount of 3. These contracts define the required module behaviour before the modules are connected.
` + fence(`PROCEDURE RunQuiz()
    DECLARE Questions, AnswerKey, Responses : ARRAY[1:3] OF STRING
    DECLARE Index, Score : INTEGER
    CONSTANT QuestionCount = 3
    CALL LoadQuestions(Questions, AnswerKey)
    FOR Index ← 1 TO QuestionCount
        CALL AskQuestion(Questions[Index], Responses[Index])
    NEXT Index
    CALL CalculateScore(AnswerKey, Responses, Score)
    CALL DisplayReport(Score, QuestionCount)
ENDPROCEDURE

PROCEDURE CalculateScore(BYVAL Key : ARRAY[1:3] OF STRING,
                         BYVAL Given : ARRAY[1:3] OF STRING,
                         BYREF Score : INTEGER)
    DECLARE Index : INTEGER
    Score ← 0
    FOR Index ← 1 TO 3
        IF Given[Index] = Key[Index] THEN
            Score ← Score + 1
        ENDIF
    NEXT Index
ENDPROCEDURE`) + `
The pseudocode uses the interface notation declared here; a particular implementation language may express array parameters differently. For responses ["4","8","4"], comparisons are true,false,true and the displayed result is 2 out of 3. Changing CalculateScore to return a function value is possible, but its chart/interface and caller must change consistently. Calling it without receiving that return value would lose the result.

## Represent states with labelled transitions
The same quiz has states Ready, InProgress and Submitted. The following text diagram labels each transition with its triggering event; square brackets contain a condition and text after / describes an action.
` + fence(`Ready
  └── Start / create one attempt ───────────────> InProgress

InProgress
  ├── Edit [valid question index] / save answer ─> InProgress
  └── Submit [all three responses nonblank]
             / freeze responses, calculate score ─> Submitted

Submitted
  └── Submit / return the existing result ───────> Submitted`) + `
An invalid Edit index leaves the state unchanged and reports an error. Submit with a missing response stays InProgress and explains what is missing. Edit in Submitted is rejected because the attempt is frozen. Start in Submitted does not silently create another attempt; a separately defined new-attempt action would be needed. These event rules are part of the design, not extra states.

### Worked state trace and answer
Begin Ready. Start enters InProgress. Supply "4", "8", "4" to the three questions and submit: the guard passes, the score is 2 and state becomes Submitted. Submit again returns that same result and creates no new attempt. Trying to change "8" to "9" now is rejected, so the score stays 2. A useful test checks both state and saved attempt count, because a screen showing 2 alone would not reveal a duplicate record.
`,
};
