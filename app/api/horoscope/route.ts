import { google } from "@ai-sdk/google";
import { streamText } from "ai";

export const maxDuration = 30;

export async function POST(req: Request) {
    try {
        const { name, birthDate, topic } = await req.json();

        console.log("API received data:", { name, birthDate, topic });

        // Validate inputs
        if (!name || !name.trim() || !birthDate || !birthDate.trim() || !topic || !topic.trim()) {
            console.error("Validation failed - one or more fields empty");
            return new Response(JSON.stringify({ error: "Missing required fields" }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        console.log("Generating horoscope for:", { name, birthDate, topic });

        // Create personalized prompt
        const prompt = `당신은 따뜻하고 긍정적인 운세 전문가입니다. 다음 정보를 바탕으로 2026년 신년 운세를 작성해주세요.

이름: ${name}
생년월일: ${birthDate}
관심 주제: ${topic}

다음 요구사항을 따라주세요:
1. "${name}"님의 이름을 자연스럽게 포함시켜주세요
2. "${topic}" 주제에 집중하여 구체적인 조언과 전망을 제공해주세요
3. 긍정적이고 희망찬 톤으로 작성해주세요
4. 3-4개 문단으로 구성해주세요
5. 실용적이고 실천 가능한 조언을 포함해주세요
6. 2026년 한 해 동안의 전망을 다뤄주세요

운세를 한국어로 작성해주세요.`;

        const result = await streamText({
            model: google("gemini-1.5-flash"),
            prompt,
            temperature: 0.8,
        });

        return result.toTextStreamResponse();
    } catch (error) {
        console.error("Error generating horoscope:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        const errorStack = error instanceof Error ? error.stack : "";
        console.error("Error details:", errorMessage);
        console.error("Error stack:", errorStack);

        return new Response(JSON.stringify({
            error: errorMessage,
            details: "운세 생성 중 오류가 발생했습니다. API 키를 확인해주세요."
        }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}
