// Cambridge 9618 Computer Science chapter 1 (units 1.1 to 1.3) was the only chapter without an
// exam-practice lesson. Add one per unit (Paper 1 style questions with mark schemes and examiner
// points), four worked questions and three flashcards. Every calculation was recomputed.
const P = 'focused-international-v1-unit-cambridge-9618-information-representation-';
const unit = (slug, ord, name, topic, lesson, questions, cards) => ({ id: P + slug, ord, slug, name, lessonTitle: `Exam practice: ${topic}`, lesson, questions, cards });

export const CS_9618_CHAPTER1_EXAM_PRACTICE_PACK = {
    subjectId: 'focused-international-v1-subject-cambridge-9618-information-representation',
    idPrefix: 'focused-9618-exam-ch1',
    // After the unit's teaching lessons, like the chapter 2 to 20 exam-practice lessons.
    lessonSortOrder: 20000,
    summary: 'Cambridge 9618 Computer Science chapter 1 units had no exam-practice lesson. Add one per unit with mark schemes, four worked questions and three flashcards.',
    units: [
        unit('data-representation', 1, '1.1 Data representation', 'data representation', `# Exam practice: data representation

## Worked example 1 — binary addition and overflow [4 marks]
Add the 8-bit unsigned binary numbers 01101110 and 01011010. Then explain what happens if the same bit patterns are treated as two's complement.

Worked solution
- 01101110 = 110 and 01011010 = 90 [1]
- Sum = 11001000 (200) [1]
- As unsigned integers the answer 200 is correct, because 8 bits hold 0 to 255 [1]
- In two's complement, 8 bits hold −128 to +127. Two positive numbers give a pattern starting with 1, which reads as −56: an overflow error [1]

## Worked example 2 — negative numbers [3 marks]
Show how −20 and −15 are added in 8-bit two's complement.

Worked solution
- −20 = 11101100 and −15 = 11110001 [1]
- Adding gives 1 11011101; the carry out of the 8th bit is discarded [1]
- 11011101 = −128 + 64 + 16 + 8 + 4 + 1 = −35, which is correct [1]

## Examiner points
- Show the conversion method (place values or repeated division), not only the answer.
- Hexadecimal is used because it is shorter and easier for people to read than binary, and converts directly (one hex digit per 4 bits); the computer still stores binary.
- In two's complement the most significant bit has a negative place value (−128 for 8 bits).
- Know where BCD is used: anywhere each denary digit is displayed or must be exact, such as calculators and money.`, [
            ['Add 01101110 and 01011010 as unsigned 8-bit binary.', '110 + 90 = 200 = 11001000. No overflow for unsigned 8-bit numbers (maximum 255).'],
            ['Why does adding 01101110 and 01011010 cause an error in 8-bit two\'s complement?', 'The sum 11001000 starts with 1, so it reads as −56, but two positive numbers cannot make a negative. The true answer 200 is above the maximum of +127: overflow.'],
            ['Convert hexadecimal A3 to binary and to denary.', 'A = 1010, 3 = 0011, so 10100011. Denary: 10 × 16 + 3 = 163.'],
            ['What is the largest denary value that can be stored in 8-bit two\'s complement and in 8-bit unsigned binary?', 'Two\'s complement: +127 (01111111). Unsigned: 255 (11111111).'],
        ], [
            ['Overflow', 'The result of a calculation is too large for the number of bits available.'],
            ['Most significant bit in two\'s complement', 'Has a negative place value (−128 in 8 bits); 1 means the number is negative.'],
            ['Why hexadecimal is used', 'Shorter and easier to read and debug than binary; each hex digit maps to exactly four bits.'],
        ]),
        unit('multimedia', 2, '1.2 Multimedia: graphics and sound', 'graphics and sound', `# Exam practice: graphics and sound

## Worked example 1 — image file size [4 marks]
An image is 1024 × 768 pixels with a colour depth of 16 bits. Calculate its size in KiB and state one way to reduce it without compression.

Worked solution
- Number of pixels = 1024 × 768 = 786 432 [1]
- Bits = 786 432 × 16 = 12 582 912 [1]
- Bytes = 1 572 864; ÷ 1024 = 1536 KiB [1]
- Reduce the resolution (fewer pixels) or the colour depth (fewer bits per pixel) [1]

## Worked example 2 — sound file size [3 marks]
A 3-minute mono recording uses a sampling rate of 22 050 Hz and an 8-bit sample resolution. Calculate its size in kB (1 kB = 1000 bytes).

Worked solution
- Samples = 3 × 60 × 22 050 = 3 969 000 [1]
- Bits = 3 969 000 × 8; bytes = 3 969 000 [1]
- Size = 3969 kB [1]

## Examiner points
- Always multiply by the number of channels for stereo.
- Resolution is the number of pixels (width × height), not the size of the image on screen.
- Image resolution versus screen resolution: an image with more pixels than the screen is shown scaled down.
- For vector graphics, describe the drawing list: each object with properties such as coordinates, line colour, line width and fill colour.`, [
            ['Calculate the size in KiB of a 1024 × 768 image with 16-bit colour depth.', '1024 × 768 × 16 = 12 582 912 bits = 1 572 864 bytes = 1536 KiB.'],
            ['Calculate the size in kB of a 3-minute mono recording at 22 050 Hz with 8-bit resolution.', '180 × 22 050 × 8 = 31 752 000 bits = 3 969 000 bytes = 3969 kB.'],
            ['How many colours can a 24-bit colour depth represent?', '2²⁴ = 16 777 216 colours.'],
            ['Explain how increasing sample resolution affects a sound recording.', 'Each sample is stored with more bits, so the amplitude is recorded more precisely (less quantisation error, better quality), but the file is larger.'],
        ], [
            ['Colour depth', 'The number of bits used to store the colour of each pixel; n bits give 2ⁿ colours.'],
            ['Sampling rate', 'The number of samples of the sound wave taken per second (Hz).'],
            ['Sound file size', 'Sampling rate × sample resolution × duration × channels (bits).'],
        ]),
        unit('compression', 3, '1.3 Compression', 'compression', `# Exam practice: compression

## Worked example 1 — run-length encoding of an image row [4 marks]
A row of a black and white image is WWWWWWWWBBBWWWW. Show the row compressed with run-length encoding and comment on the saving.

Worked solution
- Runs: 8 white, 3 black, 4 white [1]
- Encoded as W8 B3 W4 (or 8W 3B 4W) [1]
- 15 symbols become 6 symbols [1]
- The saving is large because the row contains long runs of the same colour; a row with many single pixels would not compress well [1]

## Worked example 2 — choosing a method [4 marks]
A photographer wants to email high-quality photographs, and a programmer wants to send source code. Recommend a compression method for each and justify it.

Worked solution
- Photographs: lossy compression (for example JPEG) [1], because it removes detail the eye barely notices and greatly reduces file size [1]
- Source code: lossless compression [1], because every character must be restored exactly or the program will not work [1]

## Examiner points
- Lossless methods: RLE, and dictionary or Huffman-style coding for text. Lossy methods reduce colour depth or resolution, remove sounds people cannot hear, or use perceptual coding.
- Say why compression is needed in the scenario: faster transfer, less bandwidth, less storage.
- RLE works well for images with large areas of the same colour, and poorly for photographs.`, [
            ['Compress WWWWWWWWBBBWWWW using run-length encoding.', 'W8 B3 W4: eight white, three black, four white (15 symbols become 6).'],
            ['Recommend a compression method for photographs to be emailed, with a reason.', 'Lossy (for example JPEG): it removes fine detail people barely notice, giving a much smaller file that is quicker to send.'],
            ['Why would run-length encoding work poorly for a photograph?', 'Neighbouring pixels in a photograph usually differ slightly, so there are few long runs of identical values; each pixel would need its own count, and the file may get larger.'],
            ['Name two techniques used in lossy compression of images.', 'Reducing the colour depth; reducing the resolution; grouping similar colours into blocks and storing one value for each block.'],
        ], [
            ['Run-length encoding', 'Replaces a run of identical values with one copy of the value and a count.'],
            ['Lossy compression', 'Permanently removes some data; the original cannot be rebuilt exactly.'],
            ['Lossless compression', 'Reduces file size so the original can be rebuilt exactly.'],
        ]),
    ],
};
