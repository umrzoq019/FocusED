// Cambridge 9618 chapters 10 to 18 had 22 practice questions per unit. Add six exam-style questions to
// each on points the existing questions did not test. Calculations were recomputed and pseudocode
// follows the Cambridge pseudocode guide.
const base = 'focused-international-v1-unit-cambridge-9618-information-representation-';
const unit = (key, ord, name, questions) => ({ id: base + key, ord, slug: key, name, questions, cards: [] });

export const CS_9618_QUESTION_BANK_5_PACK = {
    subjectId: 'focused-international-v1-subject-cambridge-9618-information-representation',
    idPrefix: 'focused-9618-bank5',
    questionsOnly: true,
    summary: 'Cambridge 9618 chapters 10 to 18 had 22 practice questions per unit. Add six exam-style questions to each unit.',
    units: [
        unit('data-types-structures', 12, '10. Data types and structures', [
            ['Write pseudocode to pop an item from a stack held in Stack[1:20] with TopPointer (0 when empty).', "IF TopPointer = 0 THEN\n    OUTPUT \"Stack is empty\"\nELSE\n    Item ← Stack[TopPointer]\n    TopPointer ← TopPointer - 1\nENDIF"],
            ['Write pseudocode to add Item to a circular queue Queue[1:10] using RearPointer and NumberInQueue.', "IF NumberInQueue = 10 THEN\n    OUTPUT \"Queue is full\"\nELSE\n    RearPointer ← RearPointer + 1\n    IF RearPointer > 10 THEN\n        RearPointer ← 1\n    ENDIF\n    Queue[RearPointer] ← Item\n    NumberInQueue ← NumberInQueue + 1\nENDIF"],
            ['Choose a data type for each: phone number, price, quantity in stock, whether an item is on sale, date of purchase.', 'Phone number: STRING (it may start with 0 and is never used in arithmetic). Price: REAL. Quantity: INTEGER. On sale: BOOLEAN. Date of purchase: DATE.'],
            ['In a linked list held in an array, what is the free list for?', 'It links together the unused nodes. A new item takes the first node from the free list, and a deleted node is returned to it, so space can be reused without moving other items.'],
            ['Write pseudocode to search a linked list for Target, where Head is the start pointer, −1 marks the end, and each node has Data and Pointer fields.', "Current ← Head\nWHILE Current <> -1 AND List[Current].Data <> Target\n    Current ← List[Current].Pointer\nENDWHILE\nIF Current = -1 THEN\n    OUTPUT \"Not found\"\nELSE\n    OUTPUT \"Found at node \", Current\nENDIF"],
            ['Write pseudocode to add the line "Backup done" to the end of an existing text file Log.txt.', "OPENFILE \"Log.txt\" FOR APPEND\nWRITEFILE \"Log.txt\", \"Backup done\"\nCLOSEFILE \"Log.txt\""],
        ]),
        unit('programming', 13, '11. Programming', [
            ['Write a function CountVowels that returns the number of vowels in a string.', "FUNCTION CountVowels(S : STRING) RETURNS INTEGER\n    DECLARE Count, Index : INTEGER\n    DECLARE Ch : CHAR\n    Count ← 0\n    FOR Index ← 1 TO LENGTH(S)\n        Ch ← UCASE(MID(S, Index, 1))\n        IF Ch = 'A' OR Ch = 'E' OR Ch = 'I' OR Ch = 'O' OR Ch = 'U' THEN\n            Count ← Count + 1\n        ENDIF\n    NEXT Index\n    RETURN Count\nENDFUNCTION"],
            ['Write a procedure Stars that outputs a row of N asterisks on one line.', "PROCEDURE Stars(N : INTEGER)\n    DECLARE Row : STRING\n    DECLARE Index : INTEGER\n    Row ← \"\"\n    FOR Index ← 1 TO N\n        Row ← Row & \"*\"\n    NEXT Index\n    OUTPUT Row\nENDPROCEDURE"],
            ['What are INT(7.8), MOD(17, 5) and DIV(17, 5)?', 'INT(7.8) = 7 (the whole-number part), MOD(17, 5) = 2 (the remainder) and DIV(17, 5) = 3 (integer division).'],
            ['What is the value of STR_TO_NUM("42") + 1, and why is the conversion needed?', '43. "42" is a string, so it must be converted to a number before arithmetic; adding without conversion would be a type error.'],
            ['Write a statement that simulates rolling a six-sided dice.', "Dice ← INT(RAND(6)) + 1. RAND(6) gives a real number from 0 up to (not including) 6, so the result is an integer from 1 to 6."],
            ['Give two benefits of breaking a program into subroutines.', 'Each subroutine can be written and tested separately, making errors easier to find. Subroutines can be reused in several places or programs, and the main program is shorter and easier to read and maintain.'],
        ]),
        unit('software-development', 14, '12. Software development', [
            ['Give an example of a logic error in a loop and how it would show up.', 'Using FOR Index ← 1 TO 9 instead of 1 TO 10 to total ten values. The program runs without crashing but the total is wrong because the last value is missed.'],
            ['What is a run-time error? Give two examples.', 'An error that happens while the program is running, often causing it to crash: dividing by zero, or using an array index outside the declared bounds.'],
            ['A password must be 8 to 20 characters long. Give boundary test data and the expected results.', '7 characters: rejected. 8 characters: accepted. 20 characters: accepted. 21 characters: rejected.'],
            ['Describe the analysis stage of the program development life cycle.', 'The problem and current system are investigated, for example by interviewing users, observing and reading documents. The outcome is a requirements specification stating what the new system must do.'],
            ['Give four features that make a program easier to maintain.', 'Meaningful identifiers, comments explaining the code, consistent indentation, and named constants instead of literal values. Modular design with subroutines also helps.'],
            ['Why should test data be planned before testing starts?', 'A test plan makes sure every path and every normal, boundary and erroneous case is covered. Expected results are written in advance, so actual results can be checked objectively.'],
        ]),
        unit('further-data-representation', 15, '13. Further data representation', [
            ['Represent 0.375 using a normalised 8-bit two\'s complement mantissa and a 4-bit two\'s complement exponent.', '0.375 = 0.011₂ = 0.11₂ × 2⁻¹. Mantissa 0.1100000 (01100000), exponent −1 (1111).'],
            ['Find the denary value of mantissa 0.1010000 with exponent 0011.', 'Mantissa 0.101₂ = 0.625 and exponent 3, so 0.625 × 2³ = 5.'],
            ['Describe two ways of handling collisions in a hash table.', 'Open addressing (linear probing): store the record in the next free slot after its home address. Chaining: each slot holds a pointer to a linked list (overflow area) of all records that hash to it.'],
            ['How is hashing used to give direct access to records in a random-access file?', 'A hashing algorithm applied to the record key, such as Key MOD 1000, calculates the record\'s address. The record is stored there and found again by repeating the calculation, with no search.'],
            ['What is a user-defined pointer type? Give a declaration.', "A type whose values are memory addresses of data of a given type. For example: TYPE TIntPointer = ^INTEGER. A variable of this type stores the address of an integer, which can be accessed with the ^ operator."],
            ['What is a set data type? Give an example.', "An unordered collection of distinct values of one type that supports operations such as membership testing, union and intersection. For example: TYPE LetterSet = SET OF CHAR, with DEFINE Vowels ('A', 'E', 'I', 'O', 'U') : LetterSet."],
        ]),
        unit('communication-technologies', 16, '14. Communication and internet technologies', [
            ['What does the transport layer add when it sends data?', 'It splits the data into segments and adds a header with source and destination port numbers and sequence numbers, so the receiving host can pass data to the right application and reassemble it in order.'],
            ['Describe the role of the internet layer in TCP/IP.', 'It adds source and destination IP addresses to form packets and routes each packet from network to network towards its destination.'],
            ['What is a port number? Give two examples.', 'A number that identifies which application or service on a host the data is for. For example, port 80 for HTTP and port 443 for HTTPS.'],
            ['Explain how a router uses a routing table.', 'For each packet it reads the destination IP address and looks it up in its routing table to find the best next hop (the interface or router to forward it to).'],
            ['Describe the steps when a browser requests a web page by name.', 'DNS resolves the domain name to an IP address. A TCP connection is set up with the server. The browser sends an HTTP GET request, and the server replies with the HTML, which the browser renders, requesting any other resources it needs.'],
            ['Compare TCP and UDP.', 'TCP sets up a connection and makes delivery reliable with acknowledgements, retransmission and ordering. UDP sends datagrams with no connection or acknowledgement, so it is faster but unreliable; it suits live streaming and games.'],
        ]),
        unit('further-hardware', 17, '15. Further hardware', [
            ['Simplify (A + B).(A + NOT B).', 'Expand: A + A.NOT B + A.B + B.NOT B = A(1 + NOT B + B) + 0 = A.'],
            ['State the rules for grouping 1s in a Karnaugh map.', 'Groups must be rectangular and contain 1, 2, 4 or 8 cells (powers of 2). Groups should be as large as possible and may overlap and wrap around the edges. Every 1 must be in at least one group.'],
            ['Why are flip-flops used to build registers?', 'Each flip-flop stores one bit and keeps it until changed. A row of clocked flip-flops stores a whole word and updates all bits together on the clock pulse.'],
            ['An ideal five-stage pipeline runs 10 instructions with no stalls. How many clock cycles are needed?', 'The first instruction takes 5 cycles, and each of the other 9 finishes one cycle later: 5 + 9 = 14 cycles (compared with 50 without pipelining).'],
            ['X = 1 only for inputs ABC = 011 and 111. Write X as a sum of products and simplify it.', 'X = NOT A.B.C + A.B.C = B.C(NOT A + A) = B.C.'],
            ['Distinguish between combinational and sequential logic circuits.', 'In a combinational circuit, such as an adder, the output depends only on the current inputs. In a sequential circuit, such as a flip-flop, the output depends on the inputs and the stored previous state.'],
        ]),
        unit('further-system-software', 18, '16. Further system software', [
            ['What is a syntax diagram?', 'A graphical way of showing the grammar rules of a language. Paths through the diagram show the valid sequences of symbols; it is equivalent to BNF.'],
            ['Explain how the operating system switches from one process to another.', 'An interrupt (such as a timer at the end of a time slice) passes control to the OS. It saves the current process\'s registers and program counter in its process control block, then loads the saved state of the next process and resumes it.'],
            ['What is stored in a process control block?', 'Process ID, process state, program counter, register contents, priority, and memory and file information.'],
            ['Explain how priority scheduling can cause starvation, and how ageing prevents it.', 'Low-priority processes may never run if higher-priority ones keep arriving. Ageing gradually raises the priority of processes that have waited a long time, so they eventually run.'],
            ['Evaluate the reverse Polish expression 4 2 3 * + 5 −.', 'Push 4, 2, 3. * gives 6, + gives 10, then push 5 and − gives 10 − 5 = 5.'],
            ['Describe syntax analysis in compilation.', 'The tokens from lexical analysis are checked against the grammar rules of the language, usually building a parse tree. Any syntax errors are reported.'],
        ]),
        unit('advanced-security', 19, '17. Security', [
            ['Why are passwords stored as salted hashes rather than in plain text?', 'If the database is stolen, the attacker sees only hashes, which cannot be reversed. A random salt added to each password means identical passwords give different hashes and precomputed tables cannot be used.'],
            ['What does a certificate authority do?', 'It checks the identity of an organisation, then issues a digital certificate containing the organisation\'s public key, signed with the CA\'s private key so browsers can verify it.'],
            ['How many possible keys does a 128-bit key have, and why does this matter?', '2¹²⁸ (about 3.4 × 10³⁸). Trying every key (a brute-force attack) would take far too long with current computers.'],
            ['What does a padlock symbol in a browser\'s address bar show?', 'The connection uses TLS (HTTPS): the server\'s certificate has been verified, and data between the browser and server is encrypted.'],
            ['How can a recipient tell that a signed message was changed in transit?', 'They decrypt the signature with the sender\'s public key to get the original hash, then hash the received message themselves. If the two hashes differ, the message was changed.'],
            ['Explain the key distribution problem in symmetric encryption and how it is solved.', 'Both parties need the same secret key, but sending it over the network risks interception. Asymmetric encryption (as in the TLS handshake) is used to exchange a symmetric session key securely.'],
        ]),
        unit('artificial-intelligence', 20, '18. Artificial intelligence', [
            ['In A*, open nodes are P (g = 5, h = 4) and Q (g = 6, h = 2). Which is expanded next?', 'f = g + h: P has 9 and Q has 8. Q has the lower f, so it is expanded next.'],
            ['Edges: S–A 3, S–B 6, A–B 2, A–C 7, B–C 1. Find the shortest path from S to C.', 'S→A→B→C = 3 + 2 + 1 = 6, shorter than S→B→C = 7 and S→A→C = 10.'],
            ['Give an example of unsupervised learning.', 'Clustering customers into groups by buying habits when no labels are given; the algorithm finds the groups itself.'],
            ['How are the weights in a neural network adjusted during training?', 'The output is compared with the expected output to find the error. Back propagation works out how much each weight contributed, and the weights are adjusted (for example by gradient descent) to reduce the error.'],
            ['What is the role of an activation function in a neural network?', 'It decides each neuron\'s output from its weighted input. Being non-linear, it lets the network learn complex, non-linear patterns.'],
            ['Why must a reinforcement learning agent balance exploration and exploitation?', 'Exploiting known good actions gains reward now; exploring untried actions may find better ones. Only exploiting can leave the agent stuck with a poor strategy.'],
        ]),
    ],
};
