import { EXAM_FILE_TYPES, MAX_EXAM_FILES, MAX_EXAM_FILE_BYTES, MAX_TOTAL_EXAM_FILE_BYTES, validateAttachments } from './exam-validation.mjs';
export async function readExamFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length || files.length > MAX_EXAM_FILES) throw new Error(`Choose between 1 and ${MAX_EXAM_FILES} files.`);
    if (files.reduce((sum, file) => sum + file.size, 0) > MAX_TOTAL_EXAM_FILE_BYTES) throw new Error('Keep the combined attachment size below 3 MB.');
    const result = await Promise.all(files.map(async file => {
        if (!EXAM_FILE_TYPES.has(file.type) || !file.size || file.size > MAX_EXAM_FILE_BYTES) throw new Error(`${file.name}: use a non-empty PDF, JPEG, PNG, WebP or text file under 1.5 MB.`);
        const base64 = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
            reader.onload = () => resolve(String(reader.result).split(',')[1]);
            reader.readAsDataURL(file);
        });
        return { name: file.name, type: file.type, base64 };
    }));
    return validateAttachments(result);
}
