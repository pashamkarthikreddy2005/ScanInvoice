export class AIChatService {
  static async askQuestion(question, inventory, invoices) {
    // Simulate thinking delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const q = question.toLowerCase();
    
    if (q.includes('dalia')) {
      const product = inventory.find(i => i.name.toLowerCase().includes('1 kg dalia'));
      return `You currently have ${product ? product.stock : 0} bags of 1 KG Dalia and another variant of 500 Gram Dalia.`;
    }
    
    if (q.includes('low') && q.includes('stock')) {
      const low = inventory.filter(i => i.stock < 10);
      if (low.length === 0) return 'You have no products currently low in stock!';
      return `The following products are low in stock: ${low.map(i => i.name).join(', ')}.`;
    }
    
    if (q.includes('latest') && q.includes('invoice')) {
      if (invoices.length === 0) return 'No invoices have been processed yet.';
      const latest = invoices[0];
      return `Your latest invoice was ${latest.invoiceNumber} from ${latest.supplier} on ${latest.invoiceDate}.`;
    }
    
    if (q.includes('fena')) {
      return `Fena Powder was supplied by Riddhi Siddhi Traders.`;
    }
    
    if (q.includes('highest') && q.includes('category')) {
      const categoryTotals = {};
      inventory.forEach(item => {
        categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.stock;
      });
      let highestCategory = '';
      let highestVal = 0;
      for (const [cat, val] of Object.entries(categoryTotals)) {
        if (val > highestVal) {
          highestVal = val;
          highestCategory = cat;
        }
      }
      return `The ${highestCategory} category has the highest inventory with ${highestVal} total units.`;
    }
    
    if (q.includes('today') && q.includes('purchase')) {
      if (invoices.length === 0) return 'No purchases were made today.';
      return `Today you processed ${invoices.length} invoices. The latest was from ${invoices[0].supplier}.`;
    }
    
    if (q.includes('added today')) {
      if (invoices.length === 0) return 'No products were added today.';
      const products = invoices[0].items.map(i => i.productName).join(', ');
      return `The following products were added from the latest invoice: ${products}.`;
    }
    
    return 'I am an AI Demo Assistant. Try asking about Dalia stock, low stock products, latest invoices, or who supplied Fena Powder!';
  }
}
