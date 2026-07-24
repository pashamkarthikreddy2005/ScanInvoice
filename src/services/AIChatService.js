export class AIChatService {
  static async askQuestion(question, inventory, invoices) {
    // Simulate natural AI response latency
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const q = question.toLowerCase();

    if (inventory.length === 0 && invoices.length === 0) {
      return "Your inventory is currently empty (0 items). Scan a GST Purchase invoice to populate real stock data and ask me questions!";
    }
    
    if (q.includes('low') && q.includes('stock')) {
      const low = inventory.filter(i => i.stock < 10);
      if (low.length === 0) return 'All your current products have healthy stock levels!';
      return `The following items have low stock (< 10 units): ${low.map(i => `${i.name} (${i.stock} ${i.unit})`).join(', ')}.`;
    }
    
    if (q.includes('latest') || q.includes('recent')) {
      if (invoices.length === 0) return 'No invoices have been scanned yet.';
      const latest = invoices[0];
      const typeLabel = latest.scanType === 'sales' ? 'Sales Invoice (Sell)' : 'Purchase Invoice (Buy)';
      return `Your latest scanned document is a ${typeLabel} #${latest.invoiceNumber} from ${latest.supplier || latest.customer} on ${latest.invoiceDate}.`;
    }
    
    if (q.includes('total') && (q.includes('item') || q.includes('product') || q.includes('stock'))) {
      const totalStock = inventory.reduce((sum, item) => sum + item.stock, 0);
      return `You have ${inventory.length} distinct products in your database with a total of ${totalStock} units across all categories.`;
    }

    if (q.includes('highest') || q.includes('top')) {
      if (inventory.length === 0) return 'No products in inventory yet.';
      const sorted = [...inventory].sort((a, b) => b.stock - a.stock);
      const top = sorted[0];
      return `The highest stock product is "${top.name}" with ${top.stock} ${top.unit} in stock.`;
    }

    // Direct product query match
    const matchedProduct = inventory.find(i => q.includes(i.name.toLowerCase()));
    if (matchedProduct) {
      return `Product "${matchedProduct.name}" (${matchedProduct.category || 'General'}) currently has ${matchedProduct.stock} ${matchedProduct.unit} in stock at ₹${matchedProduct.price || 150}/unit.`;
    }
    
    return `I am your AI Assistant. Currently tracking ${inventory.length} products and ${invoices.length} scanned GST invoices. Ask me about low stock items, top products, or latest invoices!`;
  }
}
