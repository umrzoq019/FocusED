// Cambridge 9618 Computer Science AS chapters 1 to 12: a key-terms lesson per unit.
// Paper 1 asks for definitions and short explanations marked against set phrases, so each lesson
// lists the key terms in mark-scheme wording, the answers that lose marks and one model answer.
const P = 'focused-international-v1-unit-cambridge-9618-information-representation-';
const unit = (slug, ord, name, topic, lesson, questions, cards) => ({ id: P + slug, ord, slug, name, lessonTitle: `Key terms: ${topic}`, lesson, questions, cards });

export const CS_9618_AS_KEY_TERMS_PACK = {
    subjectId: 'focused-international-v1-subject-cambridge-9618-information-representation',
    idPrefix: 'focused-9618-terms',
    // Before the exam-practice lesson (20000).
    lessonSortOrder: 10000,
    summary: 'Cambridge 9618 Computer Science AS chapters 1 to 12: add a key-terms lesson per unit with definitions in mark-scheme wording, answers that lose marks and a model answer, plus questions and flashcards.',
    units: [
        unit('data-representation', 1, '1.1 Data representation', 'data representation', `# Key terms: data representation

## Key terms in mark-scheme wording
- **Bit**: a single binary digit, 0 or 1. **Byte**: a group of 8 bits.
- **Binary prefixes**: kibi (Ki) = 2¹⁰ = 1024, mebi (Mi) = 2²⁰, gibi (Gi) = 2³⁰. **Denary prefixes**: kilo = 10³, mega = 10⁶, giga = 10⁹.
- **Two’s complement**: a signed binary representation in which the most significant bit has a negative place value. In 8 bits the range is −128 to +127.
- **Binary-coded decimal (BCD)**: each denary digit is stored separately as a 4-bit binary code, for example 59 is 0101 1001.
- **Hexadecimal**: base 16, digits 0–9 and A–F; one hex digit represents 4 bits, so it is a compact, less error-prone way to write binary.
- **Overflow**: the result of a calculation is too large to be stored in the number of bits available.
- **Character set**: the list of characters a computer recognises, each with a unique binary code.
- **ASCII**: 7-bit code (128 characters), extended ASCII uses 8 bits. **Unicode**: uses up to 32 bits per character, so it can represent characters from all the world’s writing systems.

## Answers that lose marks
- "Hexadecimal uses less memory." It does not; the computer still stores binary. It is easier for people to read and write.
- "A kilobyte is 1024 bytes." In 9618, kilobyte = 1000 bytes and kibibyte = 1024 bytes.
- "Unicode is better because it is bigger." Say it can represent many more characters, including other languages and symbols.

## Model answer (2 marks)
Give two reasons why hexadecimal is used to represent binary values.
- It is shorter: one hex digit replaces four bits, so values are quicker to read and write [1].
- It is easier for humans to spot errors than in long binary strings, for example in MAC addresses or colour codes [1].`, [
            ['Convert −45 into an 8-bit two’s complement binary integer.', '+45 is 0010 1101. Invert the bits: 1101 0010. Add 1: 1101 0011.'],
            ['State the denary value of the BCD pattern 0111 0010 0101.', 'Each nibble is one digit: 0111 = 7, 0010 = 2, 0101 = 5, so 725.'],
            ['Explain what is meant by overflow when adding two 8-bit unsigned integers.', 'The result is greater than 255, so it needs a ninth bit; the result cannot be stored in 8 bits and the stored value is wrong.'],
            ['State one advantage and one disadvantage of Unicode compared with ASCII.', 'Advantage: it can represent far more characters, including other alphabets and symbols. Disadvantage: each character can take more bits, so text files are larger.'],
        ], [
            ['Key term: two’s complement', 'Signed binary where the most significant bit has a negative place value; 8 bits give −128 to +127.'],
            ['Key term: kibibyte', '2¹⁰ = 1024 bytes (a kilobyte is 1000 bytes).'],
            ['Key term: overflow', 'A result too large to be stored in the bits available.'],
        ]),
        unit('multimedia', 2, '1.2 Multimedia: graphics and sound', 'graphics and sound', `# Key terms: graphics and sound

## Key terms in mark-scheme wording
- **Pixel**: the smallest addressable element of a bitmap image.
- **Image resolution**: the number of pixels in the image, given as width × height.
- **Screen resolution**: the number of pixels a screen can display, width × height.
- **Colour depth (bit depth)**: the number of bits used to represent the colour of each pixel.
- **File header**: data stored at the start of a bitmap file, such as the file type, image width, height and colour depth.
- **Vector graphic**: an image stored as a drawing list of objects, each defined by its properties (for example coordinates, line colour, fill colour).
- **Drawing list**: the set of commands that defines the objects in a vector graphic.
- **Sampling rate**: the number of samples of the sound amplitude taken per second (Hz).
- **Sampling resolution**: the number of bits used to store each sample.
- File size of a bitmap = width × height × colour depth (bits). File size of sound = sampling rate × sampling resolution × length in seconds (× channels).

## Answers that lose marks
- "Vector graphics are made of shapes." Name the drawing list and the properties of each object.
- "Higher sampling rate gives better quality." Explain why: it captures the analogue wave more accurately, so the recording is closer to the original.
- "Bitmaps cannot be resized." They can, but they pixelate when enlarged.

## Model answer (2 marks)
Explain why a logo is often stored as a vector graphic rather than a bitmap.
- A vector graphic can be scaled to any size without losing quality or pixelating, because objects are redrawn from their properties [1].
- The file is usually smaller, because it stores the drawing list rather than the colour of every pixel [1].`, [
            ['Calculate the file size in kibibytes of a 256 × 128 bitmap with a colour depth of 8 bits.', '256 × 128 × 8 = 262 144 bits = 32 768 bytes = 32 768 ÷ 1024 = 32 KiB.'],
            ['State two items stored in the file header of a bitmap image.', 'Two of: file type, image width, image height, colour depth, file size, compression type.'],
            ['Explain the effect on sound quality and file size of increasing the sampling resolution.', 'More bits per sample record each amplitude more precisely, so the quality improves (less quantisation error), but the file size increases.'],
            ['Calculate the file size in megabytes of a 60-second mono recording at 44 100 Hz with a 16-bit sampling resolution.', '44 100 × 16 × 60 = 42 336 000 bits = 5 292 000 bytes ≈ 5.29 MB.'],
        ], [
            ['Key term: colour depth', 'The number of bits used to represent the colour of each pixel.'],
            ['Key term: sampling rate', 'The number of amplitude samples taken per second.'],
            ['Key term: drawing list', 'The commands defining each object in a vector graphic, with its properties.'],
        ]),
        unit('compression', 3, '1.3 Compression', 'compression', `# Key terms: compression

## Key terms in mark-scheme wording
- **Compression**: reducing the size of a file so that it uses less storage and transmits faster.
- **Lossless compression**: the file is compressed so that the original can be reconstructed exactly; no data is lost.
- **Lossy compression**: some data is permanently removed, usually data that people are less likely to notice; the original cannot be recovered.
- **Run-length encoding (RLE)**: a lossless method that replaces a run of identical consecutive values with one copy of the value and a count.
- **Perceptual coding**: lossy audio compression that removes sounds outside the range of human hearing or masked by louder sounds.
- Typical lossy changes to images: reducing resolution, reducing colour depth, or merging similar colours.

## Answers that lose marks
- "Lossy compression makes the quality worse." Say which data is removed and that it cannot be restored.
- "RLE always makes files smaller." It can make files larger when there are few repeated values.
- "Text files are compressed with lossy compression." Text and program files need lossless compression; a lost character changes the meaning.

## Model answer (3 marks)
Explain why lossless compression must be used for a program file.
- Every instruction in the file must be exactly as written for the program to run [1].
- Lossy compression permanently removes data, so instructions would be changed or lost [1].
- Lossless compression lets the original file be reconstructed exactly when it is decompressed [1].`, [
            ['Compress the sequence AAAAABBBCCCCCCCCD using run-length encoding.', '5A 3B 8C 1D (each value with its run length).'],
            ['State two ways a bitmap image could be compressed using lossy compression.', 'Two of: reduce the resolution, reduce the colour depth, group similar colours into one, remove fine detail.'],
            ['Explain why run-length encoding is not effective for a photograph.', 'Photographs have few runs of identical consecutive pixel values, so storing a count with each value can make the file larger rather than smaller.'],
            ['Describe how perceptual coding reduces the size of a music file.', 'It removes sounds that humans cannot hear, such as frequencies outside the audible range, and quieter sounds masked by louder ones at the same time.'],
        ], [
            ['Key term: lossless compression', 'Compression from which the original file can be reconstructed exactly.'],
            ['Key term: lossy compression', 'Permanently removes data; the original cannot be recovered.'],
            ['Key term: run-length encoding', 'Replaces a run of identical values with one value and a count.'],
        ]),
        unit('communication', 4, '2. Communication', 'communication', `# Key terms: communication

## Key terms in mark-scheme wording
- **LAN**: a network covering a small geographical area, such as one building, usually with infrastructure owned by the organisation. **WAN**: a network covering a large geographical area, often using leased communication links.
- **Client–server model**: clients request services or resources from a central server that stores data and manages access. **Peer-to-peer**: each computer acts as both client and server and shares its own resources.
- **Topologies**: bus, star, mesh and hybrid. In a star, every device connects to a central switch.
- **Switch**: forwards a frame only to the device whose MAC address matches the destination. **Router**: forwards packets between different networks using IP addresses.
- **Public IP address**: unique on the internet. **Private IP address**: used inside a LAN and not routable on the internet.
- **IPv4**: 32-bit address in four denary octets. **IPv6**: 128-bit address written as eight groups of hexadecimal.
- **DNS (domain name service)**: translates a URL’s domain name into an IP address.
- **Cloud computing**: storage or processing provided remotely over the internet. **Streaming**: data is transmitted and played as it arrives, using a buffer.
- **CSMA/CD**: carrier sense multiple access with collision detection, used on shared Ethernet: listen before sending; if a collision is detected, send a jam signal and wait a random time before retrying.

## Answers that lose marks
- "The internet and the World Wide Web are the same." The internet is the global network infrastructure; the web is the collection of linked pages accessed over it.
- "A router connects computers." It connects networks and forwards packets by IP address.
- "IPv6 is faster." The point is a much larger address space.

## Model answer (3 marks)
Describe how CSMA/CD manages collisions.
- A device listens to check the channel is idle before transmitting [1].
- If two devices transmit at once, the collision is detected and a jam signal is sent [1].
- Each device waits a random time before trying to send again [1].`, [
            ['State two differences between a LAN and a WAN.', 'A LAN covers a small area such as a building; a WAN covers a large area. A LAN’s infrastructure is usually owned by the organisation; a WAN usually uses leased or public communication links.'],
            ['Explain the role of the DNS when a user types a URL into a browser.', 'The browser sends the domain name to a DNS server, which looks up the matching IP address (asking other DNS servers if needed) and returns it so the browser can contact the web server.'],
            ['State two differences between IPv4 and IPv6 addresses.', 'IPv4 is 32 bits, IPv6 is 128 bits. IPv4 is written as four denary numbers separated by full stops; IPv6 as eight groups of hexadecimal separated by colons.'],
            ['Explain why a buffer is used when streaming video.', 'Data arrives at a varying rate, so the buffer stores some data ahead of playback; the video can keep playing smoothly during short drops in transmission speed.'],
        ], [
            ['Key term: router', 'Forwards packets between networks using IP addresses.'],
            ['Key term: client–server', 'Clients request resources from a central server that stores data and controls access.'],
            ['Key term: private IP address', 'Used inside a LAN; not routable on the internet.'],
        ]),
        unit('hardware', 5, '3. Hardware', 'hardware', `# Key terms: hardware

## Key terms in mark-scheme wording
- **Primary memory**: memory the processor accesses directly, RAM and ROM. **Secondary storage**: non-volatile storage not directly accessed by the processor, such as SSD or HDD.
- **RAM**: volatile; stores data and programs currently in use; can be read and written. **ROM**: non-volatile; read only; stores the bootstrap (start-up) instructions.
- **SRAM**: uses flip-flops, does not need refreshing, faster, used for cache. **DRAM**: uses capacitors that must be refreshed, cheaper and denser, used for main memory.
- **PROM**: programmed once. **EPROM**: erased with ultraviolet light. **EEPROM**: erased and reprogrammed electrically.
- **Buffer**: temporary memory that holds data while it is transferred between devices working at different speeds.
- **Embedded system**: a computer system built into a larger device to perform a dedicated function.
- **Logic gates**: NOT, AND, OR, NAND, NOR, XOR; a truth table lists the output for every combination of inputs.

## Answers that lose marks
- "ROM cannot be changed." EEPROM and flash can be rewritten; the key property is non-volatile.
- "RAM is memory." Say it is volatile and holds data and programs in current use.
- "SRAM is used because it is better." Say it is faster and does not need refreshing.

## Model answer (3 marks)
Explain why a computer has both DRAM and SRAM.
- SRAM is faster and does not need refreshing, so it is used for cache close to the processor [1].
- DRAM is cheaper per bit and has a higher storage density [1].
- So DRAM is used for the large main memory, and a small amount of expensive SRAM speeds up access to frequently used data [1].`, [
            ['State three differences between SRAM and DRAM.', 'SRAM uses flip-flops, DRAM uses capacitors. DRAM must be refreshed, SRAM does not. SRAM is faster but more expensive and less dense, so it is used for cache; DRAM is used for main memory.'],
            ['Explain the purpose of a buffer when printing a document.', 'The processor sends data faster than the printer can print, so the data is held in the buffer; the processor can carry on with other tasks while the printer takes data from the buffer.'],
            ['State the output of an XOR gate for each input pair 00, 01, 10, 11.', '0, 1, 1, 0. The output is 1 when exactly one input is 1.'],
            ['Give two characteristics of an embedded system.', 'Two of: it performs a dedicated function, it is built into a larger device, it often has limited memory and processing, its program is stored in ROM or flash, it may respond in real time.'],
        ], [
            ['Key term: EEPROM', 'Non-volatile memory that can be erased and reprogrammed electrically.'],
            ['Key term: buffer', 'Temporary memory holding data between devices that work at different speeds.'],
            ['Key term: embedded system', 'A computer built into a larger device to perform a dedicated function.'],
        ]),
        unit('processor-fundamentals', 6, '4. Processor fundamentals', 'processor fundamentals', `# Key terms: processor fundamentals

## Key terms in mark-scheme wording
- **Von Neumann architecture**: a single processor; instructions and data are stored together in the same memory and use the same buses; instructions are fetched and executed one at a time.
- **Special purpose registers**: PC (program counter, address of the next instruction), MAR (memory address register, address being read or written), MDR (memory data register, data read from or to be written to memory), CIR (current instruction register, instruction being decoded and executed), ACC (accumulator, results of ALU operations), IX (index register), Status register (flags).
- **ALU**: carries out arithmetic and logic operations. **Control unit**: decodes instructions and sends control signals.
- **System clock**: generates timing signals that synchronise the components.
- **Buses**: address bus (unidirectional, carries addresses), data bus (bidirectional, carries data), control bus (bidirectional, carries control signals).
- **Interrupt**: a signal to the processor that a device or program needs attention; the processor checks for interrupts at the end of each fetch–execute cycle.
- **Assembly language**: low-level mnemonics that map one-to-one onto machine code. **Addressing modes**: immediate, direct, indirect, indexed, relative.

## Answers that lose marks
- "The PC stores the current instruction." The PC holds the address of the next instruction; the CIR holds the current one.
- "A wider address bus makes the computer faster." It increases the number of memory locations that can be addressed.
- "The interrupt is dealt with immediately." It is checked at the end of the current cycle, and handled if its priority is high enough.

## Model answer (4 marks)
Describe how the processor handles an interrupt.
- At the end of the fetch–execute cycle the processor checks for interrupts [1].
- If one has a higher priority than the current task, the contents of the registers are saved on the stack [1].
- The address of the interrupt service routine (ISR) is loaded into the PC and the ISR runs [1].
- Afterwards the register contents are restored and the original task continues [1].`, [
            ['Describe the fetch stage of the fetch–execute cycle in register transfer notation.', 'MAR ← [PC]; PC ← [PC] + 1; MDR ← [[MAR]]; CIR ← [MDR].'],
            ['Explain the effect of increasing the width of the data bus.', 'More bits can be transferred in each operation, so more data moves per clock cycle and performance improves.'],
            ['Explain the difference between direct and indirect addressing.', 'In direct addressing the operand is the address of the data. In indirect addressing the operand is the address of a location that holds the address of the data.'],
            ['State the purpose of the status register.', 'It holds flags set by the results of operations, such as carry, negative, overflow and zero, which are used by conditional instructions.'],
        ], [
            ['Key term: MAR', 'Holds the address of the memory location being read from or written to.'],
            ['Key term: program counter', 'Holds the address of the next instruction to be fetched.'],
            ['Key term: address bus', 'Unidirectional bus that carries memory addresses from the processor.'],
        ]),
        unit('system-software', 7, '5. System software', 'system software', `# Key terms: system software

## Key terms in mark-scheme wording
- **Operating system**: software that manages the hardware and provides an interface and services for users and applications. Key tasks: memory management, file management, security management, hardware (device) management, process management, providing an interface.
- **Utility software**: programs that maintain the computer, such as disk formatter, virus checker, defragmentation, disk repair, file compression and back-up.
- **Program library**: pre-written, pre-tested routines that programs can use. A **dynamic link library (DLL)** is loaded when the program runs, not when it is compiled.
- **Compiler**: translates the whole high-level program into machine code before it is run, producing an executable file and a list of errors.
- **Interpreter**: translates and executes the program one statement at a time; it stops at the first error.
- **Assembler**: translates assembly language into machine code.
- **IDE features**: context-sensitive prompts, dynamic syntax checks, prettyprinting, expanding and collapsing blocks, and debugging tools such as breakpoints, single stepping and report windows (variable watch).

## Answers that lose marks
- "A compiler is faster." Say the compiled program runs faster, because no translation happens at run time.
- "The OS runs programs." Name specific management tasks.
- "Defragmentation frees up space." It moves file parts into contiguous blocks so they can be read faster.

## Model answer (4 marks)
Compare a compiler and an interpreter during program development.
- An interpreter stops at the first error, so the programmer can correct errors one at a time and test parts of the program [1].
- A compiler reports all errors after translating the whole program, which can make debugging harder [1].
- A compiler produces an executable file that runs without the translator and runs faster [1].
- The interpreter must be present every time the program runs [1].`, [
            ['State three tasks of an operating system.', 'Three of: memory management, file management, security management, hardware (device) management, process management, providing a user interface.'],
            ['Explain two benefits of using a program library.', 'Routines are already written and tested, so development is quicker and the code is more reliable; the programmer does not need to know how the routine works internally.'],
            ['Describe how breakpoints and single stepping help a programmer debug.', 'A breakpoint pauses the program at a chosen line so variable values can be inspected. Single stepping runs one statement at a time so the programmer can see exactly where values change incorrectly.'],
            ['Explain what defragmentation software does.', 'It rearranges the blocks of files on a hard disk so each file is stored in contiguous blocks, reducing head movement and speeding up access.'],
        ], [
            ['Key term: interpreter', 'Translates and executes one statement at a time, stopping at the first error.'],
            ['Key term: DLL', 'A library loaded when the program runs, shared between programs.'],
            ['Key term: utility software', 'Programs that maintain the computer, such as back-up, defragmentation and virus checking.'],
        ]),
        unit('security-integrity', 8, '6. Security, privacy and data integrity', 'security and data integrity', `# Key terms: security, privacy and data integrity

## Key terms in mark-scheme wording
- **Data security**: protecting data against loss, corruption or unauthorised access.
- **Data privacy**: keeping personal data private so that only authorised people can see it, often protected by law.
- **Data integrity**: the accuracy, completeness and consistency of data.
- **Threats**: malware (virus, worm, spyware, ransomware), hacking, phishing, pharming.
- **Protection**: user accounts and passwords, biometrics, firewall, anti-virus, anti-spyware, encryption, access rights, back-up, disk mirroring.
- **Validation**: an automatic check that data is reasonable and meets set rules (range, format, length, presence, existence, type, check digit). It does not check that data is correct.
- **Verification**: a check that data has been copied or entered accurately (double entry, visual check, parity check, checksum).
- **Parity check**: an extra bit makes the number of 1s even (or odd); a parity block adds a parity byte to detect and locate a single-bit error.

## Answers that lose marks
- "Validation checks the data is correct." It checks the data is sensible; only verification checks it matches the source.
- "A firewall stops viruses." It filters network traffic by rules; anti-virus software detects malware.
- "Encryption stops hackers getting data." It makes intercepted data meaningless without the key.

## Model answer (3 marks)
Explain how a parity block can identify which bit is incorrect.
- A parity bit is added to each byte and a parity byte is added at the end of the block, giving a parity bit for each column [1].
- The receiver recalculates the parity of each row and each column [1].
- The bit at the intersection of the incorrect row and the incorrect column is the error, so it can be corrected [1].`, [
            ['Distinguish between validation and verification.', 'Validation checks automatically that data is reasonable and follows set rules. Verification checks that data has been entered or copied accurately from the source.'],
            ['A byte with even parity is received as 1011 0110. State whether it has been transmitted correctly and why.', 'It has five 1s, which is odd, so with even parity an error has occurred.'],
            ['Explain how a firewall protects a network.', 'It monitors incoming and outgoing traffic and blocks packets that do not meet set rules, such as traffic from blocked IP addresses or to unauthorised ports.'],
            ['Explain the difference between phishing and pharming.', 'Phishing sends a fake message that tricks the user into visiting a fake site or giving personal details. Pharming installs code or alters DNS so that a correct URL redirects the user to a fake site.'],
        ], [
            ['Key term: data integrity', 'The accuracy, completeness and consistency of data.'],
            ['Key term: validation', 'An automatic check that data is reasonable; it does not prove the data is correct.'],
            ['Key term: pharming', 'Redirects a correctly typed URL to a fake website.'],
        ]),
        unit('ethics-ownership', 9, '7. Ethics and ownership', 'ethics and ownership', `# Key terms: ethics and ownership

## Key terms in mark-scheme wording
- **Ethics**: moral principles that guide behaviour. Professional bodies such as the BCS and IEEE publish codes of conduct.
- **Copyright**: the legal right of the creator to control how their work is copied and used.
- **Software licences**: free software (users may run, study, change and share it); open source (source code is available and can be changed under the licence terms); shareware (free trial, then payment); commercial (paid, usually without source code).
- **Plagiarism**: presenting another person’s work as your own.
- **Artificial intelligence (impact)**: social, economic and environmental effects, such as automation of jobs, bias in decisions and energy use.

## Answers that lose marks
- "Open source means free of charge." It means the source code is available; it may still have conditions or a cost.
- "Copyright stops people using software." It controls copying and distribution, and licences grant specific rights.
- "Ethics is the law." Ethics are moral principles; legal requirements are separate.

## Model answer (2 marks)
Explain why a software developer might release a program as open source.
- Other programmers can study and improve the code, find bugs and add features [1].
- It can build a community and reputation, and users can adapt the software to their needs [1].`, [
            ['State the purpose of a professional code of conduct such as the BCS code.', 'It sets out the ethical standards members must follow, such as acting in the public interest, being competent and honest, and maintaining confidentiality.'],
            ['Distinguish between shareware and commercial software.', 'Shareware is free to try for a limited time or with limited features, then must be paid for. Commercial software must be bought before use and its source code is not available.'],
            ['Give two ways artificial intelligence can have a negative social impact.', 'Two of: jobs replaced by automation, biased decisions from biased training data, loss of privacy through surveillance, over-reliance on systems that make errors.'],
            ['Explain why copyright is important for software developers.', 'It gives them legal protection against their code being copied and sold without permission, so they can earn from their work.'],
        ], [
            ['Key term: free software', 'Users may run, study, modify and share it.'],
            ['Key term: copyright', 'The creator’s legal right to control copying and use of their work.'],
            ['Key term: plagiarism', 'Presenting another person’s work as your own.'],
        ]),
        unit('databases', 10, '8. Databases', 'databases', `# Key terms: databases

## Key terms in mark-scheme wording
- **Entity**: something about which data is stored, such as a customer. **Table**: a set of data about one entity. **Record (tuple)**: one row. **Field (attribute)**: one column.
- **Primary key**: an attribute (or combination) that uniquely identifies each record in a table.
- **Candidate key**: any attribute that could be the primary key. **Secondary key**: an attribute used for searching or sorting that is not the primary key.
- **Foreign key**: an attribute in one table that is the primary key of another table, creating a relationship.
- **Referential integrity**: every foreign key value must match an existing primary key value in the related table.
- **Normalisation**: 1NF has no repeating groups of attributes; 2NF is 1NF with no partial dependencies on part of a composite key; 3NF is 2NF with no non-key dependencies.
- **DBMS**: software that manages the database, providing a data dictionary, data modelling, logical schema, access rights and back-up. **DDL** defines the structure (CREATE, ALTER); **DML** queries and changes data (SELECT, INSERT, UPDATE, DELETE).

## Answers that lose marks
- "The primary key is the first field." It must uniquely identify each record.
- "A foreign key links tables." Say it is the primary key of another table.
- "Normalisation makes the database smaller." Say it removes data redundancy and so avoids inconsistency.

## Model answer (3 marks)
Explain the advantages of a relational database over a flat file.
- Data is stored once in linked tables, so redundancy is reduced [1].
- Updating data in one place keeps it consistent, avoiding data inconsistency [1].
- Data and program are independent, so the structure can change without rewriting programs, and access rights can be set per table [1].`, [
            ['Define the term foreign key.', 'An attribute in one table that is the primary key in another table, used to create a relationship between the tables.'],
            ['Explain what is meant by referential integrity.', 'Every value of a foreign key must match an existing primary key value in the linked table, so there are no references to records that do not exist.'],
            ['State the conditions for a table to be in third normal form.', 'It is in second normal form and has no non-key dependencies: every non-key attribute depends only on the primary key.'],
            ['Write an SQL statement to show the Name and Grade of all students in Year 12, sorted by Name.', 'SELECT Name, Grade\nFROM Student\nWHERE Year = 12\nORDER BY Name;'],
        ], [
            ['Key term: candidate key', 'Any attribute that could uniquely identify each record.'],
            ['Key term: DDL', 'Data definition language, used to create and change the database structure.'],
            ['Key term: 1NF', 'No repeating groups of attributes.'],
        ]),
        unit('algorithm-design', 11, '9. Algorithm design and problem-solving', 'algorithm design', `# Key terms: algorithm design and problem-solving

## Key terms in mark-scheme wording
- **Computational thinking**: solving problems with abstraction, decomposition and algorithmic thinking.
- **Abstraction**: removing unnecessary details to keep only what is needed to solve the problem.
- **Decomposition**: breaking a complex problem into smaller sub-problems that are easier to solve.
- **Algorithm**: a sequence of steps to solve a problem. It can be written in structured English, as a flowchart or in pseudocode.
- **Stepwise refinement**: breaking each step of an algorithm into smaller, more detailed steps until each can be coded directly.
- **Identifier table**: a list of identifiers with their data types and descriptions.
- **Pattern recognition**: finding similarities between problems so that existing solutions can be reused.

## Answers that lose marks
- "Abstraction is making things simpler." Say removing unnecessary detail and keeping essential features.
- "Decomposition is splitting code into functions." It is breaking the problem into sub-problems; modules come later.
- Pseudocode that uses = for assignment. In 9618 pseudocode assignment is ←.

## Model answer (2 marks)
Give two benefits of stepwise refinement.
- Each smaller step is easier to understand, code and test [1].
- Different programmers can work on different parts, and sub-steps can become reusable modules [1].`, [
            ['Define abstraction.', 'Removing details that are not needed for the solution, keeping only the essential features of the problem.'],
            ['Write pseudocode to input 10 numbers and output their total.', 'Total ← 0\nFOR Count ← 1 TO 10\n    INPUT Number\n    Total ← Total + Number\nNEXT Count\nOUTPUT Total'],
            ['Explain the purpose of an identifier table.', 'It lists every identifier used in an algorithm with its data type and description, so that the design is clear and consistent when it is coded.'],
            ['State the three basic constructs used in algorithms.', 'Sequence, selection and iteration.'],
        ], [
            ['Key term: decomposition', 'Breaking a problem into smaller sub-problems.'],
            ['Key term: stepwise refinement', 'Breaking each step into more detailed steps until each can be coded.'],
            ['Key term: algorithm', 'A sequence of steps that solves a problem.'],
        ]),
        unit('data-types-structures', 12, '10. Data types and structures', 'data types and structures', `# Key terms: data types and structures

## Key terms in mark-scheme wording
- **Data types**: INTEGER, REAL, CHAR, STRING, BOOLEAN, DATE.
- **Record**: a composite data type made of several fields, which can have different data types.
- **Array**: a data structure holding a fixed number of elements of the same data type, accessed by index. Arrays can be one- or two-dimensional.
- **Index**: the position of an element in an array. **Lower bound / upper bound**: the first and last index.
- **Linear search**: checks each element in turn until the item is found or the end is reached.
- **Bubble sort**: repeatedly compares adjacent pairs and swaps them if out of order; stop early when a pass makes no swaps.
- **Abstract data types (ADT)**: a collection of data with a set of operations. Stack: last in, first out (LIFO). Queue: first in, first out (FIFO). Linked list: nodes each holding data and a pointer to the next node.
- **Text file**: data stored as lines of characters; opened for READ, WRITE or APPEND.

## Answers that lose marks
- "A stack takes the first item added." That is a queue; a stack removes the most recently added item.
- "An array can hold any type." All elements share one data type; a record can mix types.
- "WRITE adds to the end of a file." WRITE overwrites the file; APPEND adds to the end.

## Model answer (3 marks)
Describe how an item is added to a queue implemented as a circular array.
- Check whether the queue is full; if it is, report an error [1].
- Move the rear pointer forward one place, wrapping to the first index if it passes the upper bound [1].
- Store the item at the rear pointer and add one to the count of items [1].`, [
            ['Write a pseudocode declaration for a 2D array Grid of 10 rows and 20 columns of integers.', 'DECLARE Grid : ARRAY[1:10, 1:20] OF INTEGER'],
            ['Explain why a bubble sort can stop before completing all passes.', 'If a whole pass makes no swaps, the array is already sorted, so a flag can end the sort early.'],
            ['State the difference between a stack and a queue.', 'A stack is last in, first out: items are added and removed at the same end (top). A queue is first in, first out: items are added at the rear and removed from the front.'],
            ['Define a record data type for a book with a title, an author and a price in 9618 pseudocode.', 'TYPE Book\n    DECLARE Title : STRING\n    DECLARE Author : STRING\n    DECLARE Price : REAL\nENDTYPE'],
        ], [
            ['Key term: record', 'A composite data type of fields that can have different data types.'],
            ['Key term: stack', 'Last in, first out: items added and removed at the top.'],
            ['Key term: linked list', 'Nodes, each holding data and a pointer to the next node.'],
        ]),
        unit('programming', 13, '11. Programming', 'programming', `# Key terms: programming

## Key terms in mark-scheme wording
- **Variable**: a named memory location whose value can change while the program runs. **Constant**: a named value that cannot change while the program runs.
- **Selection**: IF … THEN … ELSE … ENDIF and CASE OF … OTHERWISE … ENDCASE.
- **Count-controlled loop**: FOR … NEXT, repeats a set number of times. **Pre-condition loop**: WHILE … ENDWHILE, tests before each iteration, may run zero times. **Post-condition loop**: REPEAT … UNTIL, tests after each iteration, runs at least once.
- **Procedure**: a named subroutine that performs a task and does not return a value. **Function**: a named subroutine that returns a single value.
- **Parameter**: a value or variable passed to a subroutine. **BYVAL**: a copy of the value is passed; the original is not changed. **BYREF**: the address is passed, so changes affect the original variable.
- **Local variable**: declared in a subroutine and only accessible there. **Global variable**: accessible anywhere in the program.
- **Built-in functions**: for example MID, LEFT, RIGHT, LENGTH, UCASE, LCASE, INT, RAND, NUM_TO_STR, STR_TO_NUM.

## Answers that lose marks
- "A function is a procedure." A function returns a value; a procedure does not.
- "WHILE always runs once." That is REPEAT … UNTIL.
- "BYREF passes the value." BYREF passes a reference (address), so the original changes.

## Model answer (2 marks)
Explain why constants are used in a program.
- The value is defined once, so if it changes it only needs editing in one place [1].
- The name makes the code easier to read, and the value cannot be changed by mistake while the program runs [1].`, [
            ['Write a pseudocode function Square that takes an integer and returns its square.', 'FUNCTION Square(N : INTEGER) RETURNS INTEGER\n    RETURN N * N\nENDFUNCTION'],
            ['Explain the difference between passing a parameter by value and by reference.', 'By value passes a copy, so changes inside the subroutine do not affect the original. By reference passes the address, so changes inside the subroutine change the original variable.'],
            ['State the value returned by MID("COMPUTER", 4, 3).', '"PUT": three characters starting at position 4.'],
            ['Explain when a REPEAT … UNTIL loop is more suitable than a WHILE loop.', 'When the loop body must run at least once, for example asking for input and then validating it, because the condition is tested at the end.'],
        ], [
            ['Key term: function', 'A subroutine that returns a single value.'],
            ['Key term: BYREF', 'Passes a reference, so changes in the subroutine change the original variable.'],
            ['Key term: local variable', 'Declared in a subroutine and accessible only within it.'],
        ]),
        unit('software-development', 14, '12. Software development', 'software development', `# Key terms: software development

## Key terms in mark-scheme wording
- **Program development life cycle**: analysis, design, coding, testing, maintenance.
- **Development models**: waterfall (each stage completed before the next, little customer involvement), iterative (repeated cycles adding functions), rapid application development (RAD: prototypes and constant user feedback).
- **Structure chart**: shows the modules of a program, their hierarchy and the parameters passed between them.
- **State-transition diagram**: shows the states of a system and the events that cause transitions between them.
- **Error types**: syntax error (breaks the language rules), logic error (runs but gives wrong results), run-time error (causes the program to crash while running, such as division by zero).
- **Testing**: dry run with a trace table, walkthrough, white-box (tests the internal paths of the code), black-box (tests inputs against expected outputs without seeing the code), integration, alpha (in-house), beta (by real users), acceptance (by the client against the requirements), stub testing.
- **Test data**: normal, abnormal (erroneous) and extreme (boundary) data.
- **Maintenance**: corrective (fixing errors), adaptive (adapting to new requirements or environments), perfective (improving performance or usability).

## Answers that lose marks
- "Extreme data is very large data." It is data at the limits of the valid range; boundary data also tests just outside.
- "Beta testing is the second test." It is testing by a group of real users outside the developer.
- "Adaptive maintenance fixes bugs." That is corrective maintenance.

## Model answer (3 marks)
Explain the difference between white-box and black-box testing.
- White-box testing uses knowledge of the code to test every path through it [1].
- Black-box testing checks that inputs give the expected outputs without looking at the code [1].
- White-box is done by programmers during development; black-box can be done by testers or users [1].`, [
            ['A program accepts ages from 16 to 19 inclusive. Give normal, extreme and abnormal test data.', 'Normal: 17. Extreme: 16 or 19. Abnormal: 25 (or −3, or "abc"). Boundary testing also uses 15 and 20.'],
            ['Describe the three types of maintenance.', 'Corrective fixes errors found after release. Adaptive changes the program for new requirements or a new environment. Perfective improves performance or usability without changing what it does.'],
            ['Explain what a stub is and why it is used.', 'A simple dummy module that stands in for one not yet written, returning a fixed value, so other modules can be tested.'],
            ['State one advantage and one disadvantage of the waterfall model.', 'Advantage: clear stages with documented deliverables make it easy to manage. Disadvantage: the customer sees the product late, so changes to requirements are costly.'],
        ], [
            ['Key term: logic error', 'The program runs but produces the wrong result.'],
            ['Key term: acceptance testing', 'Testing by the client to confirm the program meets the requirements.'],
            ['Key term: structure chart', 'Shows the module hierarchy and the parameters passed between modules.'],
        ]),
    ],
};
