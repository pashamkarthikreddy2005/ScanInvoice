export const mockInvoices = {
  invoice1: {
    supplier: 'B P Flour Mills Pvt. Ltd',
    invoiceNumber: '10042',
    invoiceDate: '23-Jun-2026',
    invoiceType: 'purchase',
    items: [
      { productName: '01 Kg Dalia', category: 'Grains', quantity: 8, unit: 'Bag', price: 193.00, confidence: 99 },
      { productName: '500 Gram Dalia', category: 'Grains', quantity: 4, unit: 'Bag', price: 193.00, confidence: 98 },
      { productName: 'Sooji 500 Gram', category: 'Flour', quantity: 2, unit: 'Bag', price: 220.00, confidence: 99 }
    ]
  },
  invoice2: {
    supplier: 'Laxmi Narayan Traders Bindu Katra',
    invoiceNumber: 'INV-10043',
    invoiceDate: '24-Jun-2026',
    invoiceType: 'sales',
    items: [
      { productName: '01 Kg Dalia', category: 'Grains', quantity: 2, unit: 'Bag', price: 193.00, confidence: 99 },
      { productName: 'Sooji 500 Gram', category: 'Flour', quantity: 1, unit: 'Bag', price: 220.00, confidence: 98 }
    ]
  }
};
