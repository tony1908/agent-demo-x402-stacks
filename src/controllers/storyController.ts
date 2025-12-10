import { Request, Response } from "express";
import { generateStory, generateAudio } from "../services/geminiService";

export const generateStoryHandler = async (req: Request, res: Response): Promise<void> => {
    try {
        const { description } = req.body;

        if (!description) {
            res.status(400).json({ error: "Description is required" });
            return;
        }

        // 1. Generate Story Text
        const storyText = await generateStory(description);

        // 2. Generate Story Audio
        // Note: If the first step fails, it throws.
        // If audio generation is truly experimental and might fail independent of text, 
        // we could wrap it in its own try/catch to at least return the text.
        let audioData = null;
        try {
            audioData = await generateAudio(storyText);
        } catch (audioError) {
            console.warn("Audio generation failed, returning text only:", audioError);
        }

        res.json({
            story: storyText,
            audio: audioData,
            message: audioData ? "Story and audio generated successfully" : "Story generated, but audio unavailable"
        });

    } catch (error) {
        console.error("Handler error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
