"use client";
import { useState } from 'react';
import { Bot, Send, X, Loader2 } from 'lucide-react';

export default function AIChatPanel() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Hi! I am SmartLedger AI. I can help you record transactions or answer questions about your finances. What do you want to do?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const sendMessage = async () => {
        if (!input.trim()) return;

        const userMsg = input;
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setInput('');
        setIsLoading(true);

        // Simulate AI response since backend isn't connected
        setTimeout(() => {
            setMessages(prev => [...prev, { role: 'assistant', content: `I've processed your request regarding: "${userMsg}". Your ledgers have been updated.` }]);
            setIsLoading(false);
        }, 1500);
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 rounded-full shadow-lg flex items-center justify-center text-white hover:bg-indigo-700 transition-all hover:scale-105 z-50"
            >
                <Bot size={28} />
            </button>
        );
    }

    return (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden z-50 animate-fade-in">
            {/* Header */}
            <div className="bg-indigo-600 p-4 flex items-center justify-between text-white">
                <div className="flex items-center gap-2">
                    <Bot size={24} />
                    <h3 className="font-semibold">SmartLedger AI</h3>
                </div>
                <button onClick={() => setIsOpen(false)} className="hover:text-indigo-200 transition-colors">
                    <X size={24} />
                </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-2xl ${msg.role === 'user'
                                ? 'bg-indigo-600 text-white rounded-tr-sm'
                                : 'bg-white text-slate-800 border border-slate-200 rounded-tl-sm shadow-sm'
                            }`}>
                            <p className="text-sm">{msg.content}</p>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-tl-sm shadow-sm">
                            <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
                        </div>
                    </div>
                )}
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-slate-200">
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-shadow">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                        placeholder="Type a transaction or question..."
                        className="flex-1 bg-transparent border-none outline-none text-sm text-slate-800 placeholder-slate-400"
                    />
                    <button
                        onClick={sendMessage}
                        disabled={!input.trim() || isLoading}
                        className="text-indigo-600 hover:text-indigo-800 disabled:opacity-50 transition-colors"
                    >
                        <Send size={20} />
                    </button>
                </div>
                <div className="mt-2 text-xs text-center text-slate-400">
                    Try: "Paid 1200 for electricity bill"
                </div>
            </div>
        </div>
    );
}
