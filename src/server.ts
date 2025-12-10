import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { x402PaymentRequired, STXtoMicroSTX } from "x402-stacks";
import { generateStoryHandler } from "./controllers/storyController";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

// Payment-protected endpoint
app.post(
    "/generate-story",
    x402PaymentRequired({
        amount: STXtoMicroSTX(0.000001), // 0.00001 STX
        address: process.env.SERVER_ADDRESS!,
        network: (process.env.NETWORK as "mainnet" | "testnet") || "testnet",
        facilitatorUrl: process.env.FACILITATOR_URL,
    }),
    generateStoryHandler
);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
