"use client";
import { Receipt, FileText, Download } from 'lucide-react';

export default function Invoices() {
    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold leading-tight text-slate-900">Invoices</h1>
                <button className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-sm">
                    <Receipt size={18} />
                    Create New Invoice
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-200">
                        <h3 className="font-semibold text-slate-900">Recent Invoices</h3>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
                                        <FileText size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-slate-900">Acme Corp Ltd.</h4>
                                        <p className="text-sm text-slate-500">INV-2026-00{i} • Oct 1{i}, 2026</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="text-right">
                                        <p className="font-semibold text-slate-900">${(Math.random() * 1000 + 100).toFixed(2)}</p>
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                                            Paid
                                        </span>
                                    </div>
                                    <button className="text-slate-400 hover:text-indigo-600 transition-colors">
                                        <Download size={20} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 h-fit">
                    <h3 className="font-semibold text-slate-900 mb-6">Quick Invoice Generator</h3>
                    <form className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Customer Name</label>
                            <input type="text" className="block w-full rounded-lg border-slate-300 border py-2 px-3 text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm bg-white" placeholder="Client Name" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Product/Service</label>
                            <input type="text" className="block w-full rounded-lg border-slate-300 border py-2 px-3 text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm bg-white" placeholder="Web Design" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Price</label>
                                <input type="number" className="block w-full rounded-lg border-slate-300 border py-2 px-3 text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm bg-white" placeholder="0.00" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">GST (%)</label>
                                <input type="number" className="block w-full rounded-lg border-slate-300 border py-2 px-3 text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm bg-white" placeholder="18" />
                            </div>
                        </div>
                        <div className="pt-4">
                            <button className="w-full bg-slate-900 flex justify-center items-center gap-2 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-slate-800 transition-colors shadow-sm">
                                Generate & Download PDF
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
