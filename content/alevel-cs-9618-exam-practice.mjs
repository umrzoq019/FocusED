// Cambridge International AS & A Level Computer Science 9618, chapters 2 to 20. Each unit already had
// teaching lessons but only four questions. This pack adds an exam-practice lesson per unit (Paper 1–4
// style questions with mark schemes and examiner points), four more worked questions with full
// answers, including pseudocode and assembly traces, and three flashcards. Traces were run to check them.
const P = 'focused-international-v1-unit-cambridge-9618-information-representation-';
const unit = (slug, ord, name, topic, lesson, questions, cards) => ({ id: P + slug, ord, slug, name, lessonTitle: `Exam practice: ${topic}`, lesson, questions, cards });

export const CS_9618_EXAM_PRACTICE_PACK = {
    subjectId: 'focused-international-v1-subject-cambridge-9618-information-representation',
    idPrefix: 'focused-9618-exam',
    // After the unit's teaching lessons, which have no explicit order (ranked 10000).
    lessonSortOrder: 20000,
    summary: 'Cambridge 9618 Computer Science chapters 2 to 20 had four questions each. Add an exam-practice lesson with mark schemes, four more worked questions with traces, and three flashcards to every unit.',
    units: [
        unit('communication', 4, '2. Communication', 'communication', `# Exam practice: communication

## Worked example 1 — streaming data [3 marks]
A video is streamed for 2 hours at 5 Mbps. Calculate the data transferred in gigabytes (1 GB = 10⁹ bytes).

Worked solution
- 5 × 10⁶ bits per second × 7200 s = 3.6 × 10¹⁰ bits [1]
- ÷ 8 = 4.5 × 10⁹ bytes [1]
- = 4.5 GB [1]

## Worked example 2 — subnetting [4 marks]
A school network uses addresses 192.168.10.0 with subnet mask 255.255.255.0. Explain what the mask does and how many devices can be given addresses.

Worked solution
- The mask marks which bits are the network part (the first 24 bits) and which are the host part (the last 8 bits). [1]
- A device ANDs an address with the mask to find whether the destination is on its own subnet. [1]
- 8 host bits give 2⁸ = 256 combinations. [1]
- The all-0s network address and all-1s broadcast address cannot be used, so 254 hosts. [1]

## Examiner points
- Say "data is split into packets" only when the question is about the internet; a LAN question about a switch expects MAC addresses and frames.
- For client–server versus peer-to-peer, tie each point to the scenario (central backup, security policy, cost of a server).
- Bit rate questions lose marks when bits and bytes are mixed. Write the units at every step.
- Name the hardware that does each job: NIC (MAC address, connects to the medium), switch (forwards frames to one port), router (forwards packets between networks), WAP (wireless access to a wired network).`, [
            ['A video is streamed for 2 hours at 5 Mbps. How many GB are transferred? (1 GB = 10⁹ bytes)', '5 × 10⁶ × 7200 = 3.6 × 10¹⁰ bits. ÷ 8 = 4.5 × 10⁹ bytes = 4.5 GB.'],
            ['How many host addresses can be used in a network with mask 255.255.255.0, and why not 256?', 'The last 8 bits are the host part, giving 256 values. The all-0s value is the network address and all-1s is the broadcast address, so 254 can be given to devices.'],
            ['Give two reasons a business might use cloud storage, and one drawback.', 'Data can be reached from any location with internet access, and the provider handles backups and extra capacity. Drawback: access depends on the internet connection, and the data is held by a third party (security and privacy risk).'],
            ['Explain why IPv6 was introduced.', 'IPv4 uses 32-bit addresses, about 4.3 billion, which is not enough for all connected devices. IPv6 uses 128-bit addresses, giving a vastly larger address space.'],
        ], [
            ['Subnet mask', 'Shows which bits of an IP address identify the network and which identify the host.'],
            ['Static versus dynamic IP address', 'Static is fixed (servers); dynamic is assigned for a time by a DHCP server.'],
            ['Bit rate', 'Number of bits transmitted per second; divide bits by 8 to get bytes.'],
        ]),
        unit('hardware', 5, '3. Hardware', 'hardware', `# Exam practice: hardware

## Worked example 1 — logic circuit from a description [4 marks]
An alarm sounds (X = 1) when the door is open (D = 1) and the system is armed (A = 1), or when the panic button is pressed (P = 1).

Worked solution
- Expression: X = (D AND A) OR P [1]
- Circuit: an AND gate with inputs D and A, its output into an OR gate with input P [1]
- Truth table has 8 rows; X = 1 for P = 1 (4 rows) and for D = 1, A = 1, P = 0 [1]
- So X = 1 in 5 of the 8 rows [1]

## Worked example 2 — memory sizes [3 marks]
A processor has a 16-bit address bus and each address holds one byte. Calculate the maximum memory it can address.

Worked solution
- 2¹⁶ = 65 536 addresses [1]
- 65 536 bytes [1]
- = 64 KiB [1]

## Examiner points
- RAM versus ROM: volatile versus non-volatile, read–write versus read-only, and what each stores (running programs and data versus the bootstrap/firmware).
- SRAM versus DRAM: SRAM is faster, uses flip-flops, needs no refresh and is used for cache; DRAM is cheaper per bit, denser and used for main memory.
- For a sensor system, name the sensor, say it sends analogue data, mention the ADC, the stored set value, the comparison and the actuator.
- Name gates exactly. NAND and NOR are "universal": any circuit can be built from either.`, [
            ['Write a logic expression for: X = 1 when D = 1 and A = 1, or when P = 1. How many of the 8 input rows give X = 1?', 'X = (D AND A) OR P. X = 1 for the 4 rows with P = 1 and for D = 1, A = 1, P = 0: 5 rows.'],
            ['A processor has a 16-bit address bus and one byte per address. What is the maximum addressable memory?', '2¹⁶ = 65 536 bytes = 64 KiB.'],
            ['Give two differences between SRAM and DRAM, and where each is used.', 'SRAM uses flip-flops, needs no refreshing and is faster; DRAM stores charge in capacitors, needs refreshing and is cheaper and denser. SRAM is used for cache and DRAM for main memory.'],
            ['Explain the difference between a monitoring system and a control system, with an example of each.', 'A monitoring system only records or displays sensor data and may warn a user, for example a hospital heart monitor. A control system also uses actuators to change conditions based on the data, with feedback, for example a greenhouse heater.'],
        ], [
            ['Universal gates', 'NAND and NOR: any logic circuit can be built from just one of them.'],
            ['Embedded system', 'A computer system built into a larger device to perform a dedicated function.'],
            ['Actuator', 'A device that produces movement or change from an electrical signal, such as a motor or valve.'],
        ]),
        unit('processor-fundamentals', 6, '4. Processor fundamentals', 'processor fundamentals', `# Exam practice: processor fundamentals

## Worked example 1 — trace an assembly loop [5 marks]
Trace this program, which uses the Cambridge instruction set. What value is in address 200 when it ends?

\`\`\`
100 LDM #0
101 STO 200      ; Total ← 0
102 LDM #3
103 STO 201      ; Counter ← 3
104 LDD 200
105 ADD 201      ; ACC ← Total + Counter
106 STO 200
107 LDD 201
108 DEC ACC
109 STO 201
110 CMP #0
111 JPN 104      ; repeat while Counter <> 0
112 END
\`\`\`

Worked solution
| Pass | Total (200) | Counter (201) after DEC |
| --- | --- | --- |
| 1 | 3 | 2 |
| 2 | 5 | 1 |
| 3 | 6 | 0 |

- Totals 3, 5, 6 [2]; counter 2, 1, 0 [1]; loop ends when ACC = 0 so JPN does not jump [1]; final value 6 [1].

## Worked example 2 — shifts and masks [3 marks]
ACC holds 00010110. Give the result of LSL #2 and explain its effect on the denary value.

Worked solution
- 01011000 [1]
- 22 becomes 88 [1]
- A logical shift left by n multiplies an unsigned value by 2ⁿ, provided no 1s are shifted out [1]

## Examiner points
- In fetch: MAR ← [PC]; PC ← [PC] + 1; MDR ← [[MAR]]; CIR ← [MDR]. Use register transfer notation when asked.
- Immediate (#n) uses the number itself; direct uses the contents of the address; indirect uses the address held at the address; indexed adds IX to the address.
- Interrupts are checked at the end of each fetch–execute cycle; the current state is saved on a stack and the ISR runs.`, [
            ['In the assembly loop that adds Counter (3, 2, 1) to Total, what is the final Total, and why does the loop stop?', 'Total becomes 3, then 5, then 6. After the third DEC the accumulator is 0, so CMP #0 makes JPN not jump, and the program ends with 6 in address 200.'],
            ['ACC holds 00010110. What is the result of LSL #2 and what does it do to the value?', '01011000. The unsigned value changes from 22 to 88: shifting left by 2 multiplies by 2² = 4.'],
            ['ACC holds 10110100. What is the result of LSR #3?', '00010110 (denary 180 becomes 22). A logical shift right by 3 divides by 8 and discards the remainder bits shifted out.'],
            ['Write the register transfers for the fetch stage.', 'MAR ← [PC]; PC ← [PC] + 1; MDR ← [[MAR]]; CIR ← [MDR].'],
        ], [
            ['Logical shift left by n', 'Moves bits left, filling with 0s; multiplies an unsigned value by 2ⁿ if no 1s are lost.'],
            ['Indexed addressing', 'The operand address is the given address plus the contents of the index register IX.'],
            ['Interrupt handling', 'Checked at the end of each cycle; registers are saved and the interrupt service routine runs.'],
        ]),
        unit('system-software', 7, '5. System software', 'system software', `# Exam practice: system software

## Worked example 1 — operating system tasks [4 marks]
Describe two ways the operating system manages memory.

Worked solution
- Allocates memory to each process when it starts and frees it when it ends [1], keeping track of which areas are in use [1].
- Protects each process's memory so one program cannot overwrite another's data [1], and moves data to virtual memory on disk when RAM is full [1].

## Worked example 2 — choosing a translator [4 marks]
A student is writing and testing a program; a company is distributing a finished game. Recommend a translator for each and justify.

Worked solution
- Student: interpreter [1], because errors are reported line by line and the program can be tested part-written [1].
- Company: compiler [1], because it produces an executable that runs faster and the source code is not distributed [1].

## Examiner points
- Utility software examples need a purpose: a defragmenter reorders file blocks to reduce access time; a backup utility copies files so data can be restored; a virus checker detects and quarantines malware; disk formatter prepares a disk for use.
- A dynamic link library is loaded at run time and shared by several programs, saving memory and letting fixes reach every program; a change to it can also break programs that depend on it.
- IDE features fall into three groups: coding (context-sensitive prompts, auto-complete), initial error detection (dynamic syntax checks) and debugging (breakpoints, single stepping, variable watch, report window).`, [
            ['Describe two ways an operating system manages memory.', 'It allocates memory to processes and frees it when they end, keeping track of which areas are used. It protects each process\'s memory from others and uses virtual memory when RAM is full.'],
            ['Recommend a translator for a student testing a program and for a company selling a game.', 'Student: an interpreter, because errors are found line by line and incomplete code can be run. Company: a compiler, because the executable runs faster, needs no translator and keeps the source code private.'],
            ['Give one benefit and one drawback of using a DLL.', 'Benefit: code is shared and loaded only once, saving memory, and a fix updates every program using it. Drawback: a new or missing version of the DLL can stop dependent programs working.'],
            ['Name three IDE features that help debugging and say what each does.', 'Breakpoint: pauses execution at a chosen line. Single stepping: runs one statement at a time. Variable watch window: shows variable values as the program runs.'],
        ], [
            ['Interpreter', 'Translates and executes one statement at a time; stops at the first error.'],
            ['Compiler', 'Translates the whole program into object code before it runs; reports all errors at the end.'],
            ['Dynamic link library (DLL)', 'A library file loaded at run time and shared between programs.'],
        ]),
        unit('security-integrity', 8, '6. Security, privacy and data integrity', 'security and data integrity', `# Exam practice: security and data integrity

## Worked example 1 — parity block [4 marks]
Four bytes are sent with even parity in the leftmost bit, followed by a parity byte that gives even parity in each column. The received block is:

| Byte | Bits |
| --- | --- |
| 1 | 01011001 |
| 2 | 10110100 |
| 3 | 01111001 |
| 4 | 10001011 |
| Parity byte | 00010111 |

Identify the bit in error and correct it.

Worked solution
- Byte 3 has five 1s, so its row parity is wrong [1].
- Column 5 (counting from the left) has three 1s in the data plus 0 in the parity byte, an odd total [1].
- The error is in byte 3, bit 5 [1]; flip it to give 01110001 [1].

## Worked example 2 — threats and protection [4 marks]
Explain the difference between phishing and pharming, and one protection against each.

Worked solution
- Phishing: an email or message pretends to be from a trusted organisation to trick the user into giving personal details [1]. Protection: user education; never follow links in unexpected messages and check the sender [1].
- Pharming: malicious code redirects the user from a genuine website to a fake one, even when the correct address is typed [1]. Protection: check the site's digital certificate and padlock; keep anti-malware and DNS settings secure [1].

## Examiner points
- Security protects data from loss and misuse; privacy controls who can see personal data; integrity means data stays accurate and consistent.
- Validation cannot check that data is correct, only that it is reasonable.
- A parity check cannot detect an even number of bit errors in one byte; the parity block can locate a single-bit error.`, [
            ['In the parity block given, which bit is wrong and what should byte 3 be?', 'Byte 3 (01111001) has an odd number of 1s, and column 5 has an odd total. The error is byte 3, bit 5; the corrected byte is 01110001.'],
            ['Distinguish phishing from pharming.', 'Phishing tricks a user into giving details through a fake message. Pharming redirects the user to a fake website automatically, even when they type the correct address.'],
            ['Why can a single parity bit fail to detect an error?', 'If two bits in the same byte change, the number of 1s stays even (or odd), so the parity still looks correct.'],
            ['Give three validation checks for a date of birth entered as DD/MM/YYYY.', 'Format check (two digits, slash, two digits, slash, four digits); range check (month 1–12, day valid for the month); presence check (not left blank). A check that the date is not in the future is also valid.'],
        ], [
            ['Parity block', 'Row and column parity together; a single-bit error is located where the bad row and column cross.'],
            ['Pharming', 'Malicious code redirects a user to a fake website without their knowledge.'],
            ['Data integrity', 'Data is accurate, complete and consistent.'],
        ]),
        unit('ethics-ownership', 9, '7. Ethics and ownership', 'ethics and ownership', `# Exam practice: ethics and ownership

## Worked example 1 — choosing a licence [4 marks]
A developer has written a useful revision app. Compare releasing it as open-source software and as commercial software.

Worked solution
- Open source: others can study, change and share the code [1], so bugs may be found and fixed by a community, but the developer earns little directly [1].
- Commercial: users pay for a licence and normally cannot see or change the code [1], so the developer earns income and keeps control, but must handle support and fixes alone [1].

## Worked example 2 — professional conduct [4 marks]
A team leader asks a programmer to copy code from a competitor's leaked repository. Explain why this breaks a professional code of conduct and what the programmer should do.

Worked solution
- Copying the code infringes copyright and uses information obtained without permission [1].
- Codes such as the BCS code require acting with integrity and within the law [1].
- The programmer should refuse [1] and raise the concern with management or the professional body [1].

## Examiner points
- Copyright protects the expression of a program automatically; a licence says what users may do with it.
- Free software (as in freedom) and freeware (no charge) are different ideas.
- AI impact answers should be balanced: one social, one economic and one environmental point, each tied to the context.`, [
            ['Compare releasing an app as open source and as commercial software.', 'Open source lets others study, change and share the code, so a community can improve it, but income is limited. Commercial software is paid for and keeps the code private, giving income and control but the developer must support it alone.'],
            ['A programmer is asked to copy code from a competitor\'s leaked repository. What should they do and why?', 'Refuse and report the request to management or a professional body. Using the code infringes copyright and breaks the duty in professional codes to act lawfully and with integrity.'],
            ['Explain the difference between freeware and free (libre) software.', 'Freeware costs nothing but its code is usually closed and may not be changed. Free software gives users the freedom to run, study, change and share the code, and may still be sold.'],
            ['Give one economic, one social and one environmental impact of AI.', 'Economic: automation can replace some jobs while creating new ones. Social: biased training data can lead to unfair decisions. Environmental: training large models uses a lot of electricity, though AI can also optimise energy use.'],
        ], [
            ['Copyright', 'Legal right that protects the creator\'s work from being copied or used without permission.'],
            ['Software licence', 'Legal agreement stating how software may be used, copied and distributed.'],
            ['Shareware', 'Software distributed free for a trial period or with limited features before payment.'],
        ]),
        unit('databases', 10, '8. Databases', 'databases', `# Exam practice: databases

## Worked example 1 — DDL [4 marks]
Write SQL to create the table Student(StudentID, Name, TutorID), where StudentID is the primary key, Name is up to 40 characters and TutorID is a foreign key to Tutor.

Worked solution
\`\`\`
CREATE TABLE Student(
    StudentID CHARACTER(6) NOT NULL,
    Name VARCHAR(40),
    TutorID CHARACTER(4),
    PRIMARY KEY (StudentID),
    FOREIGN KEY (TutorID) REFERENCES Tutor(TutorID)
);
\`\`\`
- CREATE TABLE with three fields [1]; suitable data types [1]; PRIMARY KEY [1]; FOREIGN KEY … REFERENCES [1].

## Worked example 2 — query with a join and aggregate [4 marks]
Tables: Tutor(TutorID, TutorName) and Student(StudentID, Name, TutorID). Write a query that shows each tutor's name and the number of students they have.

Worked solution
\`\`\`
SELECT Tutor.TutorName, COUNT(Student.StudentID)
FROM Tutor INNER JOIN Student ON Tutor.TutorID = Student.TutorID
GROUP BY Tutor.TutorName;
\`\`\`
- SELECT name and COUNT [1]; INNER JOIN [1]; ON matching keys [1]; GROUP BY [1].

## Examiner points
- 1NF: no repeating groups, atomic values. 2NF: no partial dependencies on part of a composite key. 3NF: no non-key dependencies.
- A DBMS provides a data dictionary, a query processor, a developer interface, access rights and logical schema management.
- Many-to-many relationships are resolved with a link table holding both foreign keys.`, [
            ['Write SQL to create Student(StudentID, Name, TutorID) with a primary key and a foreign key to Tutor.', 'CREATE TABLE Student(StudentID CHARACTER(6) NOT NULL, Name VARCHAR(40), TutorID CHARACTER(4), PRIMARY KEY (StudentID), FOREIGN KEY (TutorID) REFERENCES Tutor(TutorID));'],
            ['Write a query to show each tutor\'s name with their number of students.', 'SELECT Tutor.TutorName, COUNT(Student.StudentID) FROM Tutor INNER JOIN Student ON Tutor.TutorID = Student.TutorID GROUP BY Tutor.TutorName;'],
            ['Write SQL to add a field Email of up to 60 characters to Student.', 'ALTER TABLE Student ADD Email VARCHAR(60);'],
            ['Students take many courses and courses have many students. How is this modelled in a relational database?', 'Add a link table, for example Enrolment(StudentID, CourseID), with a composite primary key; each field is a foreign key to Student and Course, giving two one-to-many relationships.'],
        ], [
            ['Link table', 'Resolves a many-to-many relationship into two one-to-many relationships.'],
            ['Data dictionary', 'Stores metadata about the database: tables, fields, data types, keys and validation rules.'],
            ['DDL and DML', 'DDL defines structure (CREATE, ALTER); DML queries and changes data (SELECT, INSERT, UPDATE, DELETE).'],
        ]),
        unit('algorithm-design', 11, '9. Algorithm design and problem-solving', 'algorithm design', `# Exam practice: algorithm design and problem-solving

## Worked example 1 — nested loop trace [3 marks]
\`\`\`
Count ← 0
FOR i ← 1 TO 3
    FOR j ← i TO 3
        Count ← Count + 1
    NEXT j
NEXT i
OUTPUT Count
\`\`\`
Worked solution
- i = 1: j takes 1, 2, 3, so three increments [1]
- i = 2: two increments; i = 3: one increment [1]
- Output 6 [1]

## Worked example 2 — write an algorithm [6 marks]
Write pseudocode that inputs exam marks until −1 is entered, then outputs how many marks were entered and the highest mark. Validate that each mark is from 0 to 100.

Worked solution
\`\`\`
Count ← 0
Highest ← -1
INPUT Mark
WHILE Mark <> -1
    IF Mark >= 0 AND Mark <= 100 THEN
        Count ← Count + 1
        IF Mark > Highest THEN
            Highest ← Mark
        ENDIF
    ELSE
        OUTPUT "Mark must be 0 to 100"
    ENDIF
    INPUT Mark
ENDWHILE
OUTPUT Count, Highest
\`\`\`
- Initialise Count and Highest [1]; input before and at the end of the loop [1]; WHILE with the rogue value [1]; range validation [1]; update Count and Highest [1]; output after the loop [1].

## Examiner points
- Choose the loop by the stopping rule: FOR for a known count, WHILE for possibly zero repeats, REPEAT for at least one.
- A structure chart shows modules, parameters passed between them and selection or repetition symbols.`, [
            ['How many times does Count increase when an outer loop runs i from 1 to 3 and the inner loop runs j from i to 3?', '3 + 2 + 1 = 6 times, so the output is 6.'],
            ['Why is the INPUT statement repeated at the end of a WHILE loop that reads until a rogue value?', 'The first value is read before the loop so the condition can be tested; reading again at the end gives the next value to test, so the rogue value itself is never processed.'],
            ['Explain stepwise refinement.', 'A problem is broken down into smaller sub-steps, each refined further until every step can be written directly as program code.'],
            ['What does a structure chart show?', 'The modules of a program in a hierarchy, the parameters passed between them, and symbols for selection and iteration.'],
        ], [
            ['Rogue value', 'A special input value, such as −1, that marks the end of data and is not processed.'],
            ['Stepwise refinement', 'Breaking a problem into smaller steps until each can be coded directly.'],
            ['Structure chart', 'Diagram showing a program\'s modules, their hierarchy and the parameters passed between them.'],
        ]),
        unit('data-types-structures', 12, '10. Data types and structures', 'data types and structures', `# Exam practice: data types and structures

## Worked example 1 — bubble sort with a flag [5 marks]
Write a bubble sort for the 1D array Nums[1:N] that stops early when a pass makes no swaps.

Worked solution
\`\`\`
Last ← N - 1
REPEAT
    Swapped ← FALSE
    FOR i ← 1 TO Last
        IF Nums[i] > Nums[i + 1] THEN
            Temp ← Nums[i]
            Nums[i] ← Nums[i + 1]
            Nums[i + 1] ← Temp
            Swapped ← TRUE
        ENDIF
    NEXT i
    Last ← Last - 1
UNTIL NOT Swapped OR Last = 0
\`\`\`
- Outer loop with flag [1]; inner loop to Last [1]; comparison of neighbours [1]; swap using a temporary variable [1]; reduce the pass length or stop when no swap [1].

## Worked example 2 — reading a text file [4 marks]
Write pseudocode that reads every line of Names.txt into the array Names and stores how many lines were read.

Worked solution
\`\`\`
Index ← 0
OPENFILE "Names.txt" FOR READ
WHILE NOT EOF("Names.txt")
    Index ← Index + 1
    READFILE "Names.txt", Names[Index]
ENDWHILE
CLOSEFILE "Names.txt"
\`\`\`
- Open for READ [1]; loop until EOF [1]; READFILE into the next element [1]; close the file [1].

## Examiner points
- A 2D array declared DECLARE Grid : ARRAY[1:10, 1:6] OF INTEGER holds 60 elements.
- For a stack, check for overflow before PUSH and underflow before POP; for a queue, use MOD to wrap the pointers.`, [
            ['Why does a bubble sort use a Swapped flag?', 'If a whole pass makes no swaps the array is sorted, so the flag lets the algorithm stop early instead of doing every remaining pass.'],
            ['Write the pseudocode to read every line of Names.txt into the array Names.', 'Index ← 0; OPENFILE "Names.txt" FOR READ; WHILE NOT EOF("Names.txt"): Index ← Index + 1; READFILE "Names.txt", Names[Index]; ENDWHILE; CLOSEFILE "Names.txt".'],
            ['How many elements are in ARRAY[1:10, 1:6], and how do you refer to the element in row 3, column 5?', '10 × 6 = 60 elements. Grid[3, 5].'],
            ['What must be checked before pushing an item onto an array-based stack?', 'That the stack is not full: if the top pointer already equals the last index, the push would overflow and must be refused.'],
        ], [
            ['Stack', 'Last in, first out structure; PUSH and POP at the top pointer.'],
            ['Queue', 'First in, first out structure; items join at the rear and leave from the front.'],
            ['EOF()', 'Function that returns TRUE when the end of a file being read has been reached.'],
        ]),
        unit('programming', 13, '11. Programming', 'programming', `# Exam practice: programming

## Worked example 1 — string handling [5 marks]
Write a function Reverse(Text : STRING) RETURNS STRING that returns Text with its characters in reverse order.

Worked solution
\`\`\`
FUNCTION Reverse(Text : STRING) RETURNS STRING
    DECLARE Result : STRING
    DECLARE i : INTEGER
    Result ← ""
    FOR i ← LENGTH(Text) TO 1 STEP -1
        Result ← Result & MID(Text, i, 1)
    NEXT i
    RETURN Result
ENDFUNCTION
\`\`\`
- Header with parameter and return type [1]; initialise Result [1]; loop from LENGTH(Text) down to 1 [1]; concatenate one character with MID [1]; RETURN [1]. Reverse("STACK") returns "KCATS".

## Worked example 2 — procedures and parameters [3 marks]
Explain when a parameter should be passed by reference.

Worked solution
- When the procedure must change the caller's variable [1], for example a Swap procedure [1]; the procedure receives the address, not a copy, so changes are seen after the call [1].

## Examiner points
- Use the Cambridge built-in functions exactly: LEFT, RIGHT, MID, LENGTH, LCASE, UCASE, NUM_TO_STR, STR_TO_NUM, INT, MOD, DIV, RAND.
- Declare variables and their types when the question asks for declarations.
- Functions return a value and are used in expressions; procedures are called with CALL.`, [
            ['Write a function that returns a string reversed, and give the result for "STACK".', 'Loop i from LENGTH(Text) TO 1 STEP -1, appending MID(Text, i, 1) to Result, then RETURN Result. Reverse("STACK") returns "KCATS".'],
            ['When should a parameter be passed by reference? Give an example.', 'When the procedure must change the caller\'s variable, such as Swap(BYREF A, BYREF B). The procedure works on the original variable through its address, not a copy.'],
            ['What do LEFT("Computer", 3) and RIGHT("Computer", 2) return?', 'LEFT returns "Com" and RIGHT returns "er".'],
            ['Write a statement that outputs whether the integer N is even.', 'IF N MOD 2 = 0 THEN OUTPUT "Even" ELSE OUTPUT "Odd" ENDIF.'],
        ], [
            ['MID(s, start, length)', 'Returns length characters of s starting at position start (positions from 1).'],
            ['BYREF parameter', 'The procedure works on the caller\'s variable, so changes remain after the call.'],
            ['Function versus procedure', 'A function returns a value used in an expression; a procedure is called with CALL.'],
        ]),
        unit('software-development', 14, '12. Software development', 'software development', `# Exam practice: software development

## Worked example 1 — test plan [6 marks]
A function accepts a percentage as an integer from 0 to 100. Complete a test plan with normal, extreme, boundary and abnormal data.

Worked solution
| Test | Type | Expected result |
| --- | --- | --- |
| 57 | Normal | Accepted |
| 0 and 100 | Extreme | Accepted |
| −1 and 101 | Boundary (just outside) | Rejected |
| "fifty" or 45.5 | Abnormal | Rejected |

- One mark per correct type with suitable data and expected result, to 6.

## Worked example 2 — dry run with a trace table [4 marks]
\`\`\`
X ← 10
Y ← 3
WHILE X > Y
    X ← X - Y
ENDWHILE
OUTPUT X
\`\`\`
Worked solution
| X | Y | X > Y |
| --- | --- | --- |
| 10 | 3 | TRUE |
| 7 | 3 | TRUE |
| 4 | 3 | TRUE |
| 1 | 3 | FALSE |
- Output 1 [1]. The loop calculates 10 MOD 3 for positive values [1].

## Examiner points
- Black-box testing checks inputs against expected outputs without seeing the code; white-box testing uses knowledge of the code to test every path.
- Stub testing uses simple placeholder modules so others can be tested early.
- Maintenance types: corrective (fix errors), adaptive (meet new requirements), perfective (improve performance or usability).`, [
            ['Give normal, extreme, boundary and abnormal test data for an integer percentage from 0 to 100.', 'Normal: 57 (accepted). Extreme: 0 and 100 (accepted). Boundary: −1 and 101 (rejected). Abnormal: "fifty" or 45.5 (rejected).'],
            ['Trace X ← 10, Y ← 3, WHILE X > Y: X ← X − Y. What is output?', 'X takes 10, 7, 4, 1. When X = 1 the condition is false, so 1 is output (10 MOD 3).'],
            ['Distinguish black-box from white-box testing.', 'Black-box testing compares outputs with expected results for chosen inputs without looking at the code. White-box testing uses the code to choose data that exercises every path and condition.'],
            ['What is stub testing and why is it used?', 'A simple placeholder replaces a module not yet written, returning fixed values, so the modules that call it can be tested early.'],
        ], [
            ['Extreme data', 'Valid data at the very limits of the acceptable range.'],
            ['White-box testing', 'Testing that uses knowledge of the code to exercise every path.'],
            ['Stub', 'A placeholder module used so other modules can be tested before it is written.'],
        ]),
        unit('further-data-representation', 15, '13. Further data representation', 'further data representation', `# Exam practice: further data representation

## Worked example 1 — denary to normalised floating point [4 marks]
Represent 6.75 using an 8-bit two's complement mantissa and a 4-bit two's complement exponent, binary point after the first mantissa bit.

Worked solution
- 6.75 = 110.11 in binary [1]
- = 0.11011 × 2³ [1]
- Mantissa 01101100 [1], exponent 0011 [1]

## Worked example 2 — a negative value [4 marks]
Represent −3.5 in the same format.

Worked solution
- 3.5 = 11.1 = 0.111 × 2², so the mantissa for +0.875 is 01110000 [1]
- Two's complement: invert to 10001111 and add 1 to give 10010000 [1]
- Exponent 0010 [1]
- Check: 1.0010000 = −1 + 0.125 = −0.875, × 4 = −3.5 [1]

## Examiner points
- Normalised positive mantissas start 01, negative ones start 10.
- More mantissa bits give more precision; more exponent bits give a larger range.
- Some denary fractions such as 0.1 cannot be represented exactly in binary, causing rounding errors.
- User-defined types: enumerated (TYPE Day = (Mon, Tue, …)), pointer (TYPE PInt = ^INTEGER), record, set.`, [
            ['Represent 6.75 with an 8-bit mantissa and 4-bit exponent (both two\'s complement, normalised).', '6.75 = 110.11 = 0.11011 × 2³. Mantissa 01101100, exponent 0011.'],
            ['Represent −3.5 in the same format.', '3.5 = 0.111 × 2², mantissa 01110000; two\'s complement gives 10010000. Exponent 0010. Check: −0.875 × 4 = −3.5.'],
            ['Why can 0.1 not be stored exactly in binary floating point?', '0.1 is a recurring fraction in binary (0.000110011…), so it must be cut off to fit the mantissa, giving a rounding error.'],
            ['Explain the trade-off between mantissa and exponent bits for a fixed total size.', 'More mantissa bits give greater precision but fewer exponent bits, so a smaller range. More exponent bits give a larger range but less precision.'],
        ], [
            ['Normalised floating point', 'Mantissa starts 01 (positive) or 10 (negative), giving maximum precision.'],
            ['Precision versus range', 'Mantissa bits set precision; exponent bits set range.'],
            ['Enumerated type', 'A user-defined type listing its possible values, e.g. TYPE Season = (Spring, Summer, Autumn, Winter).'],
        ]),
        unit('communication-technologies', 16, '14. Communication and internet technologies', 'communication and internet technologies', `# Exam practice: communication and internet technologies

## Worked example 1 — the TCP/IP stack [4 marks]
Describe what happens at each layer when a web page request is sent.

Worked solution
- Application: HTTP(S) forms the request for the page [1].
- Transport: TCP splits data into segments, adds port numbers and sequence numbers, and handles acknowledgements and resending [1].
- Internet: IP adds source and destination IP addresses and routes packets [1].
- Link: the network hardware adds MAC addresses and sends frames over the physical medium [1].

## Worked example 2 — peer-to-peer file sharing [3 marks]
Explain how BitTorrent shares a large file.

Worked solution
- The file is split into small pieces; a tracker tells a new peer which peers (the swarm) hold pieces [1].
- The peer downloads different pieces from many peers at once [1].
- As it receives pieces it uploads them to others, so load is shared and download is fast; seeds hold the complete file [1].

## Examiner points
- Protocols to name: HTTP and HTTPS (web), FTP (file transfer), SMTP (send mail), POP3 and IMAP (receive mail).
- Circuit switching suits real-time calls with a fixed path; packet switching suits bursty data and uses bandwidth efficiently.
- A router examines destination IP addresses and uses its routing table to forward packets towards the next hop.`, [
            ['Describe the role of each TCP/IP layer when requesting a web page.', 'Application: HTTP forms the request. Transport: TCP segments it, adds ports and sequence numbers, and resends lost data. Internet: IP adds addresses and routes. Link: hardware sends frames using MAC addresses.'],
            ['How does BitTorrent share a large file efficiently?', 'The file is split into pieces. A tracker tells a peer which others hold pieces; it downloads different pieces from many peers at once and uploads pieces it has, sharing the load.'],
            ['Which protocol is used to send email from a client to a mail server, and which to keep a mailbox synchronised?', 'SMTP sends mail; IMAP keeps messages on the server and synchronises them across devices.'],
            ['Give one advantage and one disadvantage of packet switching compared with circuit switching.', 'Advantage: links are shared, so bandwidth is used efficiently and a failed route can be avoided. Disadvantage: packets can arrive late or out of order, which affects real-time traffic.'],
        ], [
            ['TCP', 'Transport layer protocol that segments data, numbers it and resends lost segments for reliable delivery.'],
            ['Tracker (BitTorrent)', 'Server that tells peers which other peers hold pieces of a file.'],
            ['IMAP', 'Protocol that keeps email on the server and synchronises it across devices.'],
        ]),
        unit('further-hardware', 17, '15. Further hardware', 'further hardware', `# Exam practice: further hardware

## Worked example 1 — Boolean algebra [4 marks]
Simplify NOT(A + B) . A.

Worked solution
- De Morgan: NOT(A + B) = Ā.B̄ [1]
- So the expression is Ā.B̄.A [1]
- = (A.Ā).B̄ [1]
- = 0.B̄ = 0 [1]

## Worked example 2 — Karnaugh map [4 marks]
X = Ā.B + A.B + A.B̄. Simplify with a Karnaugh map.

Worked solution
| | B̄ | B |
| --- | --- | --- |
| Ā | 0 | 1 |
| A | 1 | 1 |
- Group the column B (two cells) [1] and the row A (two cells) [1].
- X = A + B [2]

## Examiner points
- A Karnaugh map group must be a rectangle of 1, 2, 4 or 8 cells; groups may overlap and wrap round the edges.
- An SR flip-flop with S = 1, R = 1 is invalid; the JK flip-flop toggles when J = K = 1 on a clock pulse.
- Parallel architectures: SISD (one processor), SIMD (same instruction on many data, e.g. graphics), MISD, MIMD (multicore). Virtual machines run one operating system inside another.`, [
            ['Simplify NOT(A + B) . A.', 'De Morgan gives Ā.B̄.A. Since A.Ā = 0, the whole expression is 0.'],
            ['Simplify X = Ā.B + A.B + A.B̄.', 'A Karnaugh map groups column B and row A, so X = A + B (an OR gate).'],
            ['What does a JK flip-flop do when J = 1 and K = 1 at a clock pulse?', 'It toggles: the output Q changes to the opposite state.'],
            ['Give one benefit and one drawback of a virtual machine.', 'Benefit: several operating systems can run on one computer, and software can be tested safely in isolation. Drawback: it runs more slowly than on real hardware because the host shares resources and translates instructions.'],
        ], [
            ['De Morgan\'s laws', 'NOT(A + B) = Ā.B̄ and NOT(A.B) = Ā + B̄.'],
            ['Karnaugh map grouping', 'Rectangles of 1, 2, 4 or 8 cells containing 1s; larger groups give simpler terms.'],
            ['SIMD', 'Single instruction, multiple data: one instruction applied to many data items at once.'],
        ]),
        unit('further-system-software', 18, '16. Further system software', 'further system software', `# Exam practice: further system software

## Worked example 1 — round robin [4 marks]
Jobs A (6 ms), B (3 ms) and C (5 ms) arrive at time 0 in that order. Round robin uses a time slice of 4 ms. Find each job's finish time and the average waiting time.

Worked solution
- A runs 0–4, B runs 4–7 and finishes, C runs 7–11, A runs 11–13 and finishes, C runs 13–14 and finishes [1].
- Finish times: B 7, A 13, C 14 ms [1].
- Waiting = finish − burst: A 7, B 4, C 9 ms [1].
- Average = 20 ÷ 3 = 6.67 ms [1].

## Worked example 2 — BNF [3 marks]
Using the rules below, is A12 a valid <identifier>?
\`\`\`
<letter> ::= A | B | C
<digit> ::= 0 | 1 | 2
<identifier> ::= <letter> | <identifier><letter> | <identifier><digit>
\`\`\`
Worked solution
- A is a <letter>, so A is an <identifier> [1].
- A1 is <identifier><digit> [1].
- A12 is <identifier><digit>, so it is valid [1]. 1A is not, because an identifier must start with a letter.

## Examiner points
- Process states: running, ready, blocked. A process moves from running to blocked while waiting for I/O.
- Thrashing happens when pages are swapped between RAM and disk so often that little useful work is done.
- Reverse Polish notation is evaluated with a stack and needs no brackets.`, [
            ['Round robin with a 4 ms slice runs A (6), B (3) and C (5). Find the average waiting time.', 'Order: A 0–4, B 4–7, C 7–11, A 11–13, C 13–14. Waiting = finish − burst: A 7, B 4, C 9. Average 6.67 ms.'],
            ['Using <identifier> ::= <letter> | <identifier><letter> | <identifier><digit>, is A12 valid? Is 1A?', 'A12 is valid: A is a letter, then digits are added one at a time. 1A is invalid because an identifier must start with a letter.'],
            ['What is thrashing?', 'When pages are swapped between main memory and virtual memory so often that the processor spends most of its time paging rather than running processes.'],
            ['Convert (A + B) * C to reverse Polish notation.', 'A B + C *'],
        ], [
            ['Round robin', 'Each process runs for a fixed time slice in turn, then rejoins the ready queue.'],
            ['BNF', 'Notation that defines the syntax of a language with rules such as <x> ::= … | ….'],
            ['Thrashing', 'Excessive paging that leaves little time for useful processing.'],
        ]),
        unit('advanced-security', 19, '17. Security', 'security', `# Exam practice: security

## Worked example 1 — digital signatures [5 marks]
Explain how a digital signature is produced and checked.

Worked solution
- The sender hashes the message to produce a digest [1].
- The digest is encrypted with the sender's private key; this is the signature [1].
- The message and signature are sent [1].
- The receiver decrypts the signature with the sender's public key and hashes the received message [1].
- If the two digests match, the message is unaltered and came from the holder of the private key [1].

## Worked example 2 — TLS handshake [4 marks]
Outline how a browser and server set up a secure TLS connection.

Worked solution
- The client sends a hello with the cipher suites it supports; the server replies with its choice and its digital certificate [1].
- The client checks the certificate against a trusted certificate authority [1].
- The two sides use asymmetric encryption to agree a shared session key [1].
- The rest of the session is encrypted with the faster symmetric session key [1].

## Examiner points
- Encryption with the receiver's public key gives confidentiality; a signature with the sender's private key gives authentication and integrity.
- A certificate authority signs a certificate that links a public key to an owner.
- Quantum cryptography uses the properties of photons to distribute keys; any eavesdropping disturbs them and is detected.`, [
            ['How is a digital signature produced and verified?', 'The sender hashes the message and encrypts the digest with their private key. The receiver decrypts it with the sender\'s public key, hashes the received message and compares the two digests.'],
            ['Outline the TLS handshake.', 'Client hello with supported ciphers; server replies with its choice and certificate; client verifies the certificate with a trusted CA; asymmetric encryption is used to agree a session key; the session then uses symmetric encryption.'],
            ['What does a digital certificate contain and who issues it?', 'The owner\'s identity, their public key, validity dates and the issuer\'s digital signature. It is issued by a certificate authority.'],
            ['Why is a message hashed before it is signed?', 'The digest is short and fixed-length, so encrypting it is much faster than encrypting the whole message, and any change to the message changes the digest.'],
        ], [
            ['Digital certificate', 'Links a public key to its owner; signed by a certificate authority.'],
            ['Session key', 'Symmetric key agreed during a handshake and used to encrypt one session.'],
            ['Hash digest', 'Fixed-length value computed from a message; any change gives a different digest.'],
        ]),
        unit('artificial-intelligence', 20, '18. Artificial intelligence', 'artificial intelligence', `# Exam practice: artificial intelligence

## Worked example 1 — Dijkstra's algorithm [5 marks]
Edges: S–A 4, S–B 1, B–A 2, A–G 5, B–G 8. Find the shortest path from S to G.

Worked solution
| Step | Visit | S | A | B | G |
| --- | --- | --- | --- | --- | --- |
| 1 | S | 0 | 4 | 1 | ∞ |
| 2 | B | 0 | 3 (via B) | 1 | 9 (via B) |
| 3 | A | 0 | 3 | 1 | 8 (via A) |
| 4 | G | 0 | 3 | 1 | 8 |
- Visit the unvisited node with the smallest distance each time [1]; update A to 3 through B [1]; update G to 9 then 8 [2]; path S–B–A–G, length 8 [1].

## Worked example 2 — choosing a learning method [3 marks]
Choose a type of machine learning for each task: predicting house prices from past sales; grouping customers by buying habits; teaching a robot to walk.

Worked solution
- House prices: supervised learning (labelled examples; regression) [1].
- Customer groups: unsupervised learning (finding clusters in unlabelled data) [1].
- Robot walking: reinforcement learning (rewards for progress, penalties for falling) [1].

## Examiner points
- A* adds a heuristic estimate h(n) to the path cost g(n); with an admissible heuristic it finds the shortest path while exploring fewer nodes than Dijkstra.
- Regression predicts a continuous value; classification predicts a category.
- Back propagation adjusts weights in a neural network to reduce the output error.`, [
            ['Use Dijkstra\'s algorithm on S–A 4, S–B 1, B–A 2, A–G 5, B–G 8. What is the shortest path from S to G?', 'Visit S, then B (1), updating A to 3 and G to 9; visit A (3), updating G to 8. Shortest path S–B–A–G, length 8.'],
            ['Choose a learning type for predicting house prices, grouping customers and teaching a robot to walk.', 'Supervised (labelled data, regression); unsupervised (clustering unlabelled data); reinforcement (rewards and penalties).'],
            ['What is the difference between regression and classification?', 'Regression predicts a continuous numerical value, such as a price. Classification predicts which category an item belongs to, such as spam or not spam.'],
            ['Why can A* explore fewer nodes than Dijkstra\'s algorithm?', 'A* adds a heuristic estimate of the remaining distance to the goal, so it prefers nodes that appear to lead towards the goal instead of expanding equally in all directions.'],
        ], [
            ['Dijkstra\'s algorithm', 'Repeatedly visits the unvisited node with the smallest known distance and updates its neighbours.'],
            ['Heuristic', 'An estimate of the cost from a node to the goal, used by A*.'],
            ['Regression', 'Machine learning that predicts a continuous value from input data.'],
        ]),
        unit('advanced-algorithms', 21, '19. Computational thinking and problem-solving', 'computational thinking and problem-solving', `# Exam practice: computational thinking and problem-solving

## Worked example 1 — binary tree traversal [4 marks]
The values 50, 30, 70, 20, 40, 60 are inserted in that order into an empty binary search tree. Give the in-order, pre-order and post-order traversals.

Worked solution
- Tree: 50 at the root; 30 left and 70 right; 20 and 40 under 30; 60 left of 70 [1].
- In-order (left, root, right): 20, 30, 40, 50, 60, 70 [1].
- Pre-order (root, left, right): 50, 30, 20, 40, 70, 60 [1].
- Post-order (left, right, root): 20, 40, 30, 60, 70, 50 [1].

## Worked example 2 — recursive binary search [5 marks]
\`\`\`
FUNCTION Search(List : ARRAY, Low, High, Item : INTEGER) RETURNS INTEGER
    IF Low > High THEN
        RETURN -1
    ENDIF
    Mid ← (Low + High) DIV 2
    IF List[Mid] = Item THEN
        RETURN Mid
    ELSE
        IF List[Mid] < Item THEN
            RETURN Search(List, Mid + 1, High, Item)
        ELSE
            RETURN Search(List, Low, Mid - 1, Item)
        ENDIF
    ENDIF
ENDFUNCTION
\`\`\`
- Base case for not found [1]; middle index with DIV [1]; return when found [1]; recursive call on the upper half [1]; on the lower half [1].

## Examiner points
- Every recursive routine needs a base case and must move towards it; each call uses stack space, so deep recursion can overflow the stack.
- Linear search O(n), binary search O(log n), bubble and insertion sort O(n²).
- An in-order traversal of a binary search tree outputs the values in ascending order.`, [
            ['Insert 50, 30, 70, 20, 40, 60 into a binary search tree. Give the in-order traversal.', '20, 30, 40, 50, 60, 70: an in-order traversal of a binary search tree gives ascending order.'],
            ['Give the pre-order and post-order traversals of the same tree.', 'Pre-order: 50, 30, 20, 40, 70, 60. Post-order: 20, 40, 30, 60, 70, 50.'],
            ['What are the two essential features of a recursive routine?', 'A base case that stops the recursion, and a general case that calls itself with a smaller problem moving towards the base case.'],
            ['Why can recursion use more memory than iteration?', 'Each call pushes a new stack frame with its parameters, local variables and return address until the base case is reached.'],
        ], [
            ['In-order traversal', 'Left subtree, root, right subtree: ascending order for a binary search tree.'],
            ['Base case', 'The condition in a recursive routine that returns without calling itself again.'],
            ['O(log n)', 'Time grows with the logarithm of n, as in binary search, which halves the data each step.'],
        ]),
        unit('further-programming', 22, '20. Further programming', 'further programming', `# Exam practice: further programming

## Worked example 1 — a class in pseudocode [6 marks]
Write a class Account with private attributes AccountID (string) and Balance (real), a constructor, a getter for Balance and a method Withdraw(Amount) that returns FALSE if there is not enough money.

Worked solution
\`\`\`
CLASS Account
    PRIVATE AccountID : STRING
    PRIVATE Balance : REAL
    PUBLIC PROCEDURE NEW(ID : STRING)
        AccountID ← ID
        Balance ← 0
    ENDPROCEDURE
    PUBLIC FUNCTION GetBalance() RETURNS REAL
        RETURN Balance
    ENDFUNCTION
    PUBLIC FUNCTION Withdraw(Amount : REAL) RETURNS BOOLEAN
        IF Amount > Balance THEN
            RETURN FALSE
        ENDIF
        Balance ← Balance - Amount
        RETURN TRUE
    ENDFUNCTION
ENDCLASS
\`\`\`
- Private attributes [1]; constructor setting both [1]; getter [1]; Withdraw header [1]; check [1]; update and return [1].

## Worked example 2 — random file access [3 marks]
Explain how a record is read directly from a random-access file.

Worked solution
- The record's key is used (for example with a hash function) to calculate its address [1].
- SEEK moves the file pointer to that address [1].
- GETRECORD reads the record into a variable of the record type [1].

## Examiner points
- Inheritance: a subclass gains the attributes and methods of its superclass. Polymorphism: a subclass redefines an inherited method. Containment: a class has objects of another class as attributes.
- Exception handling separates the normal path from error handling; it is used for file errors, invalid input and division by zero.
- Declarative languages state facts and rules; a query finds values that satisfy them.`, [
            ['Write a Withdraw method for an Account class that refuses withdrawals larger than the balance.', 'PUBLIC FUNCTION Withdraw(Amount : REAL) RETURNS BOOLEAN: IF Amount > Balance THEN RETURN FALSE ENDIF; Balance ← Balance − Amount; RETURN TRUE; ENDFUNCTION.'],
            ['How is a record read directly from a random-access file?', 'Calculate the record\'s address from its key, use SEEK to move to that address, then GETRECORD reads it into a record variable.'],
            ['Explain the difference between inheritance and containment.', 'Inheritance is an "is a" relationship: a subclass gains its superclass\'s attributes and methods. Containment (aggregation) is a "has a" relationship: an object holds other objects as attributes.'],
            ['Give two situations where exception handling should be used.', 'Opening a file that may not exist, and converting user input that may not be a valid number (or dividing by a value that may be zero).'],
        ], [
            ['Constructor', 'Method that runs when an object is created and sets its initial attribute values.'],
            ['SEEK and GETRECORD', 'Move to a record\'s address in a random file, then read the record.'],
            ['Containment', 'A "has a" relationship: a class has objects of another class as attributes.'],
        ]),
    ],
};
