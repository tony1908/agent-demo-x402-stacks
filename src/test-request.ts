import http from "http";

const data = JSON.stringify({
    description: "A friendly dragon who loves to bake cookies"
});

const options = {
    hostname: "localhost",
    port: 3000,
    path: "/generate-story",
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        "Content-Length": data.length
    }
};

const req = http.request(options, (res) => {
    console.log(`StatusCode: ${res.statusCode}`);

    let responseBody = "";

    res.on("data", (chunk) => {
        responseBody += chunk;
    });

    res.on("end", () => {
        try {
            const parsed = JSON.parse(responseBody);
            console.log("Response received:");
            console.log("Story Preview:", parsed.story ? parsed.story.substring(0, 50) + "..." : "No story");
            console.log("Audio Data Present:", !!parsed.audio);
            console.log("Message:", parsed.message);
        } catch (e) {
            console.error("Error parsing response:", e);
            console.log("Raw Body:", responseBody);
        }
    });
});

req.on("error", (error) => {
    console.error("Request error:", error);
});

req.write(data);
req.end();
