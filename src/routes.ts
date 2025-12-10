import { Router } from "express";
import { generateStoryHandler } from "./controllers/storyController";

const router = Router();

router.post("/generate-story", generateStoryHandler);

export default router;
