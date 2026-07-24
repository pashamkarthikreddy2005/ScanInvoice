export const mockInvoices = {
  invoice1: {
    supplier: 'Global Spices & Grains Pvt Ltd',
    invoiceNumber: 'INV-2026-001',
    invoiceDate: new Date().toLocaleDateString('en-GB'),
    invoiceType: 'purchase',
    items: [
      { productName: '1 KG Dalia', category: 'Grains', quantity: 50, unit: 'Bags', price: 120, confidence: 99 },
      { productName: '500 Gram Dalia', category: 'Grains', quantity: 30, unit: 'Bags', price: 65, confidence: 98 },
      { productName: 'Garam Masala 500g', category: 'Masala', quantity: 20, unit: 'Kg', price: 250, confidence: 99 }
    ]
  },
  invoice2: {
    supplier: 'Metro Wholesale Mart',
    invoiceNumber: 'INV-2026-002',
    invoiceDate: new Date().toLocaleDateString('en-GB'),
    invoiceType: 'sales',
    items: [
      { productName: '1 KG Dalia', category: 'Grains', quantity: 15, unit: 'Bags', price: 140, confidence: 99 },
      { productName: 'Garam Masala 500g', category: 'Masala', quantity: 5, unit: 'Kg', price: 280, confidence: 98 }
    ]
  }
};
