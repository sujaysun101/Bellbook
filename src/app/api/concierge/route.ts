import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import {
  answerFromHouseBook,
  DEFAULT_HOUSE_BOOK_SECTIONS,
  type HouseBookSection,
} from "@/lib/house-book";

interface ConciergeBody {
  question?: string;
  message?: string;
  sections?: HouseBookSection[];
  hotelContext?: {
    hotelName?: string;
    location?: string;
    amenities?: string;
    checkIn?: string;
    checkOut?: string;
    notes?: string;
  };
  propertyProfile?: {
    innName?: string;
    location?: string;
  };
}

export async function POST(req: NextRequest) {
  let body: ConciergeBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const input = body?.question || body?.message;
  const question = typeof input === "string" ? input.trim() : "";
  if (question.length > 1500) {
    return NextResponse.json({ error: "Use up to 1,500 characters." }, { status: 400 });
  }
  if (!question) {
    return NextResponse.json({ error: "Question is required." }, { status: 400 });
  }

  const sections: HouseBookSection[] = Array.isArray(body.sections)
    ? body.sections
    : DEFAULT_HOUSE_BOOK_SECTIONS;

  // Always ground deterministically against the House Book FIRST.
  const groundedResult = answerFromHouseBook(question, sections);

  // Strict Silence Guard: never invoke an LLM when the House Book is silent.
  if (groundedResult.silent) {
    return NextResponse.json({
      ...groundedResult,
      reply: groundedResult.draftReply,
      usedLlm: false,
    });
  }

  // Optional warm draft polishing via Anthropic when API key is configured.
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (apiKey) {
    try {
      const client = new Anthropic({ apiKey, timeout: 20000, maxRetries: 0 });
      const innName =
        body.propertyProfile?.innName ||
        body.hotelContext?.hotelName ||
        "the inn";
      const location =
        body.propertyProfile?.location ||
        body.hotelContext?.location ||
        "";
      const citedContext = groundedResult.citations
        .map((c) => {
          const sec = sections.find((s) => s.id === c.id);
          return `[${c.id}] ${sec?.title ?? c.title}: ${sec?.body ?? ""}`;
        })
        .join("\n");

      const response = await client.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 400,
        system: `You draft concise, warm boutique-inn concierge replies for ${innName}${location ? ` in ${location}` : ""}.

CRITICAL RULES:
- Use ONLY facts explicitly stated in the cited House Book sections below.
- Include the inline citation IDs (for example [HB-02]) right after facts taken from each section.
- Do NOT invent discounts, refunds, guarantees, times, or local recommendations.
- Keep the reply to 2-4 warm sentences suitable for staff review before sending.

Cited House Book sections:
${citedContext}`,
        messages: [{ role: "user", content: question }],
      });

      const content = response.content[0];
      if (response.stop_reason === "end_turn" && content?.type === "text" && content.text.trim()) {
        return NextResponse.json({
          ...groundedResult,
          draftReply: content.text.trim(),
          reply: content.text.trim(),
          usedLlm: true,
        });
      }
    } catch {
      // Fall back cleanly to the deterministic grounded draft if the LLM call fails.
    }
  }

  return NextResponse.json({
    ...groundedResult,
    reply: groundedResult.draftReply,
    usedLlm: false,
  });
}
