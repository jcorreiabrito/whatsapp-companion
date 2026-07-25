import './globals.css';
import Link from 'next/link';
import { MessageSquare, Users, Database, Settings, ShieldAlert, Cpu } from 'lucide-react';

export const metadata = {
  title: "João's AI WhatsApp Companion",
  description: 'Production Local-First AI Assistant & Control Center',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex h-screen overflow-hidden bg-background text-slate-100">
        {/* Sidebar Navigation */}
        <aside className="w-64 glass-panel flex flex-col justify-between p-4 border-r border-border">
          <div>
            {/* Header / Brand */}
            <div className="flex items-center gap-3 px-2 py-3 mb-6">
              <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                <Cpu className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-bold text-base tracking-wide text-white">João AI Companion</h1>
                <p className="text-xs text-slate-400">WhatsApp Local Proxy</p>
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="space-y-1">
              <Link
                href="/"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors hover:bg-slate-800/60 text-slate-200 hover:text-white"
              >
                <MessageSquare className="w-4 h-4 text-indigo-400" />
                Control Room
              </Link>
              <Link
                href="/contacts"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors hover:bg-slate-800/60 text-slate-400 hover:text-white"
              >
                <Users className="w-4 h-4 text-emerald-400" />
                Contacts & Analytics
              </Link>
              <Link
                href="/memories"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors hover:bg-slate-800/60 text-slate-400 hover:text-white"
              >
                <Database className="w-4 h-4 text-amber-400" />
                Long-Term Memory
              </Link>
              <Link
                href="/settings"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors hover:bg-slate-800/60 text-slate-400 hover:text-white"
              >
                <Settings className="w-4 h-4 text-purple-400" />
                System Settings
              </Link>
            </nav>
          </div>

          {/* Footer Notice */}
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-400">
            <div className="flex items-center gap-2 mb-1 text-slate-300 font-semibold">
              <ShieldAlert className="w-3.5 h-3.5 text-emerald-400" />
              Local-First AI
            </div>
            Ollama execution active. No cloud LLM APIs.
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Top Bar Status */}
          <header className="h-16 glass-panel border-b border-border px-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <span className="text-sm font-medium text-slate-300">WhatsApp Engine Connected</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-400">
              <span>Model: <strong className="text-slate-200 font-semibold">llama3.1</strong></span>
              <span>•</span>
              <span>Ollama: <strong className="text-emerald-400 font-semibold">http://localhost:11434</strong></span>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-6">{children}</div>
        </main>
      </body>
    </html>
  );
}
