# scanInvoice

A premium AI-powered Inventory Management System demo. This application demonstrates how Artificial Intelligence can automatically update inventory simply by scanning GST invoices.

## Project Overview
This project simulates an advanced AI-powered SaaS product. It eliminates manual stock entry by automatically parsing uploaded invoices and matching products with the existing inventory.

## Features
- **AI Invoice Scanning**: Animated mock AI processing for GST invoices.
- **Inventory Management**: Real-time stock updates, low stock warnings, and status badges.
- **AI Business Assistant**: Built-in AI chat to ask questions about inventory and invoices.
- **Dashboard & Analytics**: Premium Recharts showing stock distribution and purchase timelines.
- **Audit Logs & Timeline**: Complete history of every system action.
- **Settings & Demo Mode**: One-click reset to restore the demo environment.

## Technology Stack
- React 19 (Vite)
- Tailwind CSS v4
- Framer Motion
- React Context API
- React Router
- Lucide Icons
- Recharts

## Architecture
The application is a purely static frontend demo. There is NO backend and NO database. All data is managed using React Context API.
The AI layer is completely isolated in the `src/services/` directory to allow easy future integration with real APIs.

### Folder Structure
- `src/components/`: Reusable UI and layout components
- `src/pages/`: Main route components
- `src/context/`: State management (Inventory, Invoices, UI)
- `src/services/`: Isolated logic for AI Mocking (`AIParser.js`, `AIChatService.js`)
- `src/data/`: Predefined mock data

## How the Demo Works
1. Navigate to **Scan Invoice**.
2. Upload a file named `invoice1.png`, `invoice2.jpg`, or `invoice3.pdf`.
3. The AI Parser will simulate extraction.
4. Go to **Inventory** or **Dashboard** to see the updated stock levels and purchase history.

## How to Replace Mock AI
The UI never directly accesses mock data. It only talks to `AIParser.parseInvoice()`. 
To integrate a real AI vision model (e.g., Gemini Vision, GPT-4V, AWS Textract):
1. Open `src/services/AIParser.js`.
2. Replace the `setTimeout` and predefined JSON returns with your actual API fetch call.
3. Map the API response to match the expected schema:
   ```json
   {
     "supplier": "String",
     "invoiceNumber": "String",
     "invoiceDate": "String",
     "items": [
       { "productName": "String", "quantity": Number, "unit": "String", "confidence": Number }
     ]
   }
   ```
4. The entire application UI will automatically work with the real AI data!

## Future Improvements
- [ ] Connect to PostgreSQL/Supabase
- [ ] Integrate real Gemini Vision API
- [ ] Add Authentication (Clerk/NextAuth)
- [ ] Mobile Barcode Scanning
