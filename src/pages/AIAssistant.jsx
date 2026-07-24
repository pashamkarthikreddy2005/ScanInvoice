import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bot, Send, User, Sparkles } from 'lucide-react';
import { AIChatService } from '../services/AIChatService';
import { useInventory } from '../context/InventoryContext';
import { useInvoices } from '../context/InvoiceContext';

export default function AIAssistant() {
  const { inventory } = useInventory();
  const { invoiceHistory } = useInvoices();
  
  const [messages, setMessages] = useState([
    { id: '1', text: 'Hello! I am your AI Inventory Assistant. Ask me anything about your stock levels, recent invoices, or purchase/sales insights.', sender: 'ai', time: new Date().toISOString() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const userMsg = { id: Date.now().toString(), text: input.trim(), sender: 'user', time: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const responseText = await AIChatService.askQuestion(userMsg.text, inventory, invoiceHistory);
    
    setIsTyping(false);
    setMessages(prev => [...prev, { id: Date.now().toString(), text: responseText, sender: 'ai', time: new Date().toISOString() }]);
  };

  const suggestions = [
    'What products are low in stock?',
    'What was my latest scanned invoice?',
    'What is my total stock count?',
    'Which product has the highest stock?'
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="mb-6 shrink-0">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Bot className="text-emerald-600" /> AI Assistant
        </h1>
        <p className="text-gray-500 mt-1">Get instant insights about your live stock and GST invoices.</p>
      </div>

      <div className="flex-1 bg-white rounded-2xl border border-gray-100 premium-shadow flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={msg.id}
              className={`flex gap-4 ${msg.sender === 'user' ? 'justify-end' : ''}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200">
                  <Bot size={18} />
                </div>
              )}
              
              <div className={`max-w-[75%] rounded-2xl p-4 ${msg.sender === 'user' ? 'bg-emerald-600 text-white rounded-br-sm' : 'bg-gray-50 border border-gray-100 text-gray-800 rounded-bl-sm'}`}>
                <p className="text-sm leading-relaxed">{msg.text}</p>
                <p className={`text-[10px] mt-2 text-right ${msg.sender === 'user' ? 'text-emerald-200' : 'text-gray-400'}`}>
                  {new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>

              {msg.sender === 'user' && (
                <div className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center shrink-0 border border-gray-200">
                  <User size={18} />
                </div>
              )}
            </motion.div>
          ))}
          
          {isTyping && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200">
                <Bot size={18} />
              </div>
              <div className="bg-gray-50 border border-gray-100 rounded-2xl rounded-bl-sm p-4 flex items-center gap-1.5">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-white border-t border-gray-100">
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2 custom-scrollbar">
            {suggestions.map((s, i) => (
              <button 
                key={i}
                onClick={() => setInput(s)}
                className="whitespace-nowrap px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-full text-xs font-medium border border-emerald-200 transition-colors flex items-center gap-1.5"
              >
                <Sparkles size={12} /> {s}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about your stock or invoices..."
              className="w-full pl-6 pr-14 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:hover:bg-emerald-600 transition-colors"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
