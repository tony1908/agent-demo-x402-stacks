import axios from "axios";
import dotenv from "dotenv";
import {
    withPaymentInterceptor,
    privateKeyToAccount,
    generateKeypair,
    decodeXPaymentResponse,
    getExplorerURL,
} from "x402-stacks";

dotenv.config();

const SERVER_URL = process.env.SERVER_URL || "http://localhost:3000";
const NETWORK = (process.env.NETWORK as "mainnet" | "testnet") || "testnet";

async function main() {
    // Get or generate account
    let account;
    if (process.env.CLIENT_PRIVATE_KEY) {
        account = privateKeyToAccount(process.env.CLIENT_PRIVATE_KEY, NETWORK);
        console.log("Using existing account:", account.address);
    } else {
        const keypair = generateKeypair(NETWORK);
        console.log("\n--- NEW WALLET GENERATED ---");
        console.log("Address:", keypair.address);
        console.log("Private Key:", keypair.privateKey);
        console.log("Save this private key to .env as CLIENT_PRIVATE_KEY");
        console.log(`Fund this address at: https://explorer.stacks.co/sandbox/faucet?chain=${NETWORK}`);
        console.log("----------------------------\n");
        account = privateKeyToAccount(keypair.privateKey, NETWORK);
    }

    // Create axios instance with automatic payment handling
    const api = withPaymentInterceptor(
        axios.create({
            baseURL: SERVER_URL,
            timeout: 120000, // 2 minutes for blockchain confirmation
        }),
        account
    );

    // Check server health first
    try {
        console.log("Checking server...");
        await axios.get(`${SERVER_URL}/health`).catch(() => {
            // Health endpoint might not exist, continue anyway
        });
    } catch {
        // Ignore health check errors
    }

    // Make the paid request
    console.log("\nRequesting story generation (payment will be automatic)...");
    console.log("Description: A friendly dragon who loves to bake cookies\n");

    try {
        const response = await api.post("/generate-story", {
            description: "A friendly dragon who loves to bake cookies",
        });

        console.log("=== Response ===");
        console.log("Story:", response.data.story?.substring(0, 200) + "...");
        console.log("Audio URL:", response.data.audioUrl || "Not available");
        console.log("Message:", response.data.message);

        // Check payment confirmation
        const paymentResponse = decodeXPaymentResponse(
            response.headers["x-payment-response"]
        );

        if (paymentResponse) {
            console.log("\n=== Payment Confirmed ===");
            console.log("Transaction ID:", paymentResponse.txId);
            console.log("Status:", paymentResponse.status);
            console.log(
                "Explorer:",
                getExplorerURL(paymentResponse.txId, NETWORK)
            );
        }
    } catch (error: any) {
        if (error.response?.status === 402) {
            console.error("Payment required but failed to process.");
            console.error("Make sure your wallet is funded.");
            console.error("Payment details:", error.response.data);
        } else {
            console.error("Error:", error.message);
            if (error.response?.data) {
                console.error("Response:", error.response.data);
            }
        }
    }
}

main().catch(console.error);
