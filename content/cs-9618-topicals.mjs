// Original FocusED topical questions for Cambridge International AS & A Level Computer Science 9618,
// one topic per syllabus chapter (AS 1–12, A Level 13–20). Each topic has three multiple-choice theory
// checks and a structured question in the style of Papers 1–4 with a point-by-point mark scheme.
// Pseudocode follows the Cambridge pseudocode guide. Numbers and traces were checked by running them.
import { filterTopics } from '../app/lib/topicals.mjs';

export const CS_TOPICALS_PATH = '/mock-exams/cs-9618';
export const CS_SYLLABUS = 'https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-computer-science-9618/';
export const CS_OFFICIAL_PAPERS = 'https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-computer-science-9618/past-papers/';
export const CS_COURSE = '/exam-prep/a-level?subject=focused-international-v1-subject-cambridge-9618-information-representation&view=study';

const mcq = (id, prompt, options, answer, explanation, code) => ({ id, prompt, options, answer, explanation, ...(code ? { code } : {}) });
const part = (question, ...points) => ({ question, points });
const AS = 'AS Level';
const AL = 'A Level';

export const csTopics = [
    {
        id: 'information-representation', level: AS,
        title: '1 Information representation',
        keywords: 'binary denary hexadecimal two\'s complement BCD ASCII Unicode bitmap colour depth resolution sound sampling compression lossy lossless run-length',
        intro: 'Convert between number bases, size image and sound files, and choose a compression method.',
        mcq: [
            mcq('twos-complement-value', 'What is the denary value of the 8-bit two\'s complement integer 10110110?', ['−74', '−54', '182', '−73'], 0, 'The most significant bit is worth −128: −128 + 32 + 16 + 4 + 2 = −74. 182 reads the byte as unsigned.'),
            mcq('bitmap-size', 'A bitmap image is 800 × 600 pixels with a colour depth of 8 bits. Ignoring metadata, what is its file size?', ['468.75 KiB', '480 KiB', '3.66 MiB', '58.6 KiB'], 0, '800 × 600 = 480 000 pixels at 1 byte each = 480 000 bytes. 480 000 ÷ 1024 = 468.75 KiB. 480 is the size in kB (1000 bytes), not KiB; 58.6 KiB assumes 1 bit per pixel.'),
            mcq('compress-source-code', 'Which compression is suitable for a program\'s source code file?', ['Lossy, because it gives the smallest file', 'Lossless, because every character must be restored exactly', 'Lossy, but only for the comments', 'None, because text cannot be compressed'], 1, 'Changing a single character can stop a program compiling, so the original must be rebuilt exactly. Lossless methods such as run-length or dictionary encoding do this.'),
        ],
        structured: {
            setup: 'A sound clip is recorded in mono at a sampling rate of 22 050 Hz with a sampling resolution of 8 bits. It lasts 10 seconds.',
            parts: [
                part('Calculate the file size in bytes, ignoring metadata.', '22 050 × 8 × 10 = 1 764 000 bits.', 'Divide by 8 to give 220 500 bytes.'),
                part('State the effect on the file size and on the sound of using a 16-bit sampling resolution.', 'The file size doubles, to 441 000 bytes.', 'Each sample can take more values, so the quantisation error is smaller and playback is closer to the original sound.'),
                part('Convert the denary number −45 to 8-bit two\'s complement.', '+45 is 00101101.', 'Invert the bits and add 1 to give 11010011.'),
            ],
        },
    },
    {
        id: 'communication', level: AS,
        title: '2 Communication',
        keywords: 'LAN WAN client-server peer-to-peer topology star mesh bus switch router NIC bit rate IP address IPv4 IPv6 private public DNS cloud',
        intro: 'Compare network models and topologies, work out transfer times and explain IP addressing and DNS.',
        mcq: [
            mcq('transfer-time', 'A 25 MB file is sent over a link with a bit rate of 40 Mbps. Ignoring overheads, how long does the transfer take? (1 MB = 10⁶ bytes and 1 Mbps = 10⁶ bits per second.)', ['0.625 s', '5.0 s', '1.6 s', '40 s'], 1, '25 MB = 200 Mb (× 8). 200 ÷ 40 = 5.0 s. 0.625 s forgets to convert bytes to bits.'),
            mcq('private-ip', 'Which statement describes a private IPv4 address?', ['It can be routed directly across the internet', 'It is used inside a LAN and is not routed on the public internet', 'It is always assigned permanently by the ISP', 'It is a 128-bit address written in hexadecimal'], 1, 'Private ranges such as 192.168.x.x are reused in many LANs. A router translates them to its public address (NAT). 128-bit hexadecimal addresses are IPv6.'),
            mcq('star-failure', 'In a star topology, what happens when the cable between one workstation and the central switch fails?', ['The whole network stops', 'Only that workstation loses its connection', 'Every frame now collides on a shared bus', 'The switch broadcasts all traffic to every device'], 1, 'Each device has its own link to the switch, so a cable fault isolates only that device. Failure of the switch itself would stop the network.'),
        ],
        structured: {
            setup: 'A school connects 200 computers in a LAN through switches and uses one router for internet access.',
            parts: [
                part('Explain the role of a switch in the LAN.', 'It reads the destination MAC address of each frame it receives.', 'It forwards the frame only to the port where that device is connected, using its table of MAC addresses.'),
                part('Explain the role of the router.', 'It connects the LAN to another network, here the internet.', 'It forwards packets between networks using IP addresses, and translates private addresses to its public address.'),
                part('Describe how DNS lets a student\'s browser reach www.example.org.', 'The browser sends the domain name to a DNS server.', 'The DNS server returns the matching IP address (asking other DNS servers if needed), and the browser requests the page from that address.'),
            ],
        },
    },
    {
        id: 'hardware', level: AS,
        title: '3 Hardware',
        keywords: 'logic gates truth table NAND NOR XOR RAM ROM SRAM DRAM EEPROM buffer sensor actuator control system monitoring ADC DAC embedded',
        intro: 'Work through logic expressions, choose memory types and explain monitoring and control systems.',
        mcq: [
            mcq('logic-zero', 'For which inputs is X = NOT (A AND B) OR C equal to 0?', ['A = 1, B = 1, C = 0', 'A = 0, B = 0, C = 0', 'A = 1, B = 0, C = 1', 'A = 1, B = 1, C = 1'], 0, 'An OR is 0 only when both inputs are 0. C must be 0 and NOT (A AND B) must be 0, so A AND B is 1: A = 1 and B = 1.'),
            mcq('dram-refresh', 'Which memory is volatile and must be refreshed many times a second?', ['SRAM', 'DRAM', 'EEPROM', 'PROM'], 1, 'DRAM stores each bit as charge on a capacitor, which leaks and must be refreshed. SRAM uses flip-flops and needs no refresh; EEPROM and PROM are non-volatile.'),
            mcq('printer-buffer', 'Why is a buffer used between a computer and a printer?', ['It permanently stores print jobs after printing', 'It holds data temporarily, so the faster processor can carry on with other work while the slower printer prints', 'It converts digital data to an analogue signal', 'It increases the printer\'s resolution'], 1, 'The processor fills the buffer quickly and returns to other tasks; the printer empties it at its own speed and interrupts when it needs more.'),
        ],
        structured: {
            setup: 'A greenhouse is managed by a computer with a temperature sensor, an electric heater and a motor that opens a window.',
            parts: [
                part('Explain why this is a control system and not only a monitoring system.', 'The computer compares each sensor reading with a stored set value.', 'It acts on the result by switching the heater or moving the window through actuators, and the new readings feed back into the next decision.'),
                part('Explain why an analogue-to-digital converter is needed.', 'The temperature sensor produces a continuously varying analogue signal.', 'The ADC converts it to digital values that the computer can process.'),
                part('Give the output of A XOR B when A = 1 and B = 1, and name the gate whose output is 1 only when both inputs are 0.', '1 XOR 1 = 0.', 'The NOR gate.'),
            ],
        },
    },
    {
        id: 'processor-fundamentals', level: AS,
        title: '4 Processor fundamentals',
        keywords: 'Von Neumann registers PC MAR MDR CIR ACC fetch-execute cycle clock speed cores bus width cache assembly language addressing modes immediate direct indirect indexed bit manipulation masks shifts interrupts',
        intro: 'Trace the fetch–execute cycle and assembly addressing modes, and estimate how hardware affects performance.',
        mcq: [
            mcq('pc-register', 'During the fetch stage, which register holds the address of the next instruction to be fetched?', ['MDR', 'CIR', 'PC', 'ACC'], 2, 'The program counter holds the next address; it is copied to the MAR and then incremented. The CIR holds the instruction now being decoded.'),
            mcq('indirect-load', 'Memory address 50 contains 80 and address 80 contains 15. Which value does LDI 50 (indirect addressing) load into the accumulator?', ['50', '80', '15', '95'], 2, 'Indirect addressing treats the contents of 50 as an address: 80. The value at 80 is 15. LDM #50 would load 50, and LDD 50 would load 80.'),
            mcq('clear-msb', 'Which operation clears bit 7 (the most significant bit) of an 8-bit register and leaves the other bits unchanged?', ['AND 01111111', 'OR 10000000', 'XOR 11111111', 'AND 10000000'], 0, 'ANDing with 0 forces a bit to 0 and ANDing with 1 keeps it. OR 10000000 would set bit 7, and AND 10000000 would clear every other bit.'),
        ],
        structured: {
            setup: 'A program executes 600 million instructions on a 2 GHz single-core processor. Each instruction takes 4 clock cycles on average.',
            parts: [
                part('Calculate the execution time.', 'Total cycles = 600 × 10⁶ × 4 = 2.4 × 10⁹.', 'Time = 2.4 × 10⁹ ÷ (2 × 10⁹ Hz) = 1.2 s.'),
                part('Explain why a dual-core processor may not halve this time.', 'Parts of the program may have to run in sequence, so they cannot be split between cores.', 'The cores share memory and buses, and coordinating them adds overhead.'),
                part('Explain how a larger cache can improve performance.', 'More frequently used instructions and data are kept in fast memory close to the processor.', 'Fewer slower accesses to main memory (RAM) are needed.'),
            ],
        },
    },
    {
        id: 'system-software', level: AS,
        title: '5 System software',
        keywords: 'operating system memory management process management file management utility defragmentation backup virus checker library DLL compiler interpreter assembler IDE debugging breakpoints',
        intro: 'Explain what an operating system manages, compare translators and use IDE features to find errors.',
        mcq: [
            mcq('interpreter-feature', 'Which is a feature of an interpreter but not of a compiler?', ['It produces an executable file that runs without the translator', 'It translates the whole program before any of it runs', 'It stops at the line where an error is found, so the error can be fixed and the run continued', 'The finished program runs faster'], 2, 'An interpreter translates and runs one statement at a time, which makes it useful while developing. A compiler produces a stand-alone executable that runs faster.'),
            mcq('defragmenter', 'Which utility reorganises a hard disk so that the parts of each file are stored in contiguous blocks?', ['Disk formatter', 'Defragmenter', 'Virus checker', 'Backup utility'], 1, 'Defragmentation reduces head movement on a magnetic disk, so files load faster. It is not needed on an SSD.'),
            mcq('ide-debugging', 'Which IDE feature helps find a logic error while the program runs?', ['Context-sensitive prompts', 'Breakpoints with a variable watch window', 'Pretty printing', 'Syntax highlighting'], 1, 'A breakpoint pauses execution so the programmer can inspect variable values, then single-step. The other features help while typing code.'),
        ],
        structured: {
            setup: 'A developer writes a program in a high-level language and sells it to customers.',
            parts: [
                part('Explain two reasons for distributing compiled code rather than source code.', 'Customers can run it without having a compiler or interpreter.', 'The source code is not shared, so it is harder to copy or change.'),
                part('Describe two management tasks of an operating system.', 'Memory management: allocating memory to programs and stopping one program using another\'s memory.', 'Process management: scheduling which process uses the processor and handling interrupts.'),
                part('Explain what a program library is and one benefit of using it.', 'A collection of pre-written, pre-tested routines (for example a DLL) that programs can call.', 'It saves development time and reduces errors because the code has already been tested.'),
            ],
        },
    },
    {
        id: 'security-integrity', level: AS,
        title: '6 Security, privacy and data integrity',
        keywords: 'security privacy integrity malware virus worm spyware phishing pharming firewall encryption authentication validation verification parity checksum check digit double entry',
        intro: 'Separate threats from protections, and validation from verification, and calculate parity and checksums.',
        mcq: [
            mcq('even-parity', 'Using even parity, which parity bit is added to the 7-bit code 1011001?', ['0, because the code already has four 1s', '1, because the code has an odd number of 1s', '1, because the first bit is 1', '0, because the last bit is 1'], 0, '1011001 contains four 1s, which is already even, so the parity bit is 0.'),
            mcq('verification-example', 'Which of these is verification rather than validation?', ['A range check that a mark is between 0 and 100', 'A new password typed twice and the two entries compared', 'A presence check on a surname field', 'A format check on a date'], 1, 'Verification checks that data was copied or entered as intended. Validation checks that data is sensible, but cannot tell whether a sensible value is the correct one.'),
            mcq('firewall-role', 'What does a firewall do?', ['Encrypts data stored on a disk', 'Examines incoming and outgoing traffic and blocks packets that break set rules', 'Removes viruses from infected files', 'Makes backups of data'], 1, 'A firewall filters traffic by rules such as address, port or protocol. It does not remove malware from files.'),
        ],
        structured: {
            setup: 'A block of data is sent with an 8-bit additive checksum. The data bytes are 120, 200 and 75.',
            parts: [
                part('Calculate the checksum as the sum modulo 256.', '120 + 200 + 75 = 395.', '395 − 256 = 139.'),
                part('Explain how the receiver uses the checksum.', 'It recalculates the checksum from the bytes it received.', 'If its value differs from the transmitted checksum, an error is detected and the block is sent again.'),
                part('Explain how a check digit detects an error when a product code is typed in.', 'The check digit is calculated from the other digits using a fixed algorithm and stored as part of the code.', 'On entry it is recalculated; a mismatch shows an error such as a wrong or transposed digit.'),
            ],
        },
    },
    {
        id: 'ethics-ownership', level: AS,
        title: '7 Ethics and ownership',
        keywords: 'ethics professional code of conduct BCS IEEE copyright licence free software open source shareware commercial artificial intelligence impact',
        intro: 'Apply professional codes of conduct, compare software licences and weigh the impact of AI.',
        mcq: [
            mcq('open-source-licence', 'Which statement about open-source software is correct?', ['Its source code is available and may be studied and changed under its licence', 'It must always be free of charge', 'It can never be used by a business', 'It has no copyright'], 0, 'Open-source software is still protected by copyright; its licence grants access to the source and permission to modify it. It may be sold, and businesses use it widely.'),
            mcq('shareware', 'Which describes shareware?', ['Software with no licence at all', 'Software that can be tried free for a limited period or with limited features before paying', 'Software whose source code must be shared', 'Software that is owned jointly by all users'], 1, 'Shareware is commercial software distributed for trial. The source code is not normally provided.'),
            mcq('professional-duty', 'A developer knows a payroll program has a defect but is told to release it to meet a deadline. Which action follows a professional code of conduct?', ['Release it and say nothing', 'Report the defect honestly to the client and their manager, and recommend it is fixed before use', 'Delete the test results', 'Fix it secretly after release without telling anyone'], 1, 'Codes such as the BCS code put the public interest and honesty about a product\'s limitations first.'),
        ],
        structured: {
            setup: 'A school plans to use an AI system that marks students\' essays and suggests grades to teachers.',
            parts: [
                part('Give two benefits of the system.', 'Teachers save marking time, which they can spend on teaching.', 'Students can receive feedback more quickly, and the same criteria are applied to every essay.'),
                part('Give two ethical concerns.', 'The system may be biased or wrong, for example if it was trained on unrepresentative essays.', 'Students\' work is personal data, so its storage and use must be protected and explained.'),
                part('Suggest how the school can reduce these risks.', 'A teacher reviews and can override every suggested grade.', 'The school checks the system\'s accuracy on its own samples and tells students how their data is used.'),
            ],
        },
    },
    {
        id: 'databases', level: AS,
        title: '8 Databases',
        keywords: 'relational database table record field primary key foreign key candidate key referential integrity normalisation 1NF 2NF 3NF entity relationship DBMS data dictionary SQL SELECT WHERE GROUP BY ORDER BY JOIN INSERT UPDATE DELETE DDL DML',
        intro: 'Normalise tables, keep referential integrity and write SQL queries.',
        mcq: [
            mcq('third-normal-form', 'Loan(LoanID, MemberID, MemberName, BookID, DateOut) has primary key LoanID, and MemberName depends on MemberID. Which normal form does the table fail?', ['1NF', '2NF', '3NF', 'It is fully normalised'], 2, 'The key is a single attribute, so there can be no partial dependency and 2NF holds. MemberName depends on the non-key attribute MemberID, a transitive dependency that breaks 3NF.'),
            mcq('group-by', 'Which SQL statement returns the number of members in each town?', ['SELECT Town, COUNT(*) FROM Member GROUP BY Town;', 'SELECT COUNT(Town) FROM Member;', 'SELECT Town, SUM(*) FROM Member GROUP BY Town;', 'SELECT Town FROM Member ORDER BY COUNT(*);'], 0, 'GROUP BY makes one group per town and COUNT(*) counts the rows in each. Without GROUP BY, COUNT returns one total.'),
            mcq('foreign-key', 'What is a foreign key?', ['A key used to encrypt the database', 'An attribute in one table that is the primary key of another table, linking the two', 'Any attribute with unique values', 'A primary key made of more than one attribute'], 1, 'A foreign key creates the relationship. Any unique attribute that could be the key is a candidate key; a key of several attributes is a composite key.'),
        ],
        structured: {
            setup: 'A library database has two tables: Member(MemberID, Name, Town) and Loan(LoanID, MemberID, BookID, DateOut).',
            parts: [
                part('Write an SQL query that lists the names of members who live in Samarkand, in alphabetical order.', 'SELECT Name FROM Member', 'WHERE Town = \'Samarkand\' ORDER BY Name;'),
                part('Write an SQL query that lists the name of each member with every BookID they have borrowed.', 'SELECT Member.Name, Loan.BookID FROM Member INNER JOIN Loan', 'ON Member.MemberID = Loan.MemberID;'),
                part('Explain referential integrity for these tables.', 'Every MemberID in Loan must match an existing MemberID in Member.', 'The DBMS refuses a loan for a member who does not exist, and refuses to delete a member who still has loans (or cascades the deletion).'),
            ],
        },
    },
    {
        id: 'algorithm-design', level: AS,
        title: '9 Algorithm design and problem-solving',
        keywords: 'computational thinking abstraction decomposition pseudocode flowchart structure chart trace table iteration selection logic stepwise refinement',
        intro: 'Trace pseudocode with a trace table, negate conditions and refine an algorithm step by step.',
        mcq: [
            mcq('trace-odd-total', 'What does this pseudocode output?', ['9', '15', '6', '5'], 0, 'Only odd values of Count are added: 1 + 3 + 5 = 9. 15 adds every value from 1 to 5.',
                'Total ← 0\nFOR Count ← 1 TO 5\n    IF Count MOD 2 = 1 THEN\n        Total ← Total + Count\n    ENDIF\nNEXT Count\nOUTPUT Total'),
            mcq('negate-range', 'Which condition is the negation of (Mark >= 40) AND (Mark <= 100)?', ['(Mark < 40) OR (Mark > 100)', '(Mark < 40) AND (Mark > 100)', '(Mark <= 40) OR (Mark >= 100)', '(Mark > 40) AND (Mark < 100)'], 0, 'By De Morgan\'s law, NOT (P AND Q) = NOT P OR NOT Q. NOT (Mark >= 40) is Mark < 40.'),
            mcq('repeat-until', 'What does this pseudocode output?', ['27', '81', '243', '50'], 1, 'X takes the values 3, 9, 27 and 81. The condition is tested after each multiplication; 81 is the first value greater than 50.',
                'X ← 1\nREPEAT\n    X ← X * 3\nUNTIL X > 50\nOUTPUT X'),
        ],
        structured: {
            setup: 'The array Values holds 4, 9, 2, 9, 7, 1 in elements 1 to 6.',
            code: 'Max ← Values[1]\nPosition ← 1\nFOR i ← 2 TO 6\n    IF Values[i] > Max THEN\n        Max ← Values[i]\n        Position ← i\n    ENDIF\nNEXT i\nOUTPUT Max, " at ", Position',
            parts: [
                part('State the output.', 'The output is 9 at 2.', 'Values[4] is also 9, but 9 > 9 is false, so Position stays 2.'),
                part('State how many times the IF condition is true, and when.', 'It is true once, when i = 2 (9 > 4).', 'For i = 3 to 6 the values 2, 9, 7 and 1 are not greater than 9.'),
                part('Change the algorithm so that it reports the last position of the largest value.', 'Change the comparison to Values[i] >= Max.', 'Then Values[4] updates Position, and the output becomes 9 at 4.'),
            ],
        },
    },
    {
        id: 'data-types-structures', level: AS,
        title: '10 Data types and structures',
        keywords: 'data types INTEGER REAL STRING CHAR BOOLEAN DATE record array 1D 2D linear search bubble sort file handling abstract data type ADT stack queue circular queue linked list pointer',
        intro: 'Choose data types, use arrays and records, and trace stacks, queues and linked lists.',
        mcq: [
            mcq('stack-top', 'A stack is empty. PUSH 4, PUSH 7, POP, PUSH 2, PUSH 5 and POP are carried out in that order. Which value is now on top?', ['2', '5', '4', '7'], 0, 'After PUSH 4, PUSH 7 and POP the stack holds 4. PUSH 2 and PUSH 5 give 4, 2, 5, and POP removes 5, leaving 2 on top.'),
            mcq('circular-rear', 'A queue is stored in a circular array with indices 0 to 4. FrontPointer = 3, RearPointer = 4 and the queue holds 2 items. After one item is added, what is RearPointer?', ['5', '0', '1', '3'], 1, 'The rear moves on by one and wraps round: (4 + 1) MOD 5 = 0. Index 5 does not exist.'),
            mcq('phone-number-type', 'Which data type is most suitable for a telephone number such as 0712345678?', ['INTEGER, because it contains only digits', 'STRING, because the leading zero must be kept and no arithmetic is done on it', 'REAL', 'BOOLEAN'], 1, 'An integer would drop the leading zero, and phone numbers can also contain + or spaces.'),
        ],
        structured: {
            setup: 'A linked list is held in arrays Data[1:5] and Next[1:5]. HeadPointer = 2 and FreePointer = 5. A pointer of 0 means null.',
            code: 'Index   Data   Next\n1       "Kim"  4\n2       "Ali"  3\n3       "Bea"  1\n4       "Zed"  0\n5       ""     0',
            parts: [
                part('Write the data items in the order a traversal visits them.', 'Start at HeadPointer 2: Ali, then Next[2] = 3: Bea.', 'Then Kim (index 1) and Zed (index 4); Next[4] = 0 ends the list.'),
                part('Describe how "Dan" is inserted so the list stays in alphabetical order.', 'Store Dan in Data[5] (the free node) and set FreePointer to Next[5], which is 0, so no nodes are free.', 'Set Next[5] to 1 (Kim) and change Next[3] (Bea) to 5.'),
                part('Give one advantage of a linked list over a sorted array.', 'Inserting or deleting an item changes only pointers.', 'Other items do not have to be moved along the array.'),
            ],
        },
    },
    {
        id: 'programming', level: AS,
        title: '11 Programming',
        keywords: 'programming constructs variables constants selection CASE iteration FOR WHILE REPEAT procedures functions parameters BYREF BYVAL string functions MID LENGTH LCASE built-in functions',
        intro: 'Write procedures and functions, pass parameters by value and by reference, and use string functions.',
        mcq: [
            mcq('byref-byval', 'What does this pseudocode output?', ['11 2', '1 2', '11 12', '1 12'], 0, 'A is passed by reference, so the change to A changes X. B is a copy of Y, so Y is unchanged.',
                'PROCEDURE Change(BYREF A : INTEGER, BYVAL B : INTEGER)\n    A ← A + 10\n    B ← B + 10\nENDPROCEDURE\n\nX ← 1\nY ← 2\nCALL Change(X, Y)\nOUTPUT X, " ", Y'),
            mcq('mid-function', 'What does MID("Cambridge", 3, 4) return?', ['"mbri"', '"ambr"', '"brid"', '"mbr"'], 0, 'MID takes 4 characters starting at position 3. Counting from 1: C a m b r i d g e, so positions 3 to 6 are m, b, r, i.'),
            mcq('menu-loop', 'A menu must be shown at least once and repeated until the user chooses Quit. Which construct fits best?', ['A count-controlled FOR loop', 'A pre-condition WHILE loop', 'A post-condition REPEAT … UNTIL loop', 'A single IF statement'], 2, 'REPEAT … UNTIL tests after the body, so the menu always appears once. The number of repeats is not known in advance, so a FOR loop does not fit.'),
        ],
        structured: {
            setup: 'Write a function CountVowels(Word : STRING) RETURNS INTEGER that returns the number of vowels (a, e, i, o, u, in upper or lower case) in Word.',
            parts: [
                part('Write the function header, the counter and the loop that visits each character.', 'FUNCTION CountVowels(Word : STRING) RETURNS INTEGER, with Count ← 0.', 'FOR i ← 1 TO LENGTH(Word) visits every character.'),
                part('Write the statements that test each character.', 'Ch ← LCASE(MID(Word, i, 1)) so upper-case letters are handled.', 'IF Ch = \'a\' OR Ch = \'e\' OR Ch = \'i\' OR Ch = \'o\' OR Ch = \'u\' THEN Count ← Count + 1.'),
                part('Complete the function and give one test with its expected result.', 'RETURN Count after the loop, then ENDFUNCTION.', 'For example, CountVowels("Education") returns 5.'),
            ],
        },
    },
    {
        id: 'software-development', level: AS,
        title: '12 Software development',
        keywords: 'program development life cycle waterfall iterative RAD analysis design coding testing maintenance syntax logic run-time errors test data normal abnormal extreme boundary dry run walkthrough white-box black-box alpha beta acceptance corrective adaptive perfective',
        intro: 'Compare development life cycles, choose test data and name the type of error or maintenance.',
        mcq: [
            mcq('boundary-data', 'A field accepts ages from 12 to 18 inclusive. Which set contains only boundary test data?', ['11, 12, 18, 19', '12, 15, 18', '−5, 50, "abc"', '13, 14, 16, 17'], 0, 'Boundary data tests each limit and the value just outside it: 11 and 19 must be rejected, 12 and 18 accepted. 12 and 18 alone are extreme data; −5, 50 and "abc" are abnormal data.'),
            mcq('adaptive-maintenance', 'Which type of maintenance changes a program because a new law changes how tax is calculated?', ['Corrective', 'Adaptive', 'Perfective', 'Preventive'], 1, 'Adaptive maintenance responds to changes in requirements or environment. Corrective fixes errors, and perfective improves performance or usability.'),
            mcq('logic-error', 'A program runs and outputs 40 for the average of 10, 20 and 30, because it calculates 10 + 20 + 30 / 3. Which type of error is this?', ['Syntax error', 'Logic error', 'Run-time error', 'Linking error'], 1, 'The statement is valid and runs, but division is done before addition, so the result is wrong: a logic error. The fix is (10 + 20 + 30) / 3 = 20.'),
        ],
        structured: {
            setup: 'A team is building an attendance app for a school.',
            parts: [
                part('Describe the waterfall model and give one drawback.', 'Stages such as analysis, design, coding, testing and maintenance are completed in order, each signed off before the next starts.', 'A change in requirements found late is expensive, because earlier stages must be redone.'),
                part('Explain how rapid application development (RAD) differs.', 'Working prototypes are built quickly and shown to users for feedback.', 'Requirements can change during development, with less detailed planning at the start.'),
                part('Distinguish alpha testing from beta testing.', 'Alpha testing is done in-house by the developer\'s testers before release.', 'Beta testing is done by a group of real users in their own environment, who report faults before the full release.'),
            ],
        },
    },
    {
        id: 'further-data-representation', level: AL,
        title: '13 Data representation (A Level)',
        keywords: 'user-defined data types enumerated pointer record set composite file organisation serial sequential random hashing collision linear probing floating point mantissa exponent normalisation precision range rounding errors',
        intro: 'Convert normalised floating-point numbers and use hashing to store and find records.',
        mcq: [
            mcq('float-positive', 'A floating-point number has an 8-bit two\'s complement mantissa and a 4-bit two\'s complement exponent, with the binary point after the first mantissa bit. What is the denary value of mantissa 01010000 and exponent 0011?', ['5', '0.625', '2.5', '10'], 0, 'The mantissa is 0.1010000 = 0.5 + 0.125 = 0.625. The exponent is 3, so the value is 0.625 × 2³ = 5.'),
            mcq('float-negative', 'In the same format, what is the denary value of mantissa 10110000 and exponent 0010?', ['−2.5', '2.75', '−0.625', '−5'], 0, 'The mantissa 1.0110000 is −1 + 0.25 + 0.125 = −0.625. The exponent is 2, so the value is −0.625 × 4 = −2.5.'),
            mcq('why-normalise', 'Why are floating-point numbers stored in normalised form?', ['To give the greatest precision for the number of mantissa bits, with only one representation of each value', 'To increase the range of the exponent', 'To remove all rounding errors', 'So that negative numbers can be stored'], 0, 'A normalised positive mantissa starts 01 and a negative one starts 10, so no mantissa bits are wasted on leading sign copies.'),
        ],
        structured: {
            setup: 'Records are stored in a random file with 11 slots, numbered 0 to 10. The hash function is Key MOD 11. A collision is resolved by trying the next slot. Keys 24, 57, 36 and 10 are inserted in that order into an empty file.',
            parts: [
                part('State the slot used by each key.', '24 goes to slot 2; 57 also hashes to 2, collides and goes to slot 3.', '36 hashes to 3, collides and goes to slot 4; 10 goes to slot 10.'),
                part('Describe how the record with key 36 is found.', 'Calculate 36 MOD 11 = 3 and read slot 3, which holds 57, not 36.', 'Move to the next slot (4) and compare again, stopping when the key or an empty slot is found.'),
                part('Explain why deleting 57 by emptying slot 3 causes a problem, and how to avoid it.', 'A later search for 36 would stop at the empty slot 3 and report it missing.', 'Mark the slot as deleted instead of empty, so searches carry on past it.'),
            ],
        },
    },
    {
        id: 'communication-technologies', level: AL,
        title: '14 Communication and internet technologies',
        keywords: 'protocols TCP/IP stack application transport internet link layers HTTP HTTPS FTP SMTP POP3 IMAP BitTorrent peer packet switching circuit switching router routing table',
        intro: 'Place protocols in the TCP/IP stack and compare circuit and packet switching.',
        mcq: [
            mcq('internet-layer', 'Which TCP/IP layer is responsible for routing packets between networks?', ['Application', 'Transport', 'Internet', 'Link'], 2, 'The internet layer adds IP addresses and routes packets. The transport layer (TCP) splits data into segments and makes delivery reliable.'),
            mcq('imap', 'Which protocol does an email client use to synchronise messages that stay stored on the server?', ['SMTP', 'IMAP', 'FTP', 'HTTP'], 1, 'IMAP keeps messages on the server so every device sees the same mailbox. SMTP sends mail; POP3 usually downloads and removes it.'),
            mcq('circuit-switching', 'Which statement about circuit switching is correct?', ['A dedicated path is set up for the whole communication, so data arrives in order', 'Each packet may take a different route', 'No connection is set up before sending', 'It shares bandwidth most efficiently between bursty users'], 0, 'The path is reserved for the call even when no data flows. Packet switching shares links and routes each packet separately.'),
        ],
        structured: {
            setup: 'A 1500-byte message is sent using packet switching. Each packet carries up to 500 bytes of data and a 40-byte header.',
            parts: [
                part('Calculate the number of packets and the total number of bytes sent.', '1500 ÷ 500 = 3 packets.', '3 × (500 + 40) = 1620 bytes.'),
                part('Explain why the packets may arrive out of order and how the message is rebuilt.', 'Routers send each packet along the best route available at that moment, so packets can take different paths and delays.', 'Each header carries a sequence number; TCP at the receiver puts the packets back in order and asks for any that are missing.'),
                part('State what a router reads in each packet header, and why.', 'The destination IP address.', 'It uses this with its routing table to choose the next hop.'),
            ],
        },
    },
    {
        id: 'further-hardware', level: AL,
        title: '15 Hardware and virtual machines',
        keywords: 'RISC CISC pipelining interrupts parallel processing SISD SIMD MISD MIMD massively parallel virtual machine Boolean algebra De Morgan Karnaugh map half adder full adder flip-flop SR JK',
        intro: 'Simplify Boolean expressions, work out pipeline timing and explain adders and flip-flops.',
        mcq: [
            mcq('boolean-simplify', 'Which expression is equal to A.B + A.B̄ (A AND B, OR A AND NOT B)?', ['A', 'B', 'A + B', '1'], 0, 'Factorise: A.(B + B̄) = A.1 = A.'),
            mcq('pipeline-cycles', 'A 4-stage pipeline with no stalls processes 20 instructions. How many clock cycles are needed?', ['80', '23', '24', '20'], 1, 'The first instruction takes 4 cycles, then one more finishes every cycle: 4 + (20 − 1) = 23. Without pipelining it would take 4 × 20 = 80.'),
            mcq('risc-feature', 'Which is a feature of RISC compared with CISC processors?', ['Many complex instructions, each taking several cycles', 'A small set of simple, fixed-length instructions, most taking one cycle, which suits pipelining', 'Fewer registers and more memory accesses', 'Variable-length instructions with many addressing modes'], 1, 'RISC keeps instructions simple and uniform and relies on many registers; CISC does more work per instruction.'),
        ],
        structured: {
            setup: 'Adders and flip-flops are built from logic gates.',
            parts: [
                part('Give Boolean expressions for the Sum and Carry outputs of a half adder with inputs A and B.', 'Sum = A XOR B, that is A.B̄ + Ā.B.', 'Carry = A.B.'),
                part('Give the outputs of a full adder when A = 1, B = 0 and Carry in = 1.', 'Sum = 1 XOR 0 XOR 1 = 0.', 'Carry out = 1, because two inputs are 1.'),
                part('Explain why flip-flops can be used as memory.', 'A flip-flop has two stable states, so it stores one bit.', 'Its output stays the same until its inputs (and clock, for a JK flip-flop) change it.'),
            ],
        },
    },
    {
        id: 'further-system-software', level: AL,
        title: '16 System software (A Level)',
        keywords: 'operating system scheduling round robin shortest job first FCFS process states paging segmentation virtual memory disk thrashing compiler stages lexical analysis syntax analysis code generation optimisation BNF syntax diagrams reverse Polish notation',
        intro: 'Compare scheduling algorithms, translate virtual addresses and follow the stages of compilation.',
        mcq: [
            mcq('sjf-waiting', 'Jobs A (8 ms), B (3 ms) and C (5 ms) all arrive at time 0. Using shortest job first, what is the average waiting time?', ['3.67 ms', '6.33 ms', '5.33 ms', '8.00 ms'], 0, 'Order B, C, A. Waiting times are 0, 3 and 8 ms, so the average is 11 ÷ 3 = 3.67 ms. First come, first served in the order A, B, C would give (0 + 8 + 11) ÷ 3 = 6.33 ms.'),
            mcq('rpn-evaluate', 'What is the value of the reverse Polish expression 6 2 3 + * 4 −?', ['26', '14', '20', '−26'], 0, 'Push 6, 2 and 3. + gives 5, * gives 6 × 5 = 30, and − with 4 gives 30 − 4 = 26.'),
            mcq('page-offset', 'Pages are 4096 bytes. Which page and offset hold virtual address 9000?', ['Page 2, offset 808', 'Page 2, offset 904', 'Page 3, offset 808', 'Page 1, offset 4904'], 0, '9000 DIV 4096 = 2 and 9000 MOD 4096 = 9000 − 8192 = 808. Pages are numbered from 0.'),
        ],
        structured: {
            setup: 'A compiler translates a program written in a high-level language.',
            parts: [
                part('Describe lexical analysis.', 'White space and comments are removed.', 'The source is split into tokens, and identifiers are added to a symbol table.'),
                part('Describe syntax analysis.', 'Token sequences are checked against the grammar of the language, for example rules written in BNF.', 'Syntax errors are reported, and a parse tree is produced for correct code.'),
                part('Explain the purpose of code optimisation, with one example.', 'It makes the object code run faster or use less memory, without changing what it does.', 'For example, evaluating a constant expression such as 60 * 60 once at compile time, or removing code that can never run.'),
            ],
        },
    },
    {
        id: 'advanced-security', level: AL,
        title: '17 Security (A Level)',
        keywords: 'encryption symmetric asymmetric public key private key digital signature digital certificate certificate authority hashing SSL TLS handshake quantum cryptography',
        intro: 'Choose the right key for confidentiality or authenticity, and explain certificates and TLS.',
        mcq: [
            mcq('confidential-key', 'Ali wants to send Bina a message that only Bina can read. Which key should encrypt it?', ['Bina\'s public key', 'Bina\'s private key', 'Ali\'s private key', 'Ali\'s public key'], 0, 'Anything encrypted with Bina\'s public key can be decrypted only with Bina\'s private key, which only she holds.'),
            mcq('signature-purpose', 'What does a digital signature give the receiver of a message?', ['Confidentiality of the contents', 'Evidence of who sent it and that it has not been changed', 'Faster transmission', 'Compression'], 1, 'A signature is made with the sender\'s private key from a hash of the message. It does not hide the message.'),
            mcq('tls-symmetric', 'Why is symmetric encryption used for most of the data after a TLS handshake?', ['It is much faster for large amounts of data', 'Symmetric keys never have to be exchanged', 'Asymmetric encryption cannot encrypt text', 'Symmetric keys are always longer'], 0, 'Asymmetric encryption is used in the handshake to agree a session key securely; the faster symmetric cipher then protects the data.'),
        ],
        structured: {
            setup: 'A browser connects to a bank\'s website using TLS, and the bank also signs the statements it emails.',
            parts: [
                part('Describe two checks the browser makes on the server\'s digital certificate.', 'It is signed by a trusted certificate authority: the signature verifies with the CA\'s public key.', 'It is within its valid dates, and the domain name in it matches the website.'),
                part('Explain how the bank creates a digital signature for a statement.', 'A hash (digest) of the statement is calculated.', 'The digest is encrypted with the bank\'s private key.'),
                part('Explain how the customer\'s software verifies the signature.', 'It decrypts the signature with the bank\'s public key to recover the digest.', 'It hashes the received statement and compares; a match shows it came from the bank and is unchanged.'),
            ],
        },
    },
    {
        id: 'artificial-intelligence', level: AL,
        title: '18 Artificial intelligence',
        keywords: 'AI graphs Dijkstra A* heuristic machine learning supervised unsupervised reinforcement deep learning artificial neural network back propagation regression',
        intro: 'Find shortest paths with Dijkstra and A*, and compare kinds of machine learning.',
        mcq: [
            mcq('dijkstra-path', 'A graph has edges S–A 4, S–B 1, B–A 2, A–G 5 and B–G 8. What is the length of the shortest path from S to G?', ['8', '9', '6', '13'], 0, 'S–B–A–G = 1 + 2 + 5 = 8. S–A–G and S–B–G both cost 9.'),
            mcq('reinforcement', 'Which kind of machine learning trains a game-playing agent by rewarding it for winning?', ['Supervised', 'Unsupervised', 'Reinforcement', 'A rule-based expert system'], 2, 'Reinforcement learning improves actions through rewards and penalties. Supervised learning needs labelled examples; unsupervised learning finds groups in unlabelled data.'),
            mcq('a-star-cost', 'In A* search, what does f(n) = g(n) + h(n) combine?', ['The cost from the start to n plus the estimated cost from n to the goal', 'The number of nodes visited plus the depth of n', 'The heuristic only', 'The cost to the goal plus the cost of unvisited edges'], 0, 'g is the known path cost and h the heuristic estimate. With h = 0 everywhere, A* behaves like Dijkstra\'s algorithm.'),
        ],
        structured: {
            setup: 'An artificial neural network is trained to recognise handwritten digits.',
            parts: [
                part('Describe the structure of an artificial neural network.', 'An input layer, one or more hidden layers and an output layer of nodes.', 'Connections between nodes carry weights that are adjusted during training.'),
                part('Explain back propagation.', 'The network\'s output is compared with the expected output to find the error.', 'The error is passed backwards and the weights are adjusted to reduce it, repeated over many training examples.'),
                part('Explain what is meant by deep learning.', 'It uses neural networks with many hidden layers.', 'These can learn useful features directly from large amounts of raw data, such as images, without hand-written rules.'),
            ],
        },
    },
    {
        id: 'computational-thinking', level: AL,
        title: '19 Computational thinking and problem-solving',
        keywords: 'binary search insertion sort bubble sort Big O time complexity space complexity recursion base case stack ADT implementation linked list binary tree queue',
        intro: 'Trace searches, sorts and recursion, and compare their time complexity.',
        mcq: [
            mcq('binary-search-steps', 'A binary search looks for 31 in [3, 7, 12, 18, 24, 31, 42] (indices 1 to 7, Mid ← (Low + High) DIV 2). How many items are compared with 31?', ['2', '3', '6', '1'], 0, 'Mid = 4 holds 18, which is less than 31, so Low becomes 5. Mid = (5 + 7) DIV 2 = 6 holds 31: found after 2 comparisons. A linear search would need 6.'),
            mcq('bubble-worst', 'What is the worst-case time complexity of a bubble sort?', ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], 0, 'Reverse-ordered data needs about n passes of up to n − 1 comparisons. With an early-exit flag, sorted data needs only O(n).'),
            mcq('recursion-trace', 'What does F(7) return?', ['16', '28', '15', '12'], 0, 'F(7) = 7 + F(5) = 7 + 5 + F(3) = 7 + 5 + 3 + F(1) = 7 + 5 + 3 + 1 = 16. 28 would add every integer from 1 to 7.',
                'FUNCTION F(N : INTEGER) RETURNS INTEGER\n    IF N <= 1 THEN\n        RETURN 1\n    ELSE\n        RETURN N + F(N - 2)\n    ENDIF\nENDFUNCTION'),
        ],
        structured: {
            setup: 'An insertion sort puts the list [5, 2, 4, 1] into ascending order.',
            parts: [
                part('Show the list after each item is inserted.', 'After inserting 2: [2, 5, 4, 1]. After inserting 4: [2, 4, 5, 1].', 'After inserting 1: [1, 2, 4, 5].'),
                part('State the best-case and worst-case time complexity of insertion sort.', 'Best case, already sorted: O(n), with one comparison per item.', 'Worst case, reverse order: O(n²).'),
                part('State one condition for using a binary search, and its time complexity.', 'The data must already be sorted.', 'O(log n).'),
            ],
        },
    },
    {
        id: 'further-programming', level: AL,
        title: '20 Further programming',
        keywords: 'programming paradigms low-level imperative object-oriented declarative classes objects attributes methods encapsulation inheritance polymorphism overriding containment getters setters constructor file processing random access exception handling TRY EXCEPT',
        intro: 'Use object-oriented features, compare paradigms and handle files and exceptions in pseudocode.',
        mcq: [
            mcq('overriding', 'Ebook is a subclass of Book and provides its own Describe() method in place of the one it inherits. Which feature is this?', ['Polymorphism through method overriding', 'Encapsulation', 'Containment (aggregation)', 'Instantiation'], 0, 'The same method call behaves differently depending on the object\'s class.'),
            mcq('private-attributes', 'Why are a class\'s attributes usually declared PRIVATE?', ['So they can be changed only through the class\'s methods, which can validate the change', 'So that subclasses run faster', 'So that objects use less memory', 'So that the class cannot have a constructor'], 0, 'This is encapsulation: getters and setters control access and keep the object\'s data valid.'),
            mcq('declarative-paradigm', 'Which paradigm describes facts and rules, and lets the system find the answers to queries?', ['Declarative (logic) programming', 'Imperative (procedural) programming', 'Object-oriented programming', 'Low-level programming'], 0, 'In a language such as Prolog the programmer states what is true; the system searches for solutions. Imperative code gives the steps.'),
        ],
        structured: {
            setup: 'Write pseudocode that counts and outputs the number of lines in the text file Scores.txt, and gives a clear message if the file cannot be opened.',
            parts: [
                part('Write the statements that open the file and read every line.', 'OPENFILE "Scores.txt" FOR READ, with Count ← 0.', 'WHILE NOT EOF("Scores.txt"): READFILE "Scores.txt", Line and Count ← Count + 1, then ENDWHILE.'),
                part('Write the statements that finish the task.', 'CLOSEFILE "Scores.txt" after the loop.', 'OUTPUT Count.'),
                part('Explain how exception handling makes the program robust.', 'The file statements are placed in a TRY … EXCEPT … ENDTRY block.', 'If the file is missing, the EXCEPT branch outputs a message instead of the program stopping with an error.'),
            ],
        },
    },
];

