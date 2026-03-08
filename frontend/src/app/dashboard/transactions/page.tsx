"use client";
import { useState } from 'react';
import { Mic, UploadCloud, Plus, Send, Zap } from 'lucide-react';

export default function Transactions() {
    const [activeTab, setActiveTab] = useState<'ai' | 'manual'>('ai');
    const [isRecording, setIsRecording] = useState(false);

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold leading-tight text-slate-900">Transactions</h1>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="border-b border-slate-200">
                    <nav className="flex -mb-px" aria-label="Tabs">
                        <button
                            onClick={() => setActiveTab('ai')}
                            className={`w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm flex items-center justify-center gap-2 ${activeTab === 'ai' ? 'border-indigo-500 text-indigo-600 bg-indigo-50/50' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}`}
                        >
                            <Zap size={18} />
                            AI Assistant Entry
                        </button>
                        <button
                            onClick={() => setActiveTab('manual')}
                            className={`w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm flex items-center justify-center gap-2 ${activeTab === 'manual' ? 'border-indigo-500 text-indigo-600 bg-indigo-50/50' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}`}
                        >
                            <Plus size={18} />
                            Manual Entry
                        </button>
                    </nav>
                </div>

                <div className="p-8">
                    {activeTab === 'ai' ? (
                        <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
                            <div className="text-center space-y-2">
                                <h3 className="text-lg font-medium text-slate-900">How did you spend or earn today?</h3>
                                <p className="text-slate-500">Type naturally or speak. AI will map it to the correct ledgers.</p>
                            </div>

                            <div className="space-y-4">
                                <div className="relative rounded-xl shadow-sm border border-slate-200 bg-slate-50 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 focus-within:bg-white transition-all overflow-hidden group">
                                    <textarea
                                        rows={4}
                                        className="block w-full border-0 bg-transparent p-4 text-slate-900 placeholder-slate-400 focus:ring-0 sm:text-lg resize-none"
                                        placeholder="e.g., Sold 10 shirts for $300 cash..."
                                    />
                                    <div className="p-2 flex justify-between items-center border-t border-slate-200/60 bg-white/50 group-focus-within:bg-white">
                                        <button
                                            onClick={() => setIsRecording(!isRecording)}
                                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${isRecording ? 'bg-red-50 text-red-600 border border-red-200 animate-pulse' : 'text-slate-600 hover:bg-slate-100 border border-transparent'}`}
                                        >
                                            <Mic size={18} className={isRecording ? 'animate-bounce' : ''} />
                                            {isRecording ? 'Listening...' : 'Use Voice'}
                                        </button>

                                        <button className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-sm">
                                            <Send size={18} />
                                            Process
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-6">
                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-white text-blue-600 rounded-lg shadow-sm border border-blue-100">
                                            <UploadCloud size={24} />
                                        </div>
                                        <div>
                                            <h4 className="text-slate-900 font-medium pb-1">Bill Scanner (OCR)</h4>
                                            <p className="text-sm text-slate-600 mb-4">Have a receipt? Upload it and we'll extract vendor, date, total, and GST details automatically.</p>
                                            <button className="text-sm border border-blue-200 bg-white hover:bg-blue-50 text-blue-700 px-4 py-2 rounded-lg font-medium transition-colors shadow-sm">
                                                Upload Image
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Transaction Type</label>
                                    <select className="mt-1 block w-full rounded-lg border-slate-300 border py-2 px-3 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-slate-900 shadow-sm bg-white">
                                        <option>INCOME</option>
                                        <option>EXPENSE</option>
                                        <option>TRANSFER</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Amount</label>
                                    <div className="relative mt-1 border border-slate-300 rounded-lg shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 bg-white flex items-center">
                                        <div className="pl-3 text-slate-400 font-medium">$</div>
                                        <input type="number" className="block w-full border-0 bg-transparent py-2 pl-2 pr-3 text-slate-900 placeholder:text-slate-400 focus:ring-0 sm:text-sm" placeholder="0.00" />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                                <input type="text" className="mt-1 block w-full rounded-lg border-slate-300 border py-2 px-3 text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm bg-white" placeholder="Payment for services..." />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Debit Ledger</label>
                                    <select className="mt-1 block w-full rounded-lg border-slate-300 border py-2 px-3 text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm bg-white">
                                        <option>Cash Account</option>
                                        <option>Bank Account</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Credit Ledger</label>
                                    <select className="mt-1 block w-full rounded-lg border-slate-300 border py-2 px-3 text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm bg-white">
                                        <option>Sales Revenue</option>
                                        <option>Ramesh (Customer)</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-end pt-4">
                                <button className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-sm">
                                    Save Entry
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
