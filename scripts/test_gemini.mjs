import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

async function testModel(modelName) {
    try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent('Answer in 1 word: What is 2 + 2?');
        console.log(`✅ Success for ${modelName}:`, result.response.text().trim());
        return true;
    } catch (err) {
        console.log(`❌ Failed for ${modelName}:`, err.message);
        return false;
    }
}

async function run() {
    await testModel('gemini-flash-latest');
    await testModel('gemini-pro-latest');
    await testModel('gemini-3.5-flash');
}

run();
