// Original FocusED teaching and exercises. Cambridge sources establish scope;
// no examination questions or mark schemes are reproduced or adapted here.
import { CAMBRIDGE_COMPUTER_SCIENCE_LATER_UNITS } from './cambridge-computer-science-full.mjs';
const q = (question, answer) => ({ question, answer });
const card = (front, back) => ({ front, back });
const lesson = (key, title, body) => ({ key, title, body });

const representation = {
  key: 'data-representation', name: '1.1 Data representation', order: 1,
  topics: ['9618 1.1: binary and decimal magnitudes', '9618 1.1: number bases, BCD, signed integers and overflow', '9618 1.1: character sets and internal representation'],
  lessons: [
    lesson('number-systems', 'Binary, hexadecimal, BCD and signed arithmetic', `# Binary, hexadecimal, BCD and signed arithmetic

## Learning outcomes
Convert positive integers between denary, binary and hexadecimal; distinguish a positional number from BCD; represent negative integers using one's and two's complement; calculate within a stated word length and identify overflow. You need place value and ordinary integer addition. Keep the base and the number of available bits beside every calculation.

## Place value makes the conversion
A bit has two possible values. An unsigned eight-bit word has weights 128, 64, 32, 16, 8, 4, 2 and 1 from left to right. Its value is the sum of the weights whose bits are 1. Thus 10110110 in binary means 128 + 32 + 16 + 4 + 2 = 182 in denary. The leading zero of a fixed-width word still occupies storage even though it contributes no value. An unsigned n-bit word represents integers from 0 to 2^n − 1; there are 2^n distinct patterns, not 2^n as its largest value.

To convert 182 back, take the largest available weight that does not exceed the remainder. Subtract 128 to leave 54, skip 64, subtract 32 to leave 22, subtract 16 to leave 6, skip 8, then subtract 4 and 2. The selected weights reconstruct 10110110. Alternatively repeatedly divide by 2 and read the remainders from last to first. Either method needs an independent conversion back to denary.

Hexadecimal uses sixteen digit values: 0–9 and A–F, where A means ten and F means fifteen. Each hexadecimal digit corresponds to exactly four bits. Split 10110110 into 1011 and 0110 to obtain B6. Its denary value is 11 × 16 + 6 = 182. For 2D9, calculate 2 × 256 + 13 × 16 + 9 = 729. To convert the same value to binary, use 0010 1101 1001. Group from the right and pad only the leftmost group when needed. Hexadecimal makes long bit patterns easier for people to inspect in memory dumps and colour values; the machine still stores bits.

## BCD is a code for decimal digits
Binary Coded Decimal encodes each decimal digit separately with four bits. Decimal 59 becomes 0101 1001: the first group encodes 5 and the second encodes 9. Treating the combined pattern as an ordinary unsigned binary integer instead produces 89, a different interpretation. Patterns 1010 through 1111 are not valid decimal digits in standard four-bit BCD. Decimal displays and decimal-oriented accounting systems can use BCD where preserving separate decimal digits is useful. It generally uses more bits than a compact binary representation. For example, 99 fits into seven unsigned binary bits but requires eight BCD bits. Do not perform ordinary binary addition on a whole BCD word and assume the result remains valid BCD.

## Representing a sign
The interpretation must be stated before reading a word. In one's complement, negate a positive fixed-width word by inverting each bit. With eight bits, +13 is 00001101 and −13 is 11110010. This representation has two zeros: 00000000 and 11111111. Its eight-bit range is −127 through +127.

In two's complement, invert and add 1 to negate a representable value. Eight-bit −13 is therefore 11110011. A useful direct interpretation gives the leftmost bit weight −128 and the remaining weights +64 through +1. Then 11110011 means −128 + 64 + 32 + 16 + 2 + 1 = −13. Its range is −128 through +127 and it has one zero. The leftmost bit is not a separate sign flag with a seven-bit magnitude. If you enlarge a two's-complement word, repeat its sign bit on the left: 11110011 becomes 11111111 11110011 at sixteen bits. Padding this negative word with zeros changes its value.

## Worked example 1: addition and subtraction
Calculate 37 − 52 with eight-bit two's complement. Positive 37 is 00100101. Positive 52 is 00110100, so −52 is 11001100 after inversion and addition of 1. Add 00100101 + 11001100 = 11110001. Decode it with the negative leftmost weight or negate it to find magnitude 15. The result is −15. The sign and denary arithmetic agree. Subtraction is addition of the negative operand; do not subtract the strings as though each bit were an independent decimal digit.

## Worked example 2: overflow depends on interpretation
Add 100 and 40 with eight-bit two's complement: 01100100 + 00101000 = 10001100. The real answer 140 exceeds +127; decoding the stored pattern gives −116, so signed overflow occurred. Two positive operands produced a negative result. Conversely, 11111111 + 00000001 produces a carry out and the stored word 00000000. As signed two's complement, this is −1 + 1 = 0 with no signed overflow. As unsigned arithmetic, 255 + 1 exceeds 255 and does overflow. A carry out alone does not diagnose signed overflow.

## Self-checks with answers
1. Convert hexadecimal 3C to denary and eight-bit binary.
Answer: 3 × 16 + 12 = 60; 00111100.
2. Encode decimal 42 as BCD and as eight-bit unsigned binary.
Answer: BCD 0100 0010; ordinary binary 00101010.
3. Interpret 11101010 as eight-bit two's complement.
Answer: −128 + 64 + 32 + 8 + 2 = −22.

## Common mistakes
State the word length, keep leading bits during arithmetic, and give the requested representation. Do not interpret BCD as one binary integer, mistake a two's-complement sign bit for sign-and-magnitude, or discard overflow merely because the final pattern fits in eight written positions.`),
    lesson('magnitudes-characters', 'Storage magnitudes and character encoding', `# Storage magnitudes and character encoding

## Learning outcomes
Use binary and decimal storage prefixes correctly, calculate capacity with explicit units, and distinguish a character, a code point and an encoded byte sequence. Connect the number of available bit patterns to the number of distinct symbols a character set can represent. No particular character-code table needs to be memorised for this lesson; any exercise requiring a code supplies it.

## Bits, bytes and prefixes
A bit is a binary digit. A byte normally contains eight bits, so converting a number of bits into bytes requires division by 8. A lowercase b means bits and an uppercase B means bytes in the notation used here. A stated transfer rate of 24 Mb/s means 24 million bits per second, not 24 million bytes per second. Always write the unit at each step; silent changes from bits to bytes create answers eight times too large or too small.

Decimal prefixes increase by powers of 1000: kB is 1000 bytes, MB is 1000^2 bytes, GB is 1000^3 bytes and TB is 1000^4 bytes. Binary prefixes increase by powers of 1024: KiB is 1024 bytes, MiB is 1024^2 bytes, GiB is 1024^3 bytes and TiB is 1024^4 bytes. The words kibi, mebi, gibi and tebi identify the binary sequence. Do not silently interpret MB as MiB. If an examination uses a particular convention, follow the stated convention and show it in your working.

## Worked example 1: the same bytes with different units
A file occupies 6,291,456 bytes. Divide by 1,048,576 to obtain exactly 6 MiB. Divide by 1,000,000 to obtain 6.291456 MB. The file did not change; the measuring unit changed. A device advertised as 32 GB contains 32,000,000,000 nominal bytes, which is about 29.8023 GiB before filesystem overhead. This arithmetic explains a unit difference; it does not by itself explain every reduction in usable device capacity.

A raw payload contains 7,200,000 bits. Dividing by 8 gives 900,000 bytes, or 900 kB. Dividing the original bit count by 1000 without first converting bits would give 7200 kb, a correct value in kilobits but an incorrect answer if labelled kB. For a simple ideal transfer calculation, time equals data size in bits divided by rate in bits per second. Real transfers can take longer because of protocol overhead, contention and varying throughput. State that a calculation ignores these factors rather than predicting an exact real download time.

## A character needs an agreed mapping
A character set assigns numerical identifiers to a repertoire of characters. The bit pattern has meaning only when both sides agree which mapping and encoding are being used. ASCII is a seven-bit code with 128 possible values, covering basic Latin letters, digits, punctuation and control characters. Eight-bit extensions can provide up to 256 values but there is no single universal extended-ASCII table: different code pages assign some byte values to different symbols. A byte read with the wrong code page can therefore display the wrong character even when no stored bit changed.

Unicode provides a much broader, shared repertoire and assigns code points to characters. UTF-8 and UTF-16 are encodings that turn those code points into code units and ultimately bytes. Unicode is not synonymous with a fixed sixteen-bit storage unit for every character. UTF-8 uses one through four bytes per code point; ASCII-range characters use one byte in UTF-8. A visible symbol may also consist of several code points, such as a letter followed by a combining accent. Consequently a screen character count does not always equal either a code-point count or a byte count. These distinctions matter when estimating storage or enforcing length limits.

## Worked example 2: encode and decode using supplied codes
Suppose an exercise supplies A = decimal 65, B = 66 and ! = 33 in its ASCII table. Convert each code independently to seven-bit binary: A is 1000001, B is 1000010 and ! is 0100001. In byte-aligned storage these become 01000001 01000010 00100001. The leading padding bit does not create another character. If each is stored as a full byte, the three-character string occupies three bytes, ignoring headers, terminators and other metadata. A problem that explicitly says tightly packed seven-bit codes instead requires 21 bits; use the storage model actually specified.

Now suppose a UTF-8 string contains ten supplied ASCII-range code points and two supplied code points that each encode into three bytes. Its payload uses 10 × 1 + 2 × 3 = 16 bytes. Multiplying the twelve code points by a universal two-byte assumption would give 24 bytes and is unjustified. If the actual encoding lengths are not given and you do not know the code points, a precise byte count cannot be inferred from the visible text alone.

## Choose sufficient distinct codes
If every symbol uses a fixed n-bit code, at most 2^n distinct codes exist. A set containing 90 symbols needs at least seven bits because 2^6 = 64 is insufficient and 2^7 = 128 is enough. Six spare codes do not result: there are 128 − 90 = 38 unused patterns. This is a capacity argument, not a claim that all real encodings are fixed-width.

## Self-checks with answers
1. Express 2 MiB in bytes and decimal MB.
Answer: 2 × 1,048,576 = 2,097,152 bytes = 2.097152 MB.
2. A custom fixed-width character set contains 300 symbols. What is the minimum code width?
Answer: Nine bits, because 256 is too few and 512 is sufficient.
3. Why can a byte sequence display different text in two applications?
Answer: They may decode it using different character encodings or code pages. Check the declared encoding before assuming data corruption.

## Common mistakes
Do not mix binary and decimal prefixes in one calculation, label bits as bytes, or assume every Unicode character occupies two bytes. State whether headers and padding are included. Learn conversion and interpretation methods rather than memorising isolated character codes.`),
  ],
  questions: [
    q('Convert 11010110₂ to denary and hexadecimal. Show the weights used.', '128 + 64 + 16 + 4 + 2 = 214. Grouping 1101 0110 gives D6₁₆: D represents thirteen and 6 represents six, so 13 × 16 + 6 = 214 checks the conversion.'),
    q('Convert 685₁₀ to hexadecimal and then to a twelve-bit binary word.', '685 = 2 × 256 + 10 × 16 + 13, so 2AD₁₆. Four bits per digit gives 0010 1010 1101.'),
    q('Encode 73₁₀ as BCD and unsigned eight-bit binary. Explain the difference.', 'BCD: 0111 0011, encoding digits 7 and 3 separately. Ordinary binary: 01001001, because 64 + 8 + 1 = 73. They use different meanings for the stored bits.'),
    q('Represent −26 using eight-bit one’s complement and two’s complement.', '+26 = 00011010. Invert to get one’s complement 11100101; add 1 to obtain two’s complement 11100110.'),
    q('Evaluate 45 − 61 using eight-bit two’s complement and verify the signed result.', '+45 = 00101101; +61 = 00111101, so −61 = 11000011. Sum = 11110000, which is −128 + 64 + 32 + 16 = −16. Both input and result fit the signed range.'),
    q('An eight-bit two’s-complement adder stores 10100000 after adding 90 and 70. Explain what went wrong.', '01011010 + 01000110 = 10100000. The exact sum 160 exceeds +127. Two positive operands produced a negative stored interpretation, −96: signed overflow. The stored word is not a valid representation of the exact result.'),
    q('A payload contains 5 MiB. Give its exact byte count and decimal MB value.', '5 × 1,048,576 = 5,242,880 bytes. Divide by 1,000,000 to obtain 5.24288 MB.'),
    q('A code set needs 190 fixed-width codes. Find the minimum bit width. Then calculate a UTF-8 payload with six one-byte and four three-byte code points.', 'Seven bits provide only 128 patterns; eight provide 256, so eight bits are required. The stated UTF-8 payload uses 6 × 1 + 4 × 3 = 18 bytes, ignoring metadata. The fixed-width code-set calculation does not determine UTF-8 lengths.'),
  ],
  flashcards: [card('Unsigned n-bit integer range?', '0 through 2^n − 1.'), card('Two’s-complement n-bit integer range?', '−2^(n−1) through 2^(n−1) − 1.'), card('How is BCD different from binary place value?', 'BCD assigns four bits to each decimal digit; the complete word is not interpreted as one unsigned binary integer.'), card('1 MiB versus 1 MB?', '1,048,576 bytes versus 1,000,000 bytes.'), card('Code point versus encoded bytes?', 'A code point identifies a character in Unicode; an encoding such as UTF-8 determines its stored byte sequence.')],
};

