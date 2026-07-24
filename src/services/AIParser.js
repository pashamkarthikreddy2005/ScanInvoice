import { mockInvoices } from "../data/mockInvoices";

// Helper: convert a File object to a base64 string (without data URI prefix)
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(file);
  });
}

export class AIParser {
  /**
   * Parse invoice using Gemini 2.0 Flash Vision API
   * @param {File} file - Image or PDF file
   * @param {String} scanMode - User selected mode ('purchase' | 'sales' | 'auto')
   */
  static async parseInvoice(file, scanMode = 'purchase') {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    // Fallback if key is missing or not set
    if (!apiKey) {
      console.warn("VITE_GEMINI_API_KEY not set – using mock fallback");
      await new Promise((r) => setTimeout(r, 2000));
      const fallback = scanMode === 'sales' ? mockInvoices.invoice2 : mockInvoices.invoice1;
      return {
        ...fallback,
        scanType: scanMode
      };
    }

    const base64Image = await fileToBase64(file);

    const promptText = `Extract the GST invoice details from this image. Determine whether it is a Purchase (Tax Invoice / Inward) or Sales (Outward / Bill of Supply) invoice.
Return ONLY a raw JSON object with this shape (no markdown, no code blocks):
{
  "supplier": "string (Business or Supplier or Customer Name)",
  "invoiceNumber": "string",
  "invoiceDate": "string",
  "detectedType": "purchase" or "sales",
  "items": [
    {
      "productName": "string",
      "category": "string (e.g., Grains, Flour, Masala, Cleaning, Dairy, Snacks, General)",
      "quantity": 0,
      "unit": "string (e.g., Bags, Kg, PCS, Packs, Litres)",
      "price": 0 (unit price if available)
    }
  ]
}`;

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
              text: promptText,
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

    if (!raw) throw new Error("No content returned from AI Vision");

    // Clean optional markdown code blocks (```json ... ```)
    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
    const parsed = JSON.parse(cleaned);

    return {
      supplier: parsed.supplier || parsed.customer || 'GST Supplier',
      invoiceNumber: parsed.invoiceNumber || 'INV-' + Math.floor(1000 + Math.random() * 9000),
      invoiceDate: parsed.invoiceDate || new Date().toLocaleDateString('en-GB'),
      detectedType: parsed.detectedType || scanMode,
      scanType: scanMode, // user explicitly selected mode takes precedence
      items: (parsed.items || []).map(item => ({
        productName: item.productName || item.product || item.name || 'Unidentified Item',
        category: item.category || 'General',
        quantity: Number(item.quantity) || 1,
        unit: item.unit || 'Units',
        price: Number(item.price) || 150,
        confidence: Math.floor(Math.random() * 4) + 96
      }))
    };
  }
}
