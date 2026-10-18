// Original FocusED extension of the existing 9618 data-representation unit.
// Stable keys allow additive integration without replacing authored/admin content.
export const COMPUTING_MASTERY_WORKSHOPS = [
  {
    key: 'computing-representation-interpretation-workshop',
    title: 'Representation workshop: prove the meaning of a bit pattern',
    subjectKey: 'cambridge-9618-information-representation',
    unitKey: 'data-representation',
    order: 1,
    body: `# Representation workshop: prove the meaning of a bit pattern

## Learning outcomes
Convert unfamiliar integers between denary, binary and hexadecimal; distinguish BCD from positional binary; and justify signed results using a fixed width and a range check. This workshop extends the existing number-systems lesson. Work on paper first, then use the solutions to locate the first step where your interpretation changed. These are original practice tasks within data representation, not a claim of complete qualification preparation.

## Study method
Before calculating, write three labels: the representation, the width, and the requested result. For example, six-bit two's complement is a different problem from unsigned six-bit binary. A bare string of zeros and ones does not supply those labels. After calculating, verify the answer by a second route: expand place values after grouping hexadecimal digits, or compare denary arithmetic with the decoded stored sum. A second method is useful because repeating the same incorrect grouping can reproduce the same mistake.

## Worked example 1: connect three positional representations
Convert hexadecimal 4E7 to denary and to a twelve-bit binary word. Hexadecimal positions have weights 256, 16 and 1, so the value is 4 × 256 + 14 × 16 + 7 = 1255. Replace each digit independently with four bits: 4 is 0100, E is 1110 and 7 is 0111. The result is 0100 1110 0111. Keep the leading zero because twelve bits were requested.

Check the binary using its nonzero weights: 1024 + 128 + 64 + 32 + 4 + 2 + 1 = 1255. The two checks agree. Although the displayed word has twelve positions, eleven bits suffice for this unsigned value: ten bits end at 1023, while eleven end at 2047. Distinguish minimum capacity from an allocated field width. Deleting a required leading zero would keep this positive value but fail to show the specified twelve-bit field.

## Worked example 2: the same digits do not imply the same code
Encode denary 286 in BCD. Split the decimal digits before converting: 2 becomes 0010, 8 becomes 1000 and 6 becomes 0110. Thus its BCD representation is 0010 1000 0110. As ordinary unsigned binary, those same twelve bits have hexadecimal value 286 and denary value 2 × 256 + 8 × 16 + 6 = 646. The BCD interpretation gives 286 because each group describes a decimal digit.

Ordinary binary for the original denary 286 is 0001 0001 1110 in twelve bits: 256 + 16 + 8 + 4 + 2 = 286. Its final group 1110 is valid as a hexadecimal digit but invalid as a BCD decimal digit. BCD permits 0000 through 1001 for each digit. Checking validity group by group catches an interpretation error before any arithmetic starts. The extra storage is the cost of retaining decimal digits separately; it does not make ordinary binary inaccurate for integers.

## Worked example 3: choose the signed interpretation before decoding
Use six bits to represent negative nineteen. Positive nineteen is 010011. Inverting every bit gives one's complement 101100; adding one gives two's complement 101101. Decode the latter directly with signed weights: −32 + 8 + 4 + 1 = −19. Do not read it as a sign followed by the magnitude thirteen. That would be a different representation with a different rule.

Six unsigned bits cover 0 through 63. Six-bit one's complement covers −31 through +31 and has two zero patterns. Six-bit two's complement covers −32 through +31 and has one zero pattern. These bounds follow from the available patterns and the negative weight of the leading bit. In two's complement, the most negative pattern 100000 represents −32. Invert and add one within six bits and it remains 100000: positive 32 is outside the available signed range, so fixed-width negation cannot represent it.

To extend six-bit 101101 to ten-bit two's complement, repeat the sign bit: 1111101101. Its value remains −19. Zero extension instead produces 0000101101, which represents +45. Extending a negative word is therefore not merely a matter of adding any convenient padding. The added leading ones offset the changed negative leading weight and preserve the original value.

## Worked example 4: inspect both the stored word and the exact sum
Add +23 and −11 as six-bit two's complement. Their words are 010111 and 110101. The complete addition is 1 001100; only 001100 is stored. It represents +12, matching 23 − 11. There is a carry out, but no signed overflow. Both the exact answer and the decoded result fit the range −32 through +31. Carry out concerns a bit leaving the field; signed overflow concerns whether the required signed answer fits.

Now add +23 and +17: 010111 + 010001 = 101000. The exact answer is +40, outside the range. The stored word decodes as −32 + 8 = −24. Signed overflow occurred even though there was no carry out. Finally, −25 and −14 have words 100111 and 110010. Their sum is 1 011001. The stored word is +25, whereas the exact answer is −39. Two negative operands produced a nonnegative stored result, another signed overflow.

## Self-checks with answers
1. Convert hexadecimal 2F4 to denary and to twelve-bit binary.

Answer: 2 × 256 + 15 × 16 + 4 = 756; 0010 1111 0100. The weights 512 + 128 + 64 + 32 + 16 + 4 also total 756.

2. Read 0001 1001 0100 as BCD and as ordinary unsigned binary.

Answer: BCD gives decimal digits 1, 9 and 4, so 194. Ordinary binary gives hexadecimal 194, or 256 + 144 + 4 = 404.

3. Interpret six-bit 111010 as unsigned and two's complement, then extend the signed word to eight bits.

Answer: Unsigned gives 58. Two's complement gives −32 + 16 + 8 + 2 = −6. Sign extension gives 11111010, still −6.

## Common mistakes and repair
If a conversion fails, return to the place values instead of guessing another digit. If a BCD group exceeds nine, reconsider the declared code. If a signed answer has an unexpected sign, calculate the exact denary result and compare it with the allowed range before changing any bits. For addition, equal input signs followed by a different result sign diagnose two's-complement overflow. Opposite input signs cannot cause signed addition overflow because the exact result lies between the operands.

## Review your reasoning
For each independent question, show the original width, the full addition where relevant, the stored bits and their decoded meaning. Explain separately whether unsigned overflow and signed overflow occur when both interpretations are requested. A correct final pattern without its interpretation leaves the central reasoning unfinished.`,
    questions: [
      {
        key: 'computing-bases-bcd-audit',
        skill: 'Convert and distinguish positional representations from BCD',
        question: `A record stores the positive integer 947. (a) Convert it to hexadecimal and twelve-bit unsigned binary. (b) Encode the decimal digits as BCD. (c) Interpret that BCD pattern as ordinary unsigned binary and give its denary value. (d) Find the minimum unsigned binary width for 947. Explain why the hexadecimal result from part (a) cannot be read as three valid BCD digits. Show independent checks.`,
        answer: `947 = 3 × 256 + 11 × 16 + 3, so the hexadecimal representation is 3B3. Converting each hexadecimal digit into four bits gives 0011 1011 0011. The binary check is 512 + 256 + 128 + 32 + 16 + 2 + 1 = 947.

BCD encodes the decimal digits 9, 4 and 7 independently: 1001 0100 0111. If the same pattern is interpreted as one unsigned binary integer, it is hexadecimal 947 and therefore 9 × 256 + 4 × 16 + 7 = 2375. This different result comes from a different interpretation, not from a failed conversion.

Nine unsigned bits provide only 0 through 511; ten provide 0 through 1023. Therefore 947 needs a minimum of ten ordinary unsigned binary bits. Its three BCD digits need twelve bits. In 3B3, B denotes eleven, which is outside the valid BCD digit values zero through nine, so its middle nibble 1011 is invalid as BCD.`,
        minutes: 12,
      },
      {
        key: 'computing-six-bit-signed-reasoning',
        skill: 'Represent signed integers, sign-extend and diagnose overflow',
        question: `Use six-bit words throughout the arithmetic. (a) Represent −22 in one's complement and two's complement. (b) Add −22 and +9 using two's complement. Give the stored word, its signed value and an overflow decision. (c) Repeat for −22 + (−15), showing any carry out. (d) Extend the valid stored answer from part (b) to ten-bit two's complement and explain the extension rule.`,
        answer: `Positive 22 is 010110. Inverting gives one's-complement −22 = 101001; adding one gives two's-complement −22 = 101010. Six-bit two's complement has range −32 through +31.

Positive 9 is 001001. Addition gives 101010 + 001001 = 110011, with no carry out. The stored result is −32 + 16 + 2 + 1 = −13. The exact result −22 + 9 is −13 and is within range, so there is no signed overflow.

Positive 15 is 001111; invert and add one to obtain −15 = 110001. Then 101010 + 110001 = 1 011011. Discard the carry out when storing six bits, leaving 011011 = +27. The exact answer is −37, below −32, so signed overflow occurred. Two negative operands produced a positive stored result; the carry out alone is not the signed-overflow test.

The valid word 110011 from part (b) becomes 1111110011 in ten bits by repeating its sign bit four times. Its value remains −13: the ten-bit unsigned value is 1011, and 1011 − 1024 = −13. Zero extension would change its signed meaning.`,
        minutes: 15,
      },
      {
        key: 'computing-two-interpretations-overflow',
        skill: 'Separate carry out, unsigned overflow and signed overflow',
        question: `An eight-bit adder performs three additions: A: 01110110 + 00110101; B: 11101001 + 00110101; C: 10010110 + 11011100. For each, give the full sum and stored eight bits. Then interpret the operands and result (i) as unsigned and (ii) as two's complement. State independently whether each interpretation overflows, using exact denary arithmetic and ranges.`,
        answer: `Eight-bit unsigned range is 0 through 255; two's-complement range is −128 through +127. A full sum can have a ninth carry bit, but the stored word has eight bits.

A: 01110110 + 00110101 = 0 10101011; stored 10101011. Unsigned: 118 + 53 = 171, which fits, so no unsigned overflow. Signed: both operands are positive, so the exact answer is also +171, outside the signed range. The stored word decodes as 171 − 256 = −85: signed overflow without carry out.

B: 11101001 + 00110101 = 1 00011110; stored 00011110 = 30. Unsigned: 233 + 53 = 286, which exceeds 255, so unsigned overflow. Signed: the operands are −23 and +53, whose exact sum is +30. It fits and matches the stored word, so no signed overflow despite the carry out.

C: 10010110 + 11011100 = 1 01110010; stored 01110010 = 114. Unsigned: 150 + 220 = 370, so unsigned overflow. Signed: 150 − 256 = −106 and 220 − 256 = −36; their exact sum is −142, below −128. The positive stored result therefore indicates signed overflow as well. Each decision follows its own range and interpretation.`,
        minutes: 20,
      },
    ],
  },
  {
    key: 'computing-storage-encoding-workshop',
    title: 'Storage workshop: count codes, bytes and complete records',
    subjectKey: 'cambridge-9618-information-representation',
    unitKey: 'data-representation',
    order: 2,
    body: `# Storage workshop: count codes, bytes and complete records

## Learning outcomes
Choose a sufficient fixed-width character code, calculate encoded text storage, and convert capacities without confusing bits, bytes or prefix conventions. This workshop builds on storage magnitudes and character encoding. Use only the supplied storage model; a real file can include additional information. The tasks practise data-representation reasoning within this unit, rather than readiness for an entire examination or qualification.

## Study method
Draw a short accounting chain before calculating: symbols or code points, then encoded bits or bytes, then padding, then stated headers. Keep payload and complete-record totals on separate lines. Finally convert to the requested unit. This order makes a missing factor visible. A correct multiplication can still answer the wrong question if it counts the payload while the question asks for a complete stored record. State exclusions such as filesystem allocation or transmission overhead when the model excludes them.

## Worked example 1: preserve the quantity when changing units
A payload occupies 2,621,440 bytes. A KiB is 1024 bytes, so dividing by 1024 gives 2560 KiB. A MiB is 1024 × 1024 = 1,048,576 bytes, so the same payload is 2.5 MiB. A decimal MB is 1,000,000 bytes, so it is also 2.62144 MB. These are three descriptions of one quantity. The binary and decimal prefixes specify different unit sizes; neither calculation adds or removes data.

The payload contains 2,621,440 × 8 = 20,971,520 bits. Multiply by eight when moving from bytes to bits, because each byte contributes eight bit positions. Divide by eight when moving back. Use uppercase B for bytes and lowercase b for bits in this workshop. If a question states a different convention explicitly, follow its definition and write it beside the calculation. Leaving a unit off an intermediate line hides whether the operation is valid.

## Worked example 2: count codes before counting storage
A custom character repertoire contains 173 symbols and gives every symbol a distinct fixed-width code. Seven bits offer 128 patterns, too few; eight offer 256, enough. The minimum width is therefore eight bits, leaving 256 − 173 = 83 unused patterns. A tightly packed message of 350 such symbols occupies 350 × 8 = 2800 bits, or 350 bytes, before metadata. Unused patterns are spare possible codes; they do not require extra stored bytes for each message.

Now enlarge the repertoire to 430 symbols. Eight bits are insufficient and nine bits offer 512 patterns, leaving 82 unused. A message of 73 symbols uses 73 × 9 = 657 payload bits. Suppose the complete message is packed consecutively and padded only at its end to reach a whole byte. Eighty-two bytes hold only 656 bits, so allocate 83 bytes, or 664 bits, with seven padding bits. Round the final bit count upward; ordinary rounding to the nearest byte could lose information.

If the specified format instead puts each nine-bit code in a sixteen-bit slot, the same 73 symbols use 73 × 16 = 1168 bits, or 146 bytes. This is a different layout. Do not apply end padding independently to every symbol unless the format requires it. Neither layout is automatically UTF-16: this example describes a supplied custom code and storage rule. A code's minimum information width and a format's allocated space answer different questions.

## Worked example 3: use supplied encoding lengths
A Unicode code point identifies an item in the Unicode repertoire; an encoding determines its code units and stored bytes. UTF-8 uses one through four bytes per code point. ASCII-range code points use one UTF-8 byte, but other code points may need more. A displayed symbol can contain multiple code points, so visible length, code-point count and byte count are separate quantities. No guessed universal bytes-per-character multiplier can replace the specified encoding information.

Suppose a UTF-8 message contains eleven code points of one byte each, four of two bytes, three of three bytes and one of four bytes. It contains 11 + 4 + 3 + 1 = 19 code points. Its payload uses 11 × 1 + 4 × 2 + 3 × 3 + 1 × 4 = 32 bytes. We cannot infer an exact count of displayed symbols from those length groups alone. We can infer the bytes because every group's encoding length is supplied.

ASCII itself has 128 seven-bit code values. When a problem stores one ASCII-range character in each full byte, count one byte per character, even though the code value needs seven bits. A format that explicitly packs seven-bit values needs a different calculation. Likewise, do not call every eight-bit mapping extended ASCII as if it were one agreed table: code pages can map the same byte differently. Correct decoding needs the agreed encoding as well as the bytes.

## Worked example 4: include the header before testing capacity
Put the previous 32-byte UTF-8 payload into a record with a twelve-byte header. One complete record occupies 44 bytes. Storing 2400 records therefore requires 2400 × 44 = 105,600 bytes, equal to 105.6 kB or 103.125 KiB. Multiplying only the payload would omit a header repeated for every record. The storage model here excludes all other overhead; its exact answer is conditional on that model.

A 128 KiB area contains 131,072 bytes. To find the number of complete 44-byte records, divide and round down: 2978 records use 131,032 bytes, leaving 40 bytes. One more record would require 44 bytes, so it does not fit. Capacity questions about complete records round downward, while questions allocating enough whole bytes for bits round upward. Identify what must be complete before choosing a rounding direction.

## Self-checks with answers
1. Express 768 KiB in bytes and decimal MB.

Answer: 768 × 1024 = 786,432 bytes; divide by 1,000,000 to get 0.786432 MB.

2. A fixed-width repertoire contains 257 symbols. Give its minimum width and unused patterns.

Answer: Eight bits offer only 256 codes; nine offer 512. Use nine bits and leave 512 − 257 = 255 patterns unused.

3. Count UTF-8 payload bytes for five one-byte, three two-byte and two four-byte code points.

Answer: 5 × 1 + 3 × 2 + 2 × 4 = 19 bytes. The ten code points do not imply ten stored bytes.

## Common mistakes and repair
If the answer is eight times too large, revisit bits versus bytes. If it differs slightly, check decimal versus binary prefixes. If record capacity looks too generous, account for every stated header and any padding. For an ideal transfer, first express the complete data size in bits: 17,280,000 bits at 9.6 Mb/s take 17,280,000 ÷ 9,600,000 = 1.8 seconds. That payload is 2,160,000 bytes, or 2.16 MB. This model assumes the stated rate throughout and excludes extra transfer overhead.

## Review your reasoning
Label each line with a unit, give the exact count before rounding, and explain why the selected rounding preserves the requirement. When information is insufficient, name the missing encoding or layout rule. This is stronger reasoning than silently assuming a storage rule from the appearance of the text.`,
    questions: [
      {
        key: 'computing-ascii-record-capacity',
        skill: 'Calculate complete-record storage with explicit prefix conventions',
        question: `A log contains 500 records. Each record has a 14-byte header and 47 ASCII-range characters stored one per byte. There are no terminators, padding, compression or other overheads in this model. (a) Find one record's size and the total in bytes, decimal kB and KiB. (b) Find the maximum number of complete records that fit in 64 KiB and the unused bytes. (c) Explain why using seven bits per character would not follow the stated format.`,
        answer: `Each record contains 14 + 47 × 1 = 61 bytes. Five hundred records occupy 500 × 61 = 30,500 bytes. Decimal kB uses 1000 bytes, giving 30.5 kB. KiB uses 1024 bytes, giving 30,500 ÷ 1024 = 29.78515625 KiB.

The capacity is 64 × 1024 = 65,536 bytes. The maximum complete-record count is floor(65,536 ÷ 61) = 1074. Check: 1074 × 61 = 65,514 bytes, leaving 22 bytes. A further record would require 61 bytes, and 1075 × 61 = 65,575 exceeds the capacity. The 22-byte remainder cannot hold a complete record.

ASCII has seven-bit code values, but this format stores each character in a full byte. Counting 47 × 7 bits would describe a different packed layout and undercount the specified storage. The header is repeated in every record and must also be included.`,
        minutes: 12,
      },
      {
        key: 'computing-fixed-code-padding',
        skill: 'Distinguish minimum code width from packed and allocated storage',
        question: `A custom repertoire has 530 symbols, each assigned a unique fixed-width code. (a) Find the minimum code width and number of unused patterns. (b) A message has 85 symbols. The codes are packed consecutively, then padded only at the end to a whole number of bytes. Find payload bits, allocated bytes and padding bits. (c) A second format allocates a sixteen-bit slot to each code. Find its bytes and the increase over the packed message. (d) Add a nine-byte header to the packed message and state the complete record size. Explain both rounding choices.`,
        answer: `Nine bits offer 512 patterns, fewer than 530. Ten bits offer 1024, so ten is the minimum width. There are 1024 − 530 = 494 unused code patterns.

The 85 codes contain 85 × 10 = 850 payload bits. Since 106 bytes hold only 848 bits, the packed message needs 107 bytes, or 856 bits. Its end padding is 856 − 850 = 6 bits. The byte count rounds upward because every payload bit must fit; rounding down would omit two payload bits.

The second format uses 85 × 16 = 1360 bits = 170 bytes. This is 170 − 107 = 63 bytes more than the packed message. It pads each code's slot individually rather than padding the combined message only once. The minimum ten-bit code width does not force either physical layout.

The packed record is 107 + 9 = 116 bytes including its header. The header adds whole bytes after the packed payload has been allocated. By contrast, a question asking how many complete records fit in a capacity would round the record count downward. These results describe the supplied custom formats; they do not assume a Unicode encoding.`,
        minutes: 14,
      },
      {
        key: 'computing-utf8-transfer-accounting',
        skill: 'Combine variable encoding lengths, headers, storage units and ideal transfer time',
        question: `Each of 3600 records contains a UTF-8 payload with 28 one-byte, seven two-byte, four three-byte and two four-byte code points, followed by no terminator. Each record also has an 18-byte header. Ignore all further storage and transmission overheads. (a) Find code points and payload bytes per record. (b) Find complete-record bytes and the complete batch size in bytes, decimal MB and KiB. (c) Find the ideal transfer time at 3.2 Mb/s, where M means 1,000,000. (d) Explain why the supplied data does not determine the number of displayed symbols.`,
        answer: `The payload has 28 + 7 + 4 + 2 = 41 code points. Its byte count is 28 × 1 + 7 × 2 + 4 × 3 + 2 × 4 = 28 + 14 + 12 + 8 = 62 bytes. Using 41 bytes would incorrectly assume one byte for every code point.

One complete record occupies 62 + 18 = 80 bytes. The batch occupies 3600 × 80 = 288,000 bytes. This is 288,000 ÷ 1,000,000 = 0.288 MB or 288,000 ÷ 1024 = 281.25 KiB. Headers are included once per record.

Convert the complete batch to bits: 288,000 × 8 = 2,304,000 bits. The stated rate is 3,200,000 bits per second, so ideal time = 2,304,000 ÷ 3,200,000 = 0.72 seconds. This is exact for the supplied constant-rate model and excluded overheads, not a guarantee of real network performance.

Code-point count and visible-symbol count need not coincide: a displayed symbol may be formed from multiple code points. The supplied groups specify encoding lengths, enough to count bytes, but do not specify how those code points combine for display. Therefore 41 is a justified code-point count, while an exact displayed-symbol count cannot be inferred.`,
        minutes: 18,
      },
    ],
  },
];
