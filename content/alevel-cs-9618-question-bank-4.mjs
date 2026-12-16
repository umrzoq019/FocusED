// Cambridge 9618 AS chapters 2 to 9 had 22 or 23 practice questions per unit. Add six exam-style
// questions to each on points the existing questions did not test. Calculations were recomputed and
// pseudocode follows the Cambridge pseudocode guide.
const base = 'focused-international-v1-unit-cambridge-9618-information-representation-';
const unit = (key, ord, name, questions) => ({ id: base + key, ord, slug: key, name, questions, cards: [] });

export const CS_9618_QUESTION_BANK_4_PACK = {
    subjectId: 'focused-international-v1-subject-cambridge-9618-information-representation',
    idPrefix: 'focused-9618-bank4',
    questionsOnly: true,
    summary: 'Cambridge 9618 AS chapters 2 to 9 had 22 or 23 practice questions each. Add six exam-style questions to each unit.',
    units: [
        unit('communication', 4, '2. Communication', [
            ['Explain how packet switching sends a file across the internet.', 'The file is split into packets. Each has a header with source and destination addresses and a sequence number. Routers forward each packet independently along the best available route, and the receiver reassembles them in order using the sequence numbers, requesting any missing packets again.'],
            ['Shorten the IPv6 address 2001:0db8:0000:0000:0000:ff00:0042:8329.', 'Drop leading zeros in each group and replace one run of all-zero groups with "::": 2001:db8::ff00:42:8329.'],
            ['Distinguish between a repeater and a bridge.', 'A repeater regenerates a weakened signal so it can travel further; it does not inspect data. A bridge joins two LAN segments and forwards a frame only if its destination MAC address is on the other segment.'],
            ['Describe how CSMA/CA is used on a wireless network.', 'A device listens and only transmits when the channel is idle. If it is busy, the device waits a random back-off time before trying again. The receiver sends an acknowledgement; no acknowledgement means the frame is resent.'],
            ['Describe a bus topology and give one disadvantage.', 'All devices connect to a single shared cable with terminators at each end. A break in the cable stops the whole network, and collisions increase as more devices are added.'],
            ['What is a MAC address and how is it used?', 'A unique 48-bit hardware address given to a network interface card by its manufacturer, usually written as six hexadecimal pairs. Switches use it to deliver frames to the right device within a LAN.'],
        ]),
        unit('hardware', 5, '3. Hardware', [
            ['Complete the truth table for X = A AND (B OR NOT C) and list the rows where X = 1.', 'X = 1 only when A = 1 and (B = 1 or C = 0): rows ABC = 100, 110 and 111. All other rows give X = 0.'],
            ['Describe how data is read from an optical disc such as a DVD.', 'A laser is shone on the spinning disc. Pits and lands reflect the light differently; a sensor detects the changes in reflection, and the transitions are interpreted as 1s and the steady parts as 0s.'],
            ['Explain why an embedded system usually stores its program in ROM or flash memory.', 'The program must stay when power is off and should not be changed accidentally. ROM or flash is non-volatile, so the device starts running its firmware as soon as it is switched on.'],
            ['Describe how a loudspeaker produces sound from a digital file.', 'A DAC converts the digital samples to a varying voltage, which is amplified. The current flows through a coil in a magnetic field, so the coil and attached cone move back and forth, creating pressure waves in the air.'],
            ['Which logic gate gives an output of 1 only when both inputs are 0?', 'NOR: the output is NOT (A OR B).'],
            ['A 1920 × 1080 display refreshes 60 times per second with 24-bit colour. How much data per second must be sent to it, in MiB?', '1920 × 1080 × 3 bytes × 60 = 373 248 000 bytes per second ≈ 356 MiB/s.'],
        ]),
        unit('processor-fundamentals', 6, '4. Processor fundamentals', [
            ['Address 100 holds 7. Trace LDD 100, INC ACC, STO 101. What does address 101 contain?', 'LDD 100 loads 7 into ACC, INC ACC makes it 8, and STO 101 stores 8 in address 101.'],
            ['Describe the role of the system clock.', 'It sends regular timing signals on the control bus so that the processor\'s components work in step. Each fetch–execute step takes one or more clock cycles.'],
            ['ACC holds 01010011. What is the result of XOR #11111111?', 'XOR with all 1s inverts every bit: 10101100.'],
            ['Explain what CMP #0 followed by JPE 50 does.', 'CMP #0 compares the contents of ACC with 0 and sets a flag. JPE 50 jumps to the instruction at address 50 if the comparison was equal; otherwise the next instruction runs.'],
            ['Name three signals carried on the control bus.', 'Any three of: memory read, memory write, clock, interrupt request, bus request, reset.'],
            ['Explain why a larger cache can improve processor performance.', 'Cache is faster memory close to the processor that holds recently and frequently used instructions and data. A larger cache means more of these are found there, so fewer slower accesses to main memory are needed.'],
        ]),
        unit('system-software', 7, '5. System software', [
            ['What is a library routine? Give two benefits of using one.', 'A pre-written, pre-tested subroutine that can be called from a program. It saves development time and is likely to be reliable because it has already been tested and used widely.'],
            ['Describe dynamic syntax checking in an IDE.', 'The IDE checks each line as it is typed and highlights syntax errors, such as a missing bracket, straight away, before the program is translated.'],
            ['State the purpose of a file compression utility.', 'It reduces the size of files so that they take less storage space and transfer faster over a network.'],
            ['Explain why source code must be translated before a processor can run it.', 'The processor can only execute machine code instructions in its own instruction set. High-level or assembly source code must be converted into machine code by a compiler, interpreter or assembler.'],
            ['Describe how an operating system manages memory.', 'It allocates memory to each running program, keeps track of which parts are free or in use, protects each program\'s memory from others, and frees memory when a program ends.'],
            ['What happens when a computer is switched on, up to the point the operating system is running?', 'The processor runs a bootstrap program stored in ROM (firmware). It checks the hardware, then loads the operating system from secondary storage into RAM and passes control to it.'],
        ]),
        unit('security-integrity', 8, '6. Security, privacy and data integrity', [
            ['What is malware? Name three types.', 'Software designed to damage a system or gain unauthorised access to it. Types include viruses, worms, Trojan horses, spyware and ransomware.'],
            ['Give one advantage and one disadvantage of biometric authentication.', 'Advantage: it cannot be forgotten or easily shared, unlike a password. Disadvantage: readings can fail (for example a cut finger), and biometric data cannot be changed if it is stolen.'],
            ['Describe three ways to reduce the risk of hacking.', 'Use strong passwords and two-factor authentication; use a firewall to block unauthorised traffic; keep the operating system and software updated to fix known vulnerabilities.'],
            ['Explain why an additive checksum may fail to detect an error.', 'If two bytes are swapped in transmission, or two errors cancel each other out, the sum is unchanged, so the checksum still matches.'],
            ['Give three principles that data protection laws usually require of organisations holding personal data.', 'Data must be collected for a stated purpose and processed lawfully; kept accurate and secure; and not kept longer than necessary or passed on without permission.'],
            ['A check digit is calculated with weights 1, 3, 1, 3 on the digits 4, 0, 1, 7, then taking (10 − total mod 10) mod 10. Find it.', '4×1 + 0×3 + 1×1 + 7×3 = 26. 26 mod 10 = 6, and 10 − 6 = 4. The check digit is 4.'],
        ]),
        unit('ethics-ownership', 9, '7. Ethics and ownership', [
            ['Explain why organisations must tell users how their personal data will be used.', 'Users have a right to privacy and to give informed consent. Data protection laws require it, and being open builds trust. Using data in ways users did not agree to is unethical and often illegal.'],
            ['A student submits code copied from a website as their own. Explain the legal and ethical issues.', 'Legally, the code is protected by copyright, and copying it may breach its licence. Ethically, it is plagiarism: the student takes credit for another person\'s work, which is dishonest.'],
            ['Distinguish between a permissive open-source licence and a copyleft licence.', 'A permissive licence (such as MIT) lets others use and modify the code, even in closed-source products, as long as credit is given. A copyleft licence (such as GPL) requires modified versions that are distributed to be released under the same licence.'],
            ['What is a Creative Commons licence?', 'A licence that lets creators choose which rights they keep, for example allowing sharing with attribution but not commercial use or changes.'],
            ['Describe two environmental impacts of computing and one way to reduce each.', 'E-waste from discarded devices: recycle and repair devices and use them for longer. Energy use of data centres: use renewable energy and more efficient hardware and cooling.'],
            ['What is the digital divide, and why is it an ethical issue?', 'The gap between people who have access to computers and the internet and those who do not. It can limit education, jobs and services for poorer or rural groups, increasing inequality.'],
        ]),
        unit('databases', 10, '8. Databases', [
            ['Write SQL to list the Name and Mark of students with a Mark above 70, highest first.', "SELECT Name, Mark\nFROM Student\nWHERE Mark > 70\nORDER BY Mark DESC;"],
            ['What is a composite key? Give an example.', 'A primary key made of two or more fields that together uniquely identify a record. In Enrolment(StudentID, CourseID, Grade), StudentID and CourseID together form the key.'],
            ['What is meant by first normal form (1NF)?', 'A table is in 1NF if it has no repeating groups of attributes and every field holds a single (atomic) value, with a primary key identifying each record.'],
            ['What is meant by second normal form (2NF)?', 'The table is in 1NF and every non-key attribute depends on the whole primary key, not just part of a composite key (no partial dependencies).'],
            ['How is a many-to-many relationship represented in a relational database?', 'With a link table that has a one-to-many relationship with each original table. Its primary key is usually a composite of the two foreign keys.'],
            ['Write SQL to show the total Amount of all orders for CustomerID 7.', "SELECT SUM(Amount)\nFROM Orders\nWHERE CustomerID = 7;"],
        ]),
        unit('algorithm-design', 11, '9. Algorithm design and problem-solving', [
            ['Write pseudocode to find and output the largest value in an array Numbers[1:50] of integers.', "Max ← Numbers[1]\nFOR Index ← 2 TO 50\n    IF Numbers[Index] > Max THEN\n        Max ← Numbers[Index]\n    ENDIF\nNEXT Index\nOUTPUT Max"],
            ['Write pseudocode that inputs numbers until −1 is entered, then outputs their average. Do not include the −1.', "Total ← 0\nCount ← 0\nINPUT Number\nWHILE Number <> -1\n    Total ← Total + Number\n    Count ← Count + 1\n    INPUT Number\nENDWHILE\nIF Count > 0 THEN\n    OUTPUT Total / Count\nENDIF"],
            ['State the three types of iteration in pseudocode and when each is used.', 'Count-controlled (FOR … NEXT) when the number of repetitions is known. Pre-condition (WHILE … ENDWHILE) when the loop may not need to run at all. Post-condition (REPEAT … UNTIL) when the loop must run at least once.'],
            ['What is output by: X ← 1, then WHILE X < 20, X ← X * 3, ENDWHILE, then OUTPUT X?', 'X takes the values 1, 3, 9, 27. The loop stops when X = 27, so 27 is output.'],
            ['Write a pseudocode validation loop that keeps asking for a Mark until it is between 0 and 100 inclusive.', "REPEAT\n    OUTPUT \"Enter a mark from 0 to 100\"\n    INPUT Mark\nUNTIL Mark >= 0 AND Mark <= 100"],
            ['Write pseudocode for a bubble sort on Items[1:10] that stops early when no swaps are made.', "Last ← 9\nREPEAT\n    Swapped ← FALSE\n    FOR Index ← 1 TO Last\n        IF Items[Index] > Items[Index + 1] THEN\n            Temp ← Items[Index]\n            Items[Index] ← Items[Index + 1]\n            Items[Index + 1] ← Temp\n            Swapped ← TRUE\n        ENDIF\n    NEXT Index\n    Last ← Last - 1\nUNTIL Swapped = FALSE OR Last = 0"],
        ]),
    ],
};
