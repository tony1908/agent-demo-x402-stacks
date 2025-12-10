import { Router } from "express";
import { x402PaymentRequired, STXtoMicroSTX } from "x402-stacks";
import { generateStoryHandler } from "./controllers/storyController";

const router = Router();

// Payment-protected endpoint
router.post(
    "/generate-story",
    x402PaymentRequired({
        amount: STXtoMicroSTX(0.00001), // 0.00001 STX
        address: process.env.SERVER_ADDRESS!,
        network: (process.env.NETWORK as "mainnet" | "testnet") || "testnet",
        facilitatorUrl: process.env.FACILITATOR_URL,
    }),
    generateStoryHandler
);

export default router;
