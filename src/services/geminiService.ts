import { GoogleGenerativeAI } from "@google/generative-ai";
import { ElevenLabsClient } from "elevenlabs";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

const apiKeyGEMINI = process.env.GEMINI_API_KEY;
if (!apiKeyGEMINI) {
    console.error("GEMINI_API_KEY is not set in environment variables.");
}

const apiKeyElevenLabs = process.env.ELEVENLABS_API_KEY;
if (!apiKeyElevenLabs) {
    console.error("ELEVENLABS_API_KEY is not set in environment variables.");
}

const genAI = new GoogleGenerativeAI(apiKeyGEMINI || "");
const elevenlabs = new ElevenLabsClient({
    apiKey: apiKeyElevenLabs
});

const MODEL_NAME = "gemini-2.5-flash"; // Or 2.0/2.5 flash if available

export const generateStory = async (description: string): Promise<string> => {
    try {
        const model = genAI.getGenerativeModel({ model: MODEL_NAME });

        const prompt = `Write a short, engaging children's story based on the following description: "${description}". Keep it under 200 words suitable for reading aloud.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Error generating story text:", error);
        throw error;
    }
};

export const generateAudio = async (text: string): Promise<string> => {
    try {
        const audioStream = await elevenlabs.textToSpeech.convert(
            'JBFqnCBsd6RMkjVDRZzb', // voice_id (puck/default or similar)
            {
                text: text,
                model_id: 'eleven_flash_v2_5',
                output_format: 'mp3_44100_128',
            }
        );

        // Convert stream to buffer
        const chunks: Buffer[] = [];
        for await (const chunk of audioStream) {
            chunks.push(chunk);
        }
        const audioBuffer = Buffer.concat(chunks);

        // Generate unique filename and save to public/audio
        const filename = `story-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.mp3`;
        const audioDir = path.join(__dirname, "../../public/audio");
        const filePath = path.join(audioDir, filename);

        // Ensure directory exists
        if (!fs.existsSync(audioDir)) {
            fs.mkdirSync(audioDir, { recursive: true });
        }

        fs.writeFileSync(filePath, audioBuffer);

        return filename;

    } catch (error) {
        console.error("Error generating audio with ElevenLabs:", error);
        throw new Error("Audio generation failed: " + (error instanceof Error ? error.message : String(error)));
    }
};
