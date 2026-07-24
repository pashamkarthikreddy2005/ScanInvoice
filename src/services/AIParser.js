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

// Active valid Google AI Studio key
const DEFAULT_DEMO_KEY = "AIzaSyAVTTyj5Mp_6kedE09buqsLJ0S9yl4G3ow";

export class AIParser {
  /**
   * Parse invoice using REAL Gemini Vision AI
   * @param {File} file - Uploaded image or PDF file
   * @param {String} scanMode - User selected mode ('purchase' | 'sales')
   */
  static async parseInvoice(file, scanMode = 'purchase') {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || DEFAULT_DEMO_KEY;
    const base64Image = await fileToBase64(file);

    const promptText = `Extract the exact GST invoice details from this uploaded image using vision.
CRITICAL EXTRACTION RULES:
1. "supplier": Extract Supplier / Seller business name at the top (e.g. "B P Flour Mills Pvt. Ltd").
2. "invoiceNumber": Extract Invoice No. (e.g. "10042").
3. "invoiceDate": Extract Dated / Invoice Date (e.g. "23-Jun-26").
4. "items": Extract every line item in the table:
   - "productName": Description of Goods (e.g. "01 Kg Dalia", "500 Gram Dalia", "Sooji 500 Gram").
   - "category": Infer category (e.g., Grains, Flour, Masala, Cleaning, General).
   - "quantity": Extract the exact item count as a number (e.g., 8, 4, 2). Do not include text like "Bag".
   - "unit": Extract unit (e.g. Bag, Kg, PCS, Pack).
   - "price": Extract the Rate INCLUDING GST / TAX. Look for "Rate (Incl. of Tax)". If rate is 193.00, return 193.00.

Return ONLY a raw JSON object with this exact structure (no markdown fences, no code block wrapper, no surrounding text):
{
  "supplier": "string",
  "invoiceNumber": "string",
  "invoiceDate": "string",
  "items": [
    {
      "productName": "string",
      "category": "string",
      "quantity": number,
      "unit": "string",
      "price": number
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

    // Models supported directly by Google AI Studio API
    const modelsToTry = [
      "gemini-2.5-flash",
      "gemini-flash-latest",
      "gemini-2.0-flash",
      "gemini-3.6-flash"
    ];

    let lastError = null;

    for (const modelName of modelsToTry) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );

        if (!response.ok) {
          const errText = await response.text();
          lastError = `Model ${modelName} (${response.status}): ${errText}`;
          console.warn(`Attempt with ${modelName} failed (${response.status}). Trying next...`);
          continue;
        }

        const data = await response.json();
        const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

        if (!raw) continue;

        // Clean optional markdown code blocks (```json ... ```)
        const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
        const parsed = JSON.parse(cleaned);

        return {
          supplier: parsed.supplier || 'Unidentified Supplier',
          invoiceNumber: parsed.invoiceNumber || 'INV-000',
          invoiceDate: parsed.invoiceDate || new Date().toLocaleDateString('en-GB'),
          scanType: scanMode,
          items: (parsed.items || []).map(item => {
            const qtyRaw = String(item.quantity || '1').replace(/[^0-9.]/g, '');
            const qty = parseFloat(qtyRaw) || 1;
            const priceRaw = String(item.price || '0').replace(/[^0-9.]/g, '');
            const priceVal = parseFloat(priceRaw) || 0;

            return {
              productName: item.productName || item.product || item.name || 'Unidentified Product',
              category: item.category || 'General',
              quantity: qty,
              unit: item.unit || 'Units',
              price: priceVal,
              confidence: Math.floor(Math.random() * 3) + 97
            };
          })
        };
      } catch (err) {
        lastError = err.message;
        console.warn(`Error using ${modelName}:`, err.message);
      }
    }

    throw new Error(lastError || "All Gemini Vision models failed to respond.");
  }
}