const multimedia = {
  key: 'multimedia', name: '1.2 Multimedia: graphics and sound', order: 2,
  topics: ['9618 1.2: bitmap and vector representation', '9618 1.2: image quality and storage calculations', '9618 1.2: sampled sound and storage calculations'],
  lessons: [
    lesson('graphics', 'Bitmap pixels, vector objects and image storage', `# Bitmap pixels, vector objects and image storage

## Learning outcomes
Explain how a bitmap stores pixels and a vector stores drawing objects; calculate uncompressed bitmap payloads; predict the effects of changing dimensions and colour depth; justify a representation for a particular use. Before starting, review bits-to-bytes conversion and powers of two. This lesson estimates raw storage; compressed image files need additional information.

## A bitmap is a grid of samples
A bitmap divides an image into rows and columns of picture elements called pixels. Each pixel's stored code describes its colour, either directly or through a palette defined for that image. The image dimensions give the number of pixels horizontally and vertically. A 640 × 480 bitmap contains 307,200 pixels. This image resolution is distinct from the display's screen resolution: viewing it on a 1920 × 1080 screen does not automatically create extra original image detail.

Colour depth is the number of bits allocated to describe one pixel's colour in the stated model. With depth d bits, at most 2^d distinct codes are possible. One bit offers two codes; eight bits offer 256; twenty-four bits offer 16,777,216. In a simple twenty-four-bit RGB model, eight bits represent each of red, green and blue. An indexed eight-bit image instead uses the byte as a palette index. A twenty-four-bit image is not necessarily stored in a twenty-four-byte pixel, and bits per pixel should not be confused with bits for one colour channel.

The file header contains information needed to interpret the pixel data, such as dimensions, format and possibly palette or other metadata. The exact contents depend on the format. Unless a question specifies otherwise, width × height × bits per pixel estimates only the raw pixel payload. Real formats may also contain row padding, headers, transparency channels, colour profiles or compression. Do not call the simple formula the exact size of every PNG, JPEG or bitmap file.

## Worked example 1: size with explicit assumptions
A bitmap has 800 × 600 pixels at twelve bits per pixel. Ignoring headers, padding and compression, its payload is 800 × 600 × 12 = 5,760,000 bits. Divide by 8 to obtain 720,000 bytes. This is 720 kB or 0.72 MB using decimal units. In binary units it is 703.125 KiB. The answer must identify its unit convention; rounding 720,000 bytes to 720 KiB would change the quantity.

If both dimensions double while depth remains twelve bits, the pixel count increases by 2 × 2 = 4. The payload becomes 2,880,000 bytes. Doubling both dimensions does not merely double the file size. If the original depth changes from twelve to twenty-four bits while dimensions stay unchanged, the payload doubles to 1,440,000 bytes. These ratios apply to the uncompressed model; a compressed file may respond differently because compression depends on the image data.

## Quality is tied to the source
More sampled pixels can record finer spatial detail when the source and capture process provide that detail. Enlarging an existing bitmap with interpolation estimates new pixel values from old samples; it cannot recover detail that was never captured. Lower colour depth can introduce banding in smooth gradients or force several source colours to share one available code. Increasing a low-depth image's storage depth later does not recover the colours already discarded.

For a photograph, a bitmap naturally stores the many local colour variations captured by a sensor. A small bitmap enlarged greatly can look blocky because its original grid becomes apparent. The practical viewing result also depends on display size, viewing distance and interpolation. Explain these conditions rather than asserting that every bitmap always looks poor or that more pixels always make a visibly better image.

## A vector is a drawing description
A vector graphic stores objects and their properties in a drawing list. A circle might be represented by its centre coordinates, radius, fill colour and outline style. A line needs endpoints and stroke properties. The order of objects matters because later objects can cover earlier ones. Rendering software interprets these descriptions and rasterises them into pixels for the output device.

Because the original description uses geometry, a vector logo can be redrawn at a larger size without enlarging a fixed source pixel grid. The rendered screen still consists of pixels; the advantage is that the software can recalculate those pixels from the object description. A vector file is not guaranteed to be smaller: a very complex drawing containing many objects can be large, and some vector formats embed bitmap photographs.

## Worked example 2: justify a representation
A school needs a simple crest for a small app icon and a large printed banner. Keep the original crest as vector objects so that outlines, colours and scale remain editable, then export suitable bitmap versions for interfaces that require them. For a detailed photograph of the science laboratory, a bitmap represents the captured colour samples naturally. Tracing every visible detail as geometric objects would be complicated and may lose photographic detail. The choice depends on the task, not on a claim that one format is universally superior.

## Self-checks with answers
1. Estimate the raw payload of 320 × 200 pixels at eight bits per pixel.
Answer: 64,000 bytes, ignoring metadata and compression.
2. How many codes does a five-bit colour depth permit?
Answer: 2^5 = 32; whether all codes are used depends on the image format.
3. What changes when a vector circle is enlarged?
Answer: Its geometry is scaled and rasterised again for output; the source need not become a larger stored pixel grid.

## Common mistakes
Keep screen and image resolution separate. Multiply both image dimensions, divide bits by 8, and state exclusions. Avoid saying that vector graphics have infinite physical resolution or that changing a bitmap's dimensions restores lost detail.`),
    lesson('sampled-sound', 'Sampled sound: rate, resolution and file size', `# Sampled sound: rate, resolution and file size

## Learning outcomes
Describe analogue-to-digital sampling, separate sampling rate from sampling resolution, calculate an uncompressed audio payload and justify a recording choice. You need seconds, multiplication and bits-to-bytes conversion. The calculations here describe fixed-rate uncompressed PCM-style samples; compressed audio requires its actual bit rate or codec information.

## From a continuous signal to discrete values
A microphone produces an electrical signal whose changing amplitude corresponds to sound pressure. In an analogue representation, amplitude and time vary continuously. A digital recording stores discrete numbers. Sampling measures the signal at regularly spaced instants. Quantisation then maps a measured amplitude to one of the available numerical levels. A stored sample is an amplitude measurement, not a complete sound wave or a frequency value.

Sampling rate gives the number of sample measurements per second per channel and is measured in hertz. A rate of 24,000 Hz means 24,000 measurements every second for each channel. The interval between samples is 1/24,000 second. Doubling the rate halves the interval and doubles the number of samples in a recording of the same duration. It does not double the number of amplitude levels available to each sample.

Sampling resolution, or bit depth, gives the bits used for one sample in one channel. A b-bit sample can represent 2^b numerical codes. Eight bits offer 256 codes; sixteen bits offer 65,536. Greater resolution can represent smaller amplitude differences across a comparable input range, reducing quantisation error. It does not by itself produce more measurements per second. Distinguish the horizontal spacing of samples from the vertical spacing of quantisation levels when drawing a diagram.

## Channels and duration matter too
Mono stores one sample stream. Stereo normally stores two, so otherwise identical stereo raw audio requires twice the payload of mono. Duration must be expressed in seconds when using samples per second. A three-minute recording lasts 180 seconds, not 3. A long recording can require a large file even if the bit depth and sampling rate are modest.

The raw payload in bits is sampling rate × duration × bits per sample × channels. Divide by 8 for bytes. State whether headers and other metadata are ignored. Some software stores samples in containers wider than their nominal resolution; use the storage layout given in the question rather than assuming the formula describes every file format exactly.

## Worked example 1: complete storage calculation
A 45-second mono recording uses 24,000 samples per second and sixteen bits per sample. The sample count is 24,000 × 45 = 1,080,000. Its payload is 1,080,000 × 16 = 17,280,000 bits, which is 2,160,000 bytes or 2.16 MB in decimal units. Stereo with the same duration and sample format would need 4,320,000 bytes. Keeping mono but halving the rate to 12,000 samples per second would halve the original payload to 1,080,000 bytes.

The 24 kHz, sixteen-bit mono stream has a raw bit rate of 384,000 bits per second because 24,000 × 16 × 1 = 384,000. Multiplying by 45 seconds and dividing by 8 reproduces the file size. This is an independent calculation using rate and duration. Do not confuse 384 kb/s with 384 kB/s, or compare a compressed delivery bit rate directly to a sample rate without considering bits and channels.

## Quality and limitations
A higher sampling rate permits finer time sampling and can represent higher frequencies when the recording is appropriately filtered. A signal must be limited below half the sampling rate to avoid aliasing in an ideal sampling model; a real recorder uses an anti-aliasing filter with a transition region. If higher-frequency components are sampled too slowly, they can appear as false lower frequencies. Once aliasing is recorded, simply increasing the stored rate cannot reliably recover the original waveform.

Increasing bit depth gives more amplitude levels and can reduce quantisation noise, provided the microphone, converter and input signal support the improvement. It cannot repair clipping caused by a signal exceeding the recorder's input range. Increasing sample rate or bit depth after a poor recording creates a larger representation of existing information, rather than automatically recreating missing detail. Noise in the room and microphone placement may matter more than changing a numerical setting.

## Worked example 2: choose settings for a purpose
A teacher records spoken revision notes intended for quick mobile download. Mono may be sufficient because spatial stereo information is not needed. Select a sampling rate adequate for the desired speech bandwidth, use enough bit depth to avoid objectionable quantisation, and then assess a suitable delivery compression format. A music archive may prioritise retaining greater detail and preserving an uncompressed or lossless master. Neither choice is justified by file size alone; explain the intended use and what quality trade-off is acceptable.

If a service explicitly delivers a compressed stream at 96,000 bits per second, a 150-second segment has a nominal encoded payload of 96,000 × 150 / 8 = 1,800,000 bytes, excluding container and network overhead. The uncompressed sample-rate formula must not be substituted for this stated encoded bit rate.

## Self-checks with answers
1. What happens to raw size when sample rate and channel count both double?
Answer: It multiplies by four if duration and bit depth stay unchanged.
2. How many sample codes are available at twelve bits?
Answer: 4096. This is not 4096 samples per second.
3. Why can a higher bit depth fail to improve an already clipped recording?
Answer: The original peaks were lost at capture; assigning more storage levels cannot determine their missing values.

## Common mistakes
Use seconds, include channel count, and distinguish sample rate, resolution and encoded bit rate. Label a result as uncompressed when that is the model. Do not claim every increase in file size guarantees an audible improvement.`),
  ],
  questions: [
    q('Estimate a 1024 × 768 bitmap payload at 24 bits per pixel. Give bytes and MiB, ignoring all overhead.', '1024 × 768 × 24 / 8 = 2,359,296 bytes. Divide by 1,048,576 to obtain 2.25 MiB.'),
    q('An uncompressed bitmap changes from 600 × 400 at 8 bits to 1200 × 800 at 16 bits. Find the size multiplier.', 'Width doubles, height doubles and bits per pixel double: 2 × 2 × 2 = 8. Original payload 240,000 bytes; new payload 1,920,000 bytes, excluding overhead.'),
    q('An image requires at least 100 distinct indexed colours. Find the minimum colour depth and number of unused codes.', 'Six bits allow 64, insufficient. Seven allow 128, so the minimum is seven bits and 128 − 100 = 28 codes are unused. Actual file formats may choose a wider storage depth.'),
    q('Explain why a vector is suitable for an editable logo but not always smaller than a photograph’s bitmap.', 'Geometric objects can be edited and rasterised at different output scales. File size depends on object complexity and embedded assets; describing a detailed photograph as numerous objects can be inefficient. A blanket smaller-file claim is unjustified.'),
    q('Calculate the raw bytes for 90 seconds of 48,000 Hz, 16-bit stereo audio.', '48,000 × 90 × 16 × 2 / 8 = 17,280,000 bytes, excluding headers and metadata.'),
    q('A ten-second mono recording occupies 960,000 raw bytes at 48,000 samples per second. Find bits per sample.', '960,000 × 8 / (48,000 × 10 × 1) = 16 bits per sample. The calculation assumes no headers, compression or container padding.'),
    q('A student says increasing sampling resolution from 8 to 16 bits doubles the sample rate. Correct the statement.', 'Sample rate is independent of bit depth. The number of levels increases from 256 to 65,536; at the same rate, duration and channels the raw size doubles because each sample uses twice as many bits.'),
    q('A compressed audio stream uses 128 kb/s for 75 seconds. Estimate its encoded payload in decimal MB.', '128,000 × 75 / 8 = 1,200,000 bytes = 1.2 MB, excluding container and network overhead. This uses the stated encoded bit rate, not the uncompressed sample-rate formula.'),
  ],
  flashcards: [card('Uncompressed bitmap payload in bits?', 'Width × height × bits per pixel; headers, row padding and compression require separate treatment.'), card('What does a vector drawing list contain?', 'Drawing objects, their properties such as coordinates and colours, and their ordering.'), card('Sampling rate versus sampling resolution?', 'Measurements per second per channel versus bits used for each amplitude sample.'), card('Raw sampled-audio payload in bytes?', 'Rate × seconds × bits per sample × channels / 8, under the stated uncompressed layout.'), card('Does upscaling recover lost image or audio information?', 'It can estimate or re-express existing samples; it cannot reliably reconstruct information that was never captured.')],
};

