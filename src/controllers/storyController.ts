import { Request, Response } from "express";
import { generateStory, generateAudio } from "../services/geminiService";

const PORT = process.env.PORT || 3000;

export const generateStoryHandler = async (req: Request, res: Response): Promise<void> => {
    try {
        const { description } = req.body;

        if (!description) {
            res.status(400).json({ error: "Description is required" });
            return;
        }

        // 1. Generate Story Text
        const storyText = await generateStory(description);

        // 2. Generate Story Audio and save to file
        let audioUrl = null;
        try {
            const filename = await generateAudio(storyText);
            audioUrl = `http://localhost:${PORT}/audio/${filename}`;
        } catch (audioError) {
            console.warn("Audio generation failed, returning text only:", audioError);
        }

        res.json({
            story: storyText,
            audioUrl: audioUrl,
            message: audioUrl ? "Story and audio generated successfully" : "Story generated, but audio unavailable"
        });

    } catch (error) {
        console.error("Handler error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
