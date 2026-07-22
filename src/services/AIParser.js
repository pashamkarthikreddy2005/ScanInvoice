import { mockInvoices } from "../data/mockInvoices";

// Convert a File object to a base64 string (data URI prefix removed)
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // reader.result == "data:image/png;base64,...."
      const base64 = reader.result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(file);
  });
}

export class AIParser {
  static async parseInvoice(file) {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    // ----- No API key: graceful fallback to mock data -----
    if (!apiKey) {
      console.warn("VITE_GEMINI_API_KEY not set – using mock data");
      await new Promise((r) => setTimeout(r, 2000));
      return mockInvoices.invoice1;
    }

    // ----- Real Gemini 1.5 Flash Vision call -----
    const base64Image = await fileToBase64(file);

    const payload = {
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mime_type: file.type || "image/jpeg",
                data: base64Image,
              },
            },
            {
              text: 'Extract the invoice details from the image and return ONLY a raw JSON object with this shape (no markdown, no extra text):\n{"supplier":"string","invoiceNumber":"string","invoiceDate":"string","items":[{"product":"string","quantity":0,"unit":"string"}]}',
            },
          ],
        },
      ],
    };

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error ${response.status}: ${errText}`);
    }

    const data = await response.json();
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    if (!raw) throw new Error("No content returned from Gemini");

    // Strip optional markdown fences (```json ... ```) before parsing
    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
    return JSON.parse(cleaned);
  }
}