const compression = {
  key: 'compression', name: '1.3 Compression', order: 3,
  topics: ['9618 1.3: lossless and lossy methods', '9618 1.3: text, image, vector and sound use cases', '9618 1.3: run-length encoding and storage comparisons'],
  lessons: [lesson('compression-methods', 'Lossless recovery, lossy trade-offs and run-length encoding', `# Lossless recovery, lossy trade-offs and run-length encoding

## Learning outcomes
Explain why compression is used, distinguish exact recovery from a perceptual approximation, trace run-length encoding using a declared format, and justify a method for text, bitmap, vector and audio data. Review file-size calculations before comparing results. The original exercises here are learning tasks, not copied examination questions.

## Why encode a smaller representation?
Compression represents data using fewer bits when the data and chosen method permit it. Smaller files can reduce storage requirements, transfer time and bandwidth use. Compression and decompression also consume processing time and may require memory; a useful choice balances these costs against size and quality. Not every input shrinks. A method can expand a short, irregular or already compressed file because its overhead or coding structure costs more than it saves.

Lossless compression allows the original data to be reconstructed exactly. This is appropriate for program source, text whose wording must be preserved, spreadsheets and archival masters where changed values would be unacceptable. Lossy compression discards some information so that exact original recovery is generally impossible. It may be appropriate for a delivery photograph, voice message or music stream when a smaller file is worth an acceptable loss of perceptual detail. Encryption is a different operation: it aims to protect confidentiality, rather than to reduce size. A compressed file is not private merely because its contents are not immediately readable.

## Run-length encoding needs a precise format
Run-length encoding, or RLE, replaces consecutive repetitions with a count and a symbol. The word consecutive is essential: equal symbols separated by other symbols belong to separate runs. A decoder must know the order, width and interpretation of the fields. For this lesson's exercises, a run record contains a one-byte unsigned count followed by a one-byte symbol, and counts 1 through 255 are allowed. A longer run must be split. This is one deliberately specified format, not a universal RLE file standard.

## Worked example 1: encode, decode and measure
Encode AAAAABBCCCCC using count-symbol pairs. The runs are five A symbols, two B symbols and five C symbols, so the result is (5,A), (2,B), (5,C). There are twelve original one-byte symbols and three two-byte records. Ignoring headers, the original payload is twelve bytes and the encoded payload is six. The compressed-to-original fraction is 6/12 = 0.5; the saving is (12 − 6)/12 × 100 = 50%. Some authors call original/compressed the compression ratio, giving 2:1 here. State the convention rather than presenting an unlabelled ratio.

Decode (3,P), (1,Q), (4,P) by writing PPP, then Q, then PPPP. The result is PPPQPPPP. Do not combine the separated P runs across Q. For a run of 260 A symbols in the specified one-byte-count format, use (255,A), (5,A), costing four bytes. The text “260A” would violate the declared count field and is not a valid two-byte record.

Now encode ABCDEF. It has six runs of length one, so six two-byte records require twelve bytes rather than the original six. RLE doubles the payload. A data set with frequent long adjacent runs, such as some simple image regions, can suit RLE; a rapidly alternating pattern may not. Total file size can also include headers and other overhead excluded from these examples.

## Beyond repeated runs
Lossless dictionary methods can replace recurring strings with shorter references according to a shared or transmitted dictionary. Both sides need the rules for creating and reading references. This is useful when a text repeats patterns that are not simply identical adjacent characters. A compressed source-code file must decompress to the same source text; discarding comments or rounding numbers is an editing transformation, not proof of lossless compression.

For bitmaps, lossless methods can exploit repeated pixels or predictable neighbouring values while preserving every decoded pixel. Lossy image coding can instead reduce selected detail, for example fine spatial or colour differences, before coding the remaining information. Stronger settings can introduce visible artefacts. A photograph for a quick preview may tolerate this; a technical diagram whose tiny labels must stay legible may need lossless delivery or a carefully checked alternative. Merely reducing the number of image pixels is a lossy transformation when original samples are discarded.

A vector graphic can be compressed losslessly by encoding repeated object descriptions or textual patterns more efficiently. It can also be simplified by reducing geometric precision or removing details, but that is lossy if the original geometry cannot be restored. Vector does not automatically mean compressed, and converting a bitmap to vector does not by itself establish lossless recovery of every original pixel.

Sound can use lossless prediction and coding to preserve the original sample values. Lossy audio methods can reduce information judged less perceptually significant, producing a smaller delivery stream. The result depends on source material and settings. Repeatedly decoding, editing and re-encoding a lossy file can accumulate damage; preserve a lossless or original master when later editing matters. Simply placing an already compressed audio file inside a general archive often yields little extra saving.

## Worked example 2: justify the whole decision
A school sends a text-based examination timetable and a promotional music clip. The timetable's characters and times must be exactly preserved, so lossless compression is appropriate if compression is useful at all. A carefully auditioned lossy version of the music clip may reduce mobile download size while retaining acceptable sound. Keep the original master for editing. Do not describe a lossy conversion as safe for all data merely because the file opens or because a person does not immediately notice the changes.

## Self-checks with answers
1. With the specified two-byte records, how large is RLE for ten A symbols followed by ten B symbols?
Answer: Two records use four bytes versus twenty raw bytes; the saving is 80%, excluding overhead.
2. Can lossless compression guarantee every possible file becomes smaller?
Answer: No. Coding overhead and non-redundant inputs can cause expansion; already compressed input may offer little redundancy.
3. What evidence supports calling a process lossless?
Answer: Decompression reconstructs the exact original data under the specified format, not merely a visually or audibly similar result.

## Common mistakes
State the run format, include count storage, split runs that exceed the count limit and compare the same units. Do not merge non-adjacent symbols, confuse encryption with compression, or describe every reduction in resolution as lossless.`)],
  questions: [
    q('Using one-byte count then one-byte symbol records, encode AAAABBBBAA and calculate the saving against one byte per source symbol.', '(4,A), (4,B), (2,A): three records occupy 6 bytes. The source occupies 10 bytes, so 4 bytes or 40% are saved, ignoring headers.'),
    q('Decode (2,X), (1,Y), (3,X). Why must the two X runs stay separate?', 'XXYXXX. The Y lies between the runs; combining X counts would change the original order and prevent exact recovery.'),
    q('Under the same RLE format with counts 1–255, encode a run of 600 Z symbols and find its payload.', '(255,Z), (255,Z), (90,Z), occupying 6 bytes. The counts sum to 600; each fits the declared one-byte field.'),
    q('Compare RLE payloads for AAAAAAAA and ABABABAB using two-byte run records.', 'AAAAAAAA has one run and uses 2 bytes, saving 75% of 8 raw bytes. ABABABAB has eight runs and uses 16 bytes, doubling its 8-byte raw payload. Ordering, not merely symbol frequency, matters.'),
    q('A 2400-byte file becomes 900 bytes. Find the percentage saving and state an original:compressed ratio.', '(2400 − 900)/2400 × 100 = 62.5% saving. The original:compressed ratio is 2400:900 = 8:3, approximately 2.667:1. The compressed/original fraction is 0.375.'),
    q('Choose compression for program source and for a low-bandwidth music preview. Explain both decisions.', 'Use lossless compression for source so every character can be restored exactly. A tested lossy music preview can trade some detail for smaller delivery size; preserve an original or lossless master for further editing. A choice is justified by acceptable recovery and quality requirements.'),
    q('Does rounding vector coordinates to fewer decimal places count as lossless compression?', 'Generally no: if discarded coordinate precision cannot be recovered, the drawing data changed irreversibly. A lossless encoder instead preserves the exact original coordinates after decoding.'),
    q('A compressed payload is 700 bytes and its new header is 80 bytes; the original complete file was 1000 bytes. Find the complete-file saving.', 'The compressed complete file is 780 bytes. Saving = (1000 − 780)/1000 × 100 = 22%. Reporting 30% ignores the specified header and compares inconsistent file definitions.'),
  ],
  flashcards: [card('What guarantees does lossless compression make?', 'The decoded original data can be recovered exactly; a smaller result for every input is not guaranteed.'), card('When is lossy compression appropriate?', 'When reduced size is worth a checked, acceptable loss of information for the intended use.'), card('What determines whether RLE saves space?', 'The lengths of consecutive runs compared with the storage cost of each count-symbol record and overhead.'), card('Percentage space saving?', '(Original size − compressed size) / original size × 100, comparing the same units and overhead model.'), card('Is encryption a compression method?', 'No. Encryption protects confidentiality; compression reduces representation size when possible.')],
};

