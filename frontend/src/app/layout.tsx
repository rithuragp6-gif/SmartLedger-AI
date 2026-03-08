import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "../components/Sidebar";
import { ToastProvider } from "../components/ToastProvider";

export const metadata: Metadata = {
  title: "SmartLedger AI - Intelligent Accounting",
  description: "AI-powered accounting for small businesses and freelancers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 text-slate-900">
        <ToastProvider>
          <div className="flex h-screen overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-y-auto w-full h-full bg-slate-50 relative">
              {children}
            </main>
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
