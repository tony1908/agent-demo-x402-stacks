import { GoogleGenerativeAI } from "@google/generative-ai";
import { ElevenLabsClient } from "elevenlabs";
import dotenv from "dotenv";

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

export const generateAudio = async (text: string): Promise<any> => {
    try {
        // We cannot 'play' audio on the server, so we skip the 'play' wrapper.
        // Instead we convert the stream/buffer to base64 to send back to client.

        const audioStream = await elevenlabs.textToSpeech.convert(
            'JBFqnCBsd6RMkjVDRZzb', // voice_id (puck/default or similar)
            {
                text: text,
                model_id: 'eleven_multilingual_v2',
                output_format: 'mp3_44100_128',
            }
        );

        // Convert stream to buffer
        const chunks: Buffer[] = [];
        for await (const chunk of audioStream) {
            chunks.push(chunk);
        }
        const audioBuffer = Buffer.concat(chunks);

        return {
            audioData: audioBuffer.toString('base64'),
            mimeType: "audio/mp3"
        };

    } catch (error) {
        console.error("Error generating audio with ElevenLabs:", error);
        throw new Error("Audio generation failed: " + (error instanceof Error ? error.message : String(error)));
    }
};
