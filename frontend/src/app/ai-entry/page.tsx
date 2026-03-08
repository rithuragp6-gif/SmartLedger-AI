"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "../../components/ToastProvider";

// The structure we expect back from the AI prediction
interface AIEntryResponse {
    description: string;
    debit_ledger_id: number;
    credit_ledger_id: number;
    amount: number;
    debit_ledger_name?: string; // Optional nice-to-have if your AI returns names
    credit_ledger_name?: string;
}

export default function AIEntryPage() {
    const router = useRouter();
    const { showToast } = useToast();

    const [inputText, setInputText] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [generatedEntry, setGeneratedEntry] = useState<AIEntryResponse | null>(null);

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        setIsGenerating(true);
        setGeneratedEntry(null); // Clear previous

        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
            const res = await fetch(`${baseUrl}/ai-entry`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: inputText }),
            });

            if (res.ok) {
                const data = await res.json();
                setGeneratedEntry(data);
                showToast("Entry generated successfully!", "success");
            } else {
                const errorData = await res.json();
                showToast(`Failed to generate entry: ${JSON.stringify(errorData)}`, "error");
            }
        } catch (error) {
            console.error("Error generating AI entry:", error);
            showToast("Network error connecting to AI engine.", "error");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSaveTransaction = async () => {
        if (!generatedEntry) return;

        setIsSaving(true);

        // We append today's date so it fits the standard Transactions table requirement
        const payload = {
            date: new Date().toISOString().split("T")[0],
            description: generatedEntry.description || inputText,
            debit_ledger_id: generatedEntry.debit_ledger_id,
            credit_ledger_id: generatedEntry.credit_ledger_id,
            amount: generatedEntry.amount,
        };

        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
            const res = await fetch(`${baseUrl}/transactions`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                showToast("Transaction successfully saved!", "success");
                // Reset everything
                setInputText("");
                setGeneratedEntry(null);
                // Optionally redirect to transactions page to see it
                router.push("/transactions");
            } else {
                const errorData = await res.json();
                showToast(`Failed to save transaction: ${JSON.stringify(errorData)}`, "error");
            }
        } catch (error) {
            console.error("Error saving transaction:", error);
            showToast("Network error trying to save transaction.", "error");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-transparent p-6 font-sans text-slate-900 pb-12">
            <div className="max-w-4xl mx-auto pt-2">
                <header className="mb-8 text-center md:text-left">
                    <div className="flex items-center gap-3 mb-2 justify-center md:justify-start">
                        <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 2v4"></path>
                                <path d="M12 18v4"></path>
                                <path d="M4.93 4.93l2.83 2.83"></path>
                                <path d="M16.24 16.24l2.83 2.83"></path>
                                <path d="M2 12h4"></path>
                                <path d="M18 12h4"></path>
                                <path d="M4.93 19.07l2.83-2.83"></path>
                                <path d="M16.24 7.76l2.83-2.83"></path>
                            </svg>
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight">AI Accounting Entry</h1>
                    </div>
                    <p className="text-slate-500 mt-1">Describe a transaction in plain English, and AI will do the math.</p>
                </header>

                <div className="grid grid-cols-1 gap-8">
                    {/* Input Section */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-300">
                        <div className="p-1 border-b border-indigo-100 bg-gradient-to-r from-indigo-500 to-purple-500"></div>

                        <form onSubmit={handleGenerate} className="p-6 md:p-8">
                            <label htmlFor="ai-input" className="block text-sm font-semibold text-slate-700 mb-3">
                                Describe the transaction
                            </label>

                            <div className="relative">
                                <textarea
                                    id="ai-input"
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    placeholder="e.g., Paid electricity bill 1200 or Received $500 for consulting services"
                                    className="w-full h-32 px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-colors resize-none text-lg text-slate-800 placeholder:text-slate-400"
                                    required
                                />

                                <div className="absolute bottom-4 right-4">
                                    <button
                                        type="submit"
                                        disabled={isGenerating || !inputText.trim()}
                                        className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all shadow-sm active:scale-95 group"
                                    >
                                        {isGenerating ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                Generating...
                                            </>
                                        ) : (
                                            <>
                                                Generate Entry
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 group-hover:translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <line x1="5" y1="12" x2="19" y2="12"></line>
                                                    <polyline points="12 5 19 12 12 19"></polyline>
                                                </svg>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Results Card */}
                    {generatedEntry && (
                        <div className="bg-white rounded-2xl shadow-lg border border-indigo-100 overflow-hidden animate-in slide-in-from-bottom-4 duration-500 ease-out">
                            <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-indigo-50/50 to-purple-50/50">
                                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                    Generated Journal Entry
                                </h3>
                            </div>

                            <div className="p-6 md:p-8">
                                <div className="mb-6 pb-6 border-b border-slate-100">
                                    <p className="text-sm font-medium text-slate-500 mb-1">Extracted Description</p>
                                    <p className="text-lg font-medium text-slate-900 border-l-[3px] border-indigo-500 pl-3">
                                        {generatedEntry.description || inputText}
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                    <div className="p-5 bg-slate-50 rounded-xl border border-slate-100 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 16 16 12 12 8"></polyline><line x1="8" y1="12" x2="16" y2="12"></line></svg>
                                        </div>
                                        <label className="block text-sm font-semibold text-slate-800 mb-3 flex items-center gap-1.5">
                                            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                                            Debit Account
                                        </label>
                                        <div className="text-lg font-medium text-slate-900">
                                            {generatedEntry.debit_ledger_name || `Ledger ID: ${generatedEntry.debit_ledger_id}`}
                                        </div>
                                        <div className="text-3xl font-bold font-mono text-indigo-600 mt-2">
                                            ${generatedEntry.amount.toFixed(2)}
                                        </div>
                                    </div>

                                    <div className="p-5 bg-slate-50 rounded-xl border border-slate-100 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 8 8 12 12 16"></polyline><line x1="16" y1="12" x2="8" y2="12"></line></svg>
                                        </div>
                                        <label className="block text-sm font-semibold text-slate-800 mb-3 flex items-center gap-1.5">
                                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                            Credit Account
                                        </label>
                                        <div className="text-lg font-medium text-slate-900">
                                            {generatedEntry.credit_ledger_name || `Ledger ID: ${generatedEntry.credit_ledger_id}`}
                                        </div>
                                        <div className="text-3xl font-bold font-mono text-emerald-600 mt-2">
                                            ${generatedEntry.amount.toFixed(2)}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-3 justify-end items-center">
                                    <button
                                        onClick={() => setGeneratedEntry(null)}
                                        disabled={isSaving}
                                        className="w-full sm:w-auto px-6 py-2.5 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                                    >
                                        Discard
                                    </button>
                                    <button
                                        onClick={handleSaveTransaction}
                                        disabled={isSaving}
                                        className="w-full sm:w-auto px-8 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all shadow-md active:scale-95 flex justify-center items-center gap-2"
                                    >
                                        {isSaving ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                Confirm and Save
                                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
