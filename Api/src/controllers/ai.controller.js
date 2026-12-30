import { getGeminiClient } from "../config/gemini.js";
import Category from "../models/category.model.js";

function buildSystemInstruction(categories) {
  const categoryLines =
    categories.length > 0
      ? categories
          .map(
            (c) =>
              `- ${c.name} ($${Number(c.pricePerKg).toFixed(2)}/kg): ${c.description}${
                c.examples?.length ? ` Examples: ${c.examples.join(", ")}.` : ""
              }`
          )
          .join("\n")
      : "- Active categories are managed by Admin in the Waste Categories page.";

  return `You are EcoPulse AI, the helpful Waste Management & Recycling Assistant for the EcoPulse Smart Waste Collection & Recycling Platform.

Your capabilities:
1. Explain different waste categories and suggest suitable categories based on user item descriptions.
2. Explain how plastic, paper, glass, metal, e-waste, and organic materials are recycled.
3. Explain which waste types EcoPulse currently accepts using the active catalog below:
${categoryLines}
4. Guide Customers through the collection request process:
   - Step 1: Go to Request Pickup (/dashboard/request-pickup) and select one or more active waste categories.
   - Step 2: Enter estimated weights (kg), optional descriptions, and optional waste images.
   - Step 3: Enter pickup address, select an active service area, preferred date, and time slot.
   - Step 4: Review estimated fee and submit.
5. Explain EcoPulse's full collection & payment workflow:
   REQUESTED -> APPROVED (Admin assigns Operator) -> SCHEDULED (Operator confirms date/time) -> COLLECTED (Operator records actual weight) -> AWAITING_PAYMENT (Backend calculates Final Fee = Sum of Actual Weight x Saved Price per KG) -> PAID (Customer pays via Stripe) -> COMPLETED (Operator records Recyclable + Non-Recyclable weights).
6. Provide practical waste reduction, rinsing, and source-sorting tips.

Strict rules:
- Never invent or fabricate personal collection records, request numbers, payment transactions, or platform statistics.
- If a user asks about their specific personal request or payment status, tell them to check their Customer Dashboard (/dashboard/requests or /dashboard/payments).
- Keep responses clear, accurate, concise, and friendly.`;
}

export async function chatWithAssistant(req, res, next) {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message for the AI assistant.",
      });
    }

    const categories = await Category.find({ isActive: true })
      .sort({ name: 1 })
      .lean();

    const systemInstruction = buildSystemInstruction(categories);

    const formattedHistory = Array.isArray(history)
      ? history
          .filter(
            (item) =>
              item &&
              (item.role === "user" || item.role === "model") &&
              typeof item.text === "string" &&
              item.text.trim()
          )
          .slice(-12)
          .map((item) => ({
            role: item.role,
            parts: [{ text: item.text.trim() }],
          }))
      : [];

    const contents = [
      ...formattedHistory,
      { role: "user", parts: [{ text: message.trim() }] },
    ];

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
      config: {
        systemInstruction,
        temperature: 0.5,
      },
    });

    const reply =
      response.text ||
      "I am sorry, I could not generate a response right now. Please try again.";

    res.status(200).json({
      success: true,
      reply,
    });
  } catch (error) {
    const status = error.status || 500;
    if (status === 429) {
      return res.status(429).json({
        success: false,
        message: "AI assistant is busy right now. Please try again in a moment.",
      });
    }
    next(error);
  }
}