export const CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS = [{
  key: 'cambridge-9618-information-representation', examType: 'A-level',
  name: 'Computer Science 9618 · Cambridge AS & A Level',
  board: 'Cambridge International', code: '9618', years: '2027–2029 (syllabus version 2)',
  scope: 'Cambridge 9618 AS & A Level pathway for the 2027–2029 syllabus, version 2: all 20 numbered chapters and 44 numbered sections, arranged as 22 ordered study units because the original Chapter 1 sections retain their separate stable units. AS study covers chapters 1–12; A Level continues through chapters 13–20. Original explanations, worked examples, answered practice, recall cards and teaching figures accompany the sequence. The December 2025 version 2 update clarifies which papers are taken at each level and calculator use; the numbered teaching content is unchanged. Paper 2 uses pseudocode; the Paper 4 preparation includes complete executable Python console programs, file handling, ADTs, recursion and a tested integration workshop. Candidates using Java or Visual Basic .NET should implement the same practical tasks in their permitted console language. This is an original teaching course and practice bank, not an official past-paper bank, examiner-endorsed mark scheme or guarantee of examination readiness. Practise implementation and timed official papers as well as reading. The specification and assessment instructions apply to examinations in 2027–2029; candidates sitting in 2026 must consult their separate official syllabus. Official source links remain external.',
  sources: [
    { title: 'Cambridge 9618: official 2027–2029 syllabus', url: 'https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf' },
    { title: 'Cambridge 9618: official 2027–2029 syllabus update, version 2 (December 2025)', url: 'https://www.cambridgeinternational.org/Images/747147-2027-2029-syllabus-update.pdf' },
    { title: 'Cambridge 9618: official past papers and specimens (external)', url: 'https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-computer-science-9618/past-papers/' },
  ],
  units: [representation, multimedia, compression, ...CAMBRIDGE_COMPUTER_SCIENCE_LATER_UNITS],
}];
