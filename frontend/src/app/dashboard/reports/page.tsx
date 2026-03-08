"use client";
import { Download, FileText, PieChart, TrendingUp } from 'lucide-react';

export default function Reports() {
    const reports = [
        { title: 'Profit & Loss Statement', desc: 'Summary of revenues, costs, and expenses', icon: TrendingUp },
        { title: 'Balance Sheet', desc: 'Detailed view of assets, liabilities, and equity', icon: FileText },
        { title: 'Cash Flow Statement', desc: 'Shows how changes in balance sheet accounts and income affect cash', icon: PieChart }
    ];

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold leading-tight text-slate-900">Financial Reports</h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {reports.map((report) => (
                    <div key={report.title} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow group">
                        <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <report.icon size={24} />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 mb-2">{report.title}</h3>
                        <p className="text-sm text-slate-500 mb-6">{report.desc}</p>

                        <div className="space-y-3">
                            <button className="w-full flex justify-center items-center gap-2 bg-slate-50 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-100 transition-colors border border-slate-200">
                                View Report
                            </button>
                            <button className="w-full flex justify-center items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors">
                                <Download size={16} />
                                Export PDF
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mt-8">
                <h3 className="text-lg font-semibold text-slate-900 mb-6">Generated Report Preview (P&L)</h3>

                <div className="max-w-3xl mx-auto border border-slate-200 p-8 rounded-xl bg-slate-50/50">
                    <div className="text-center mb-8">
                        <h2 className="text-xl font-bold text-slate-900">Company XYZ</h2>
                        <p className="text-slate-600">Profit and Loss Statement</p>
                        <p className="text-sm text-slate-500">For the period ending Oct 31, 2026</p>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <h4 className="font-semibold text-emerald-700 border-b border-slate-200 pb-2 mb-3">Revenue</h4>
                            <div className="flex justify-between text-sm py-1"><span className="text-slate-700">Sales Revenue</span><span>$125,000.00</span></div>
                            <div className="flex justify-between font-semibold mt-2 pt-2 border-t border-slate-200"><span className="text-slate-900">Total Revenue</span><span>$125,000.00</span></div>
                        </div>

                        <div>
                            <h4 className="font-semibold text-rose-700 border-b border-slate-200 pb-2 mb-3">Expenses</h4>
                            <div className="flex justify-between text-sm py-1"><span className="text-slate-700">Office Rent</span><span>$15,000.00</span></div>
                            <div className="flex justify-between text-sm py-1"><span className="text-slate-700">Salaries</span><span>$35,000.00</span></div>
                            <div className="flex justify-between text-sm py-1"><span className="text-slate-700">Utilities</span><span>$2,500.00</span></div>
                            <div className="flex justify-between font-semibold mt-2 pt-2 border-t border-slate-200"><span className="text-slate-900">Total Expenses</span><span>$52,500.00</span></div>
                        </div>

                        <div className="flex justify-between text-lg font-bold text-indigo-700 border-t-2 border-slate-300 pt-4 mt-6">
                            <span>Net Profit</span>
                            <span>$72,500.00</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
