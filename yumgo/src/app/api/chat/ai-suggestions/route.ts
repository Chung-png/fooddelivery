import connectDb from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        await connectDb();
        const { message, role } = await req.json();
        const prompt = `You are a professional delivery assistant chatbot.
You will receive:
- role: "user" or "delivery_boy"
- last_message: the most recent message in the conversation
Your task:
- If role is "user": generate 3 short WhatsApp-style replies the user can send to the delivery boy.
- If role is "delivery_boy": generate 3 short WhatsApp-style replies the delivery boy can send to the user.
Rules:
- Replies must match the context of the last_message.
- Each reply must be human-like and no more than 10 words.
- Use emojis naturally (maximum 1 emoji per reply).
- Avoid generic replies like "okay" or "thank you".
- Replies must be helpful and relevant to delivery, status, help, or location.
- No numbering.
- No explanations or extra text.
- Output only 3 replies, comma-separated.
Input:
Role: ${role}
Last message: ${message}
`;
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: prompt,
                                },
                            ],
                        },
                    ],
                }),
            }
        );
        const data = await response.json();
        const replyText = data.candidates?.[0].content.parts?.[0].text || "";
        const suggestion = replyText.split(",").map((s: string) => s.trim());
        return NextResponse.json(suggestion, { status: 200 });
    } catch (error) {
        return NextResponse.json(`gemini error ${error}`, { status: 500 });
    }
}
