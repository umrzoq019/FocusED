// Cambridge 9618 units 1.2 (multimedia) and 1.3 (compression) had 18 practice questions each, the
// fewest in the course. Add six calculation and explanation questions to each. Sizes were recomputed.
const base = 'focused-international-v1-unit-cambridge-9618-information-representation-';
const unit = (key, ord, name, questions) => ({ id: base + key, ord, slug: key, name, questions, cards: [] });

export const CS_9618_QUESTION_BANK_3_PACK = {
    subjectId: 'focused-international-v1-subject-cambridge-9618-information-representation',
    idPrefix: 'focused-9618-bank3',
    questionsOnly: true,
    summary: 'Cambridge 9618 units 1.2 and 1.3 had 18 practice questions each. Add six calculation and explanation questions to each.',
    units: [
        unit('multimedia', 2, '1.2 Multimedia: graphics and sound', [
            ['Calculate the size in bytes and MiB of an uncompressed 1920 × 1080 bitmap with 24-bit colour, ignoring the header.', '1920 × 1080 × 24 bits = 49 766 400 bits = 6 220 800 bytes. 6 220 800 ÷ 1 048 576 = 5.93 MiB.'],
            ['Calculate the size of 3 minutes of stereo sound sampled at 44.1 kHz with 16-bit resolution.', '44 100 × 16 × 2 channels × 180 s = 254 016 000 bits = 31 752 000 bytes ≈ 30.3 MiB.'],
            ['How many different colours can be represented with a 12-bit colour depth?', '2¹² = 4096 colours.'],
            ['An uncompressed 800 × 600 bitmap is 480 000 bytes, ignoring the header. Find its colour depth and number of colours.', '480 000 × 8 = 3 840 000 bits for 480 000 pixels = 8 bits per pixel, so 2⁸ = 256 colours.'],
            ['Explain why a company logo is usually stored as a vector graphic.', 'It is stored as shapes and their properties, so it can be scaled to any size (business card or billboard) without pixelation, and the file is small.'],
            ['A recording’s sampling rate is halved and its sampling resolution doubled. What happens to the file size and quality?', 'The file size stays the same (half as many samples, each twice the bits). Fewer samples per second capture the waveform less accurately over time, but each sample’s amplitude is more precise.'],
        ]),
        unit('compression', 3, '1.3 Compression', [
            ['Using count–colour pairs, apply RLE to the pixel row WWWWWWBBBWWWW.', '6W 3B 4W: three pairs instead of 13 values.'],
            ['A 12 MB file compresses to 3 MB. Find the compression ratio and the percentage space saving.', 'Ratio 12 : 3 = 4 : 1. Saving = 9 ÷ 12 × 100 = 75%.'],
            ['Should medical X-ray images be compressed with lossy or lossless compression? Justify your answer.', 'Lossless. Fine detail may matter for diagnosis, and lossy compression permanently removes detail.'],
            ['Explain why video streaming services use lossy compression.', 'It makes files much smaller, so less bandwidth is needed and playback does not buffer; the lost detail is chosen so viewers barely notice it.'],
            ['Explain why applying RLE to an already compressed JPEG file saves little or no space.', 'Compressed data has few runs of repeated values, so RLE pairs replace single values and the size stays the same or grows.'],
            ['A 1-bit image row is 0000000011111111 (16 bits). Each RLE pair uses one byte for the count and one for the value. Compare the sizes.', 'Original: 16 bits = 2 bytes. RLE: two pairs (8 × 0, 8 × 1) = 4 bytes. Here RLE doubles the size, because the original is already packed one bit per pixel.'],
        ]),
    ],
};
