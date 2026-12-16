// Cambridge 9618 Computer Science A Level chapters 13 to 20: a key-terms lesson per unit.
// Paper 3 asks for definitions and short explanations marked against set phrases, so each lesson
// lists the key terms in mark-scheme wording, the answers that lose marks and one model answer.
const P = 'focused-international-v1-unit-cambridge-9618-information-representation-';
const unit = (slug, ord, name, topic, lesson, questions, cards) => ({ id: P + slug, ord, slug, name, lessonTitle: `Key terms: ${topic}`, lesson, questions, cards });

export const CS_9618_A2_KEY_TERMS_PACK = {
    subjectId: 'focused-international-v1-subject-cambridge-9618-information-representation',
    idPrefix: 'focused-9618a2-terms',
    // Before the exam-practice lesson (20000).
    lessonSortOrder: 10000,
    summary: 'Cambridge 9618 Computer Science A Level chapters 13 to 20: add a key-terms lesson per unit with definitions in mark-scheme wording, answers that lose marks and a model answer, plus questions and flashcards.',
    units: [
        unit('further-data-representation', 15, '13. Further data representation', 'further data representation', `# Key terms: further data representation

## Key terms in mark-scheme wording
- **User-defined data type**: a data type created by the programmer from existing types, for when built-in types are not suitable.
- **Non-composite types**: enumerated (an ordered list of possible values) and pointer (stores the address of a variable of a given type).
- **Composite types**: record, set (an unordered collection of unique values that supports set operations) and class.
- **File organisation**: serial (records stored in the order they were added), sequential (records stored in order of a key field), random (records stored at an address calculated from the key by a hashing algorithm).
- **File access**: sequential access (records read one after another from the start) and direct access (a record is found directly using an index or hashing).
- **Hashing collision**: two keys produce the same address; it is handled by storing the record in the next free location (open addressing) or in an overflow area.
- **Floating-point representation**: a real number stored as a mantissa and an exponent, both in two’s complement.
- **Normalisation (floating point)**: the mantissa starts 01 for a positive number or 10 for a negative number, giving maximum precision for the bits available.

## Answers that lose marks
- "More mantissa bits give a bigger range." More mantissa bits give greater precision; more exponent bits give a greater range.
- "Sequential files are random." Sequential means ordered by a key field; serial means in the order added.
- "A pointer stores a value." It stores a memory address.

## Model answer (3 marks)
Explain the trade-off between the number of bits for the mantissa and the exponent.
- For a fixed total number of bits, increasing the mantissa bits increases the precision of the number [1].
- This leaves fewer exponent bits, which reduces the range of numbers that can be stored [1].
- Increasing the exponent bits increases the range but reduces the precision [1].`, [
            ['Explain why floating-point numbers are normalised.', 'Normalising removes leading redundant bits so the mantissa uses every bit for significant digits, giving the maximum precision; it also gives each number a unique representation.'],
            ['Describe how a record is found in a random-access file.', 'The key field is put through the hashing algorithm to calculate the address; the record at that address is read and its key is checked. If it does not match, the overflow area or following locations are searched.'],
            ['Declare an enumerated type Season in 9618 pseudocode.', 'TYPE Season = (Spring, Summer, Autumn, Winter)'],
            ['State why a rounding error can occur when storing 0.1 in binary floating point.', '0.1 has no exact binary fraction representation; it is a recurring binary fraction, so it must be truncated to fit the mantissa.'],
        ], [
            ['Key term: set data type', 'An unordered collection of unique values that supports set operations.'],
            ['Key term: normalised mantissa', 'Starts 01 for positive and 10 for negative, giving maximum precision.'],
            ['Key term: hashing collision', 'Two keys give the same address; use the next free slot or an overflow area.'],
        ]),
        unit('communication-technologies', 16, '14. Communication and internet technologies', 'communication and internet technologies', `# Key terms: communication and internet technologies

## Key terms in mark-scheme wording
- **Protocol**: a set of rules that govern how data is transmitted between devices.
- **TCP/IP stack**: application, transport, internet and link layers. Each layer provides services to the layer above and uses the services of the layer below.
- **Application protocols**: HTTP (web pages), FTP (file transfer), POP3 and IMAP (receiving email), SMTP (sending email), BitTorrent (peer-to-peer file sharing).
- **Packet switching**: data is split into packets that may take different routes and are reassembled in order at the destination.
- **Circuit switching**: a dedicated path is set up between sender and receiver for the whole communication.
- **Packet header**: contains the source and destination IP addresses, the sequence number and the time-to-live (hop count).
- **Router (in packet switching)**: reads the destination address and forwards each packet towards its destination using a routing table.

## Answers that lose marks
- "TCP sends data." TCP splits data into packets, numbers them and handles acknowledgement and resending; IP addresses and routes them.
- "Packets take the fastest route." Each packet is routed independently by routers based on current conditions.
- "Circuit switching is better." It suits real-time calls but wastes bandwidth when no data is being sent.

## Model answer (3 marks)
Explain two benefits of packet switching over circuit switching.
- No dedicated line is needed, so bandwidth is shared and used efficiently [1].
- If one route fails or is congested, packets can take another route, so transmission is more reliable [1].
- Lost or corrupted packets can be resent individually rather than resending all the data [1].`, [
            ['State the four layers of the TCP/IP protocol stack.', 'Application, transport, internet (network) and link (data link / physical).'],
            ['State three items in the header of a packet.', 'Three of: source IP address, destination IP address, sequence number, packet length, time-to-live (hop count), checksum.'],
            ['Explain the role of a peer-to-peer tracker and seeds in BitTorrent.', 'The tracker keeps a record of which peers hold which pieces of the file. Seeds are peers that hold the complete file and upload pieces to others.'],
            ['State the difference between SMTP and IMAP.', 'SMTP is used to send email from client to server and between servers. IMAP is used to access and manage email stored on the server, keeping it synchronised across devices.'],
        ], [
            ['Key term: protocol', 'A set of rules governing how data is transmitted between devices.'],
            ['Key term: circuit switching', 'A dedicated path is set up for the whole communication.'],
            ['Key term: time-to-live', 'Header field limiting the number of hops before a packet is discarded.'],
        ]),
        unit('further-hardware', 17, '15. Further hardware', 'further hardware', `# Key terms: further hardware

## Key terms in mark-scheme wording
- **RISC**: reduced instruction set computer; a small set of simple instructions of fixed length, each completing in one clock cycle, with many general-purpose registers.
- **CISC**: complex instruction set computer; many complex instructions of variable length that may take several cycles, with more addressing modes.
- **Pipelining**: different stages of several instructions (fetch, decode, execute, memory access, write back) are processed at the same time, one stage per instruction.
- **Interrupt handling with pipelining**: the instructions in the pipeline may be completed or flushed, and the register contents saved, before the interrupt service routine runs.
- **Parallel processing**: SISD, SIMD, MISD, MIMD (Flynn’s classification). **Massively parallel computer**: a very large number of processors working together on one task.
- **Virtual machine**: software that emulates a computer system, so one host can run a guest operating system.
- **Boolean algebra**: De Morgan’s laws: NOT (A AND B) = NOT A OR NOT B; NOT (A OR B) = NOT A AND NOT B.
- **Flip-flop**: a circuit that stores one bit; SR and JK flip-flops. The JK flip-flop avoids the invalid state of SR when both inputs are 1, and toggles instead.
- **Karnaugh map**: a grid used to simplify Boolean expressions by grouping adjacent 1s in powers of two.

## Answers that lose marks
- "RISC is faster." Say each simple instruction executes in one cycle, which makes pipelining easier.
- "Pipelining runs instructions at the same time." Stages of different instructions overlap.
- "A virtual machine is a cloud computer." It is software that emulates a computer system on a host.

## Model answer (3 marks)
Give three benefits and drawbacks of virtual machines.
- Benefit: several operating systems can run on one host, and old software can run on a guest OS [1].
- Benefit: the guest is isolated, so a crash or malware in it does not affect the host [1].
- Drawback: performance is lower than running on real hardware, because the emulation adds overhead [1].`, [
            ['State three differences between RISC and CISC processors.', 'RISC has fewer, simpler instructions; CISC has many complex instructions. RISC instructions are a fixed length and take one cycle; CISC instructions vary in length and may take several cycles. RISC uses more registers and is easier to pipeline; CISC has more addressing modes.'],
            ['Explain how pipelining improves processor performance.', 'While one instruction is executed, the next is decoded and another is fetched, so the stages overlap and more instructions are completed per unit time.'],
            ['Simplify NOT (NOT A AND NOT B) using De Morgan’s laws.', 'NOT (NOT A AND NOT B) = NOT NOT A OR NOT NOT B = A OR B.'],
            ['State the purpose of a JK flip-flop and its advantage over an SR flip-flop.', 'It stores one bit of data. When J = K = 1 it toggles its output instead of entering the invalid state of the SR flip-flop.'],
        ], [
            ['Key term: SIMD', 'Single instruction, multiple data: one instruction is applied to many data items at once.'],
            ['Key term: virtual machine', 'Software that emulates a computer system so a guest OS runs on a host.'],
            ['Key term: Karnaugh map', 'A grid that simplifies Boolean expressions by grouping adjacent 1s.'],
        ]),
        unit('further-system-software', 18, '16. Further system software', 'further system software', `# Key terms: further system software

## Key terms in mark-scheme wording
- **Multi-tasking**: the operating system runs several processes apparently at the same time by switching between them.
- **Process states**: running (using the processor), ready (waiting for processor time), blocked (waiting for an event such as I/O).
- **Scheduling routines**: first come first served, shortest job first, shortest remaining time, round robin (each process gets a fixed time slice).
- **Paging**: memory is divided into fixed-size frames and a process into pages of the same size; a page table maps pages to frames.
- **Segmentation**: memory is divided into variable-size segments that match logical parts of a program.
- **Virtual memory**: secondary storage used as an extension of RAM; pages not in use are moved to disk.
- **Disk thrashing**: so much time is spent swapping pages between RAM and disk that useful processing almost stops.
- **Stages of compilation**: lexical analysis (removes whitespace and comments, creates tokens and the symbol table), syntax analysis (checks grammar, builds a parse tree), code generation (produces object code), optimisation (makes the code faster or smaller).
- **Backus–Naur form (BNF)** and syntax diagrams define the grammar of a language. **Reverse Polish notation (RPN)**: operators follow their operands, evaluated with a stack and no brackets.

## Answers that lose marks
- "Virtual memory is extra RAM." It is part of secondary storage used as if it were memory.
- "Lexical analysis checks the syntax." It produces tokens; syntax analysis checks the grammar.
- "Round robin runs the shortest job first." It gives each process an equal time slice in turn.

## Model answer (3 marks)
Explain the causes and effect of disk thrashing.
- Virtual memory is in heavy use because the processes need more memory than the RAM available [1].
- Pages are constantly swapped between RAM and disk, often just before they are needed again [1].
- The processor spends most of its time waiting for page transfers, so performance falls sharply [1].`, [
            ['Describe the three process states and one transition between them.', 'Running: the process is using the processor. Ready: it is waiting for processor time. Blocked: it is waiting for an event such as I/O. For example, a running process that requests I/O moves to blocked.'],
            ['Explain the difference between paging and segmentation.', 'Paging divides memory into fixed-size pages and frames that ignore program structure. Segmentation divides memory into variable-size segments matching logical parts of the program.'],
            ['Convert the infix expression (A + B) * C into reverse Polish notation.', 'A B + C *'],
            ['State what happens during lexical analysis.', 'Whitespace and comments are removed, the source code is split into tokens, and identifiers are entered into the symbol table.'],
        ], [
            ['Key term: round robin', 'Each process receives a fixed time slice in turn.'],
            ['Key term: disk thrashing', 'Excessive page swapping between RAM and disk, so useful processing almost stops.'],
            ['Key term: code optimisation', 'Rewrites object code so it runs faster or uses less memory.'],
        ]),
        unit('advanced-security', 19, '17. Security', 'security', `# Key terms: security

## Key terms in mark-scheme wording
- **Plain text**: the original data. **Cipher text**: the encrypted data.
- **Symmetric encryption**: the same secret key is used to encrypt and decrypt; the key must be shared securely.
- **Asymmetric encryption**: a public key encrypts and the matching private key decrypts; the private key is never shared.
- **Digital signature**: a digest (hash) of the message is encrypted with the sender’s private key; the receiver decrypts it with the sender’s public key and compares it with their own digest to confirm the sender and that the message has not changed.
- **Digital certificate**: an electronic document issued by a certificate authority that links a public key to its owner.
- **SSL/TLS**: protocols that encrypt data between client and server; the handshake uses asymmetric encryption to exchange a symmetric session key.
- **Quantum cryptography**: uses the properties of photons to share a key; any eavesdropping changes the photons and is detected.

## Answers that lose marks
- "A digital signature encrypts the message." It encrypts a digest of the message with the private key; it proves origin and integrity, not confidentiality.
- "The public key decrypts the message." For confidentiality, the receiver’s private key decrypts.
- "A certificate is a password." It binds a public key to an identity, signed by a certificate authority.

## Model answer (4 marks)
Describe how a digital signature is produced and checked.
- The sender creates a digest of the message using a hashing algorithm [1].
- The digest is encrypted with the sender’s private key to form the signature and sent with the message [1].
- The receiver decrypts the signature with the sender’s public key to recover the digest [1].
- The receiver hashes the message; if the two digests match, the message is authentic and unchanged [1].`, [
            ['Explain the difference between symmetric and asymmetric encryption.', 'Symmetric encryption uses the same secret key to encrypt and decrypt. Asymmetric encryption uses a pair of keys: data encrypted with a public key can only be decrypted with the matching private key.'],
            ['State the purpose of a digital certificate.', 'To confirm that a public key belongs to a particular person or organisation; it is issued and signed by a trusted certificate authority.'],
            ['Explain why TLS uses both asymmetric and symmetric encryption.', 'Asymmetric encryption is used in the handshake to share a session key securely; symmetric encryption is then used for the data because it is much faster.'],
            ['State one benefit and one drawback of quantum cryptography.', 'Benefit: any eavesdropping changes the photons and is detected, so key exchange is very secure. Drawback: it needs expensive specialist equipment and has a limited range.'],
        ], [
            ['Key term: cipher text', 'The encrypted form of the data.'],
            ['Key term: private key', 'The key kept secret by its owner, used to decrypt or sign.'],
            ['Key term: certificate authority', 'A trusted body that issues and signs digital certificates.'],
        ]),
        unit('artificial-intelligence', 20, '18. Artificial intelligence', 'artificial intelligence', `# Key terms: artificial intelligence

## Key terms in mark-scheme wording
- **Artificial intelligence**: a computer system that can perform tasks normally needing human intelligence, such as learning, reasoning and problem-solving.
- **Graph**: nodes (vertices) joined by edges, which may have weights. Used by AI to represent problems such as routes.
- **Dijkstra’s algorithm**: finds the shortest path from a start node to every other node by repeatedly visiting the unvisited node with the smallest known distance and updating its neighbours.
- **A-star search** (A*): finds the shortest path using f = g + h, where g is the cost from the start and h is a heuristic estimate of the cost to the goal.
- **Machine learning**: the system improves its performance on a task from data, without being explicitly programmed for every case.
- **Supervised learning**: trained with labelled data. **Unsupervised learning**: finds patterns in unlabelled data. **Reinforcement learning**: an agent learns by trial and error from rewards and penalties.
- **Deep learning**: uses artificial neural networks with many hidden layers.
- **Back propagation**: the error at the output is passed backwards through the network to adjust the weights.
- **Regression**: predicting a continuous value from data.

## Answers that lose marks
- "A* is faster because it is newer." It uses a heuristic to guide the search towards the goal, so fewer nodes are explored.
- "Machine learning is programmed with rules." It learns patterns from data.
- "Back propagation runs the network backwards." It propagates the error backwards to update the weights.

## Model answer (3 marks)
Explain how A* differs from Dijkstra’s algorithm.
- Dijkstra chooses the next node using only the cost from the start, g [1].
- A* adds a heuristic h, an estimate of the remaining cost to the goal, and chooses the node with the smallest f = g + h [1].
- So A* explores fewer nodes and usually finds the shortest path to one goal faster [1].`, [
            ['Distinguish between supervised and unsupervised learning.', 'Supervised learning uses labelled training data, so the correct outputs are known. Unsupervised learning uses unlabelled data and finds patterns or groups by itself.'],
            ['Explain what reinforcement learning is.', 'An agent takes actions in an environment and receives rewards or penalties; it learns by trial and error to choose actions that maximise its total reward.'],
            ['State the purpose of the heuristic in the A* algorithm.', 'It estimates the cost from a node to the goal, guiding the search towards the goal so that fewer nodes are explored.'],
            ['Describe the structure of an artificial neural network.', 'Layers of nodes: an input layer, one or more hidden layers and an output layer. Nodes in adjacent layers are connected by weighted links, and each node applies an activation function.'],
        ], [
            ['Key term: deep learning', 'Machine learning with neural networks that have many hidden layers.'],
            ['Key term: back propagation', 'Passes the output error backwards to adjust the weights.'],
            ['Key term: Dijkstra’s algorithm', 'Finds shortest paths by visiting the unvisited node with the smallest known distance.'],
        ]),
        unit('advanced-algorithms', 21, '19. Computational thinking and problem-solving', 'computational thinking and problem-solving', `# Key terms: computational thinking and problem-solving

## Key terms in mark-scheme wording
- **Binary search**: repeatedly compares the middle item of a sorted list with the target and discards the half that cannot contain it.
- **Insertion sort**: takes each item in turn and inserts it into its correct place in the sorted part of the list.
- **Big O notation**: describes how the time or space an algorithm needs grows with the size of the input in the worst case. Linear search O(n), binary search O(log n), bubble and insertion sort O(n²).
- **ADTs**: stack, queue, linked list, binary tree, graph, dictionary. Implemented using arrays and pointers.
- **Binary tree**: each node has at most two children; in a binary search tree, left subtree values are smaller and right subtree values larger.
- **Recursion**: a subroutine that calls itself, with a base case that stops the recursion and a general case that moves towards it.
- **Stack frame**: each recursive call pushes its return address, parameters and local variables onto the call stack; these are popped when the call returns.

## Answers that lose marks
- "Binary search works on any list." The list must be sorted.
- "Recursion is a loop." It is a subroutine calling itself; without a base case it causes stack overflow.
- "O(log n) means it is slow." It grows very slowly as n increases, so it scales well.

## Model answer (3 marks)
Explain why a recursive algorithm can be less efficient than an iterative one.
- Each recursive call pushes a stack frame with the return address, parameters and local variables [1].
- This uses extra memory, and very deep recursion can cause a stack overflow [1].
- Pushing and popping stack frames takes time, so it can run more slowly than a loop [1].`, [
            ['State the condition needed for a binary search and its worst-case time complexity.', 'The data must be sorted. The worst-case time complexity is O(log n).'],
            ['Write a recursive pseudocode function Factorial(N).', 'FUNCTION Factorial(N : INTEGER) RETURNS INTEGER\n    IF N <= 1 THEN\n        RETURN 1\n    ELSE\n        RETURN N * Factorial(N - 1)\n    ENDIF\nENDFUNCTION'],
            ['State the three features of a recursive subroutine.', 'It calls itself; it has a base case that stops the recursion; each general case moves closer to the base case.'],
            ['Explain why insertion sort performs well on data that is nearly sorted.', 'Each item needs to move only a few places, so very few comparisons and shifts are needed; the best case is O(n).'],
        ], [
            ['Key term: Big O notation', 'How time or space grows with input size in the worst case.'],
            ['Key term: base case', 'The condition that stops a recursive subroutine calling itself.'],
            ['Key term: binary search tree', 'Left subtree values are smaller, right subtree values larger than the node.'],
        ]),
        unit('further-programming', 22, '20. Further programming', 'further programming', `# Key terms: further programming

## Key terms in mark-scheme wording
- **Programming paradigm**: a style of programming. Low-level, imperative (procedural), object-oriented and declarative.
- **Declarative programming**: the programmer states facts and rules, and the system finds solutions to goals (queries), for example Prolog.
- **Object-oriented terms**: class (a blueprint defining attributes and methods), object (an instance of a class), attribute (data in an object), method (a procedure or function in a class).
- **Encapsulation**: data and the methods that act on it are combined in an object, and attributes are private so they can only be accessed through methods.
- **Inheritance**: a subclass takes on the attributes and methods of its parent class and can add its own.
- **Polymorphism**: a method inherited from a parent class is redefined in a subclass so the same method name behaves differently. **Overloading**: several methods with the same name but different parameters.
- **Constructor**: the method that creates and initialises a new object. **Getter / setter**: methods that return or change a private attribute.
- **Exception handling**: dealing with a run-time error so the program does not crash, for example with TRY … EXCEPT … ENDTRY.
- **File handling**: random files with SEEK, GETRECORD and PUTRECORD.

## Answers that lose marks
- "Encapsulation means hiding data." Say combining data and methods in a class, with private attributes accessed through methods.
- "Polymorphism is many classes." It is a method being redefined so it behaves differently in a subclass.
- "An object is a class." An object is an instance of a class.

## Model answer (3 marks)
Explain two benefits of inheritance.
- Code from the parent class is reused, so attributes and methods do not need to be written again [1].
- Changes to the parent class are passed to all subclasses, which makes maintenance easier [1].
- Subclasses can add or redefine methods, so related classes share a common structure [1].`, [
            ['Define encapsulation.', 'Combining data and the methods that operate on it in a single object, with the attributes kept private so they can only be accessed through the object’s methods.'],
            ['Distinguish between polymorphism and overloading.', 'Polymorphism: a subclass redefines an inherited method so it behaves differently. Overloading: a class has several methods with the same name but different parameter lists.'],
            ['In Prolog, given parent(ali, sara). and parent(sara, tim)., write a rule for grandparent.', 'grandparent(X, Z) :- parent(X, Y), parent(Y, Z).'],
            ['Explain why exception handling is used.', 'It lets the program detect a run-time error, such as a missing file or invalid input, and deal with it in a controlled way instead of crashing.'],
        ], [
            ['Key term: class', 'A blueprint that defines the attributes and methods of objects.'],
            ['Key term: inheritance', 'A subclass takes the attributes and methods of its parent class.'],
            ['Key term: constructor', 'The method that creates and initialises a new object.'],
        ]),
    ],
};