export function filterCsTopics(query, topicId) {
    return filterTopics(csTopics, query, topicId);
}

// Page settings for app/mock-exams/TopicalPractice.js.
export const CS_TOPICAL_COURSE = {
    id: 'cs-9618',
    heading: 'Computer Science 9618 topical practice',
    sheetTitle: 'Cambridge AS & A Level Computer Science 9618',
    summary: `9618 · ${csTopics.length} topics, one per syllabus chapter, from information representation to further programming. Check theory answers instantly or write structured answers and mark them against the scheme.`,
    searchPlaceholder: 'e.g. two\'s complement, SQL or recursion',
    papers: { 1: { label: 'Theory check · Multiple choice', sheet: 'theory check' }, 2: { label: 'Structured questions · Papers 1–4 style', sheet: 'structured questions' } },
    courseHref: CS_COURSE,
    courseLabel: 'Cambridge Computer Science 9618 lessons',
    footer: 'Original FocusED questions for every 9618 syllabus chapter, not official Cambridge material. Use Cambridge resources for the syllabus and official papers.',
    syllabus: CS_SYLLABUS,
    syllabusLabel: 'Cambridge 9618 syllabus and specimen papers',
    officialPapers: CS_OFFICIAL_PAPERS,
    answerRows: 4,
    spellCheck: false,
    topics: csTopics,
};
