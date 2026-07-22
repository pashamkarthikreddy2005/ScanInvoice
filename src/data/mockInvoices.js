export const mockInvoices = {
  invoice1: {
    supplier: 'BP Flour Mills Pvt Ltd',
    invoiceNumber: '10042',
    invoiceDate: '23-Jun-2026',
    items: [
      { productName: '1 KG Dalia', quantity: 8, unit: 'Bags', confidence: 99 },
      { productName: '500 Gram Dalia', quantity: 4, unit: 'Bags', confidence: 98 },
      { productName: 'Sooji 500 Gram', quantity: 2, unit: 'Bags', confidence: 99 },
    ]
  },
  invoice2: {
    supplier: 'Riddhi Traders',
    invoiceNumber: '1383',
    invoiceDate: '21-Jun-2026',
    items: [
      { productName: 'Salad Masala 1Kg', quantity: 50, unit: 'Kg', confidence: 99 },
      { productName: 'Mirchi Kutti 500g', quantity: 25, unit: 'Kg', confidence: 98 },
      { productName: 'Jaljeera Masala', quantity: 1, unit: 'Kg', confidence: 99 },
      { productName: 'Pudina Powder', quantity: 0.5, unit: 'Kg', confidence: 97 },
      { productName: 'Garam Masala', quantity: 1, unit: 'Kg', confidence: 99 },
      { productName: '500 Gram Dalia', quantity: 10, unit: 'Bags', confidence: 98 },
      { productName: 'Biryani Masala', quantity: 0.5, unit: 'Kg', confidence: 99 },
      { productName: 'Pasta Fusili', quantity: 2, unit: 'Packs', confidence: 99 },
      { productName: 'Penni Pasta', quantity: 2, unit: 'Packs', confidence: 99 },
      { productName: 'Macaroni', quantity: 2, unit: 'Packs', confidence: 98 },
    ]
  },
  invoice3: {
    supplier: 'Riddhi Siddhi Traders',
    invoiceNumber: 'A2025-26709',
    invoiceDate: '29-Jun-2026',
    items: [
      { productName: 'Fena Powder', quantity: 5, unit: 'PCS', confidence: 99 },
      { productName: 'Fena Maha Bar', quantity: 180, unit: 'PCS', confidence: 99 },
    ]
  }
};
