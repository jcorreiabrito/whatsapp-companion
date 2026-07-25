'use client';

import { Save, Cpu, Shield } from 'lucide-react';
import { useState } from 'react';

export default function SettingsPage() {
  const [model, setModel] = useState('llama3.1');
  const [temperature, setTemperature] = useState(0.7);
  const [maxReplies, setMaxReplies] = useState(5);
  const [quietHoursStart, setQuietHoursStart] = useState(23);
  const [quietHoursEnd, setQuietHoursEnd] = useState(7);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-slate-100">System Configuration</h2>
        <p className="text-xs text-slate-400">Configure Ollama LLM execution models, guardrails parameters, and notifications.</p>
      </div>

      <div className="glass-panel p-6 rounded-xl space-y-6">
        {/* Ollama Section */}
        <div>
          <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-indigo-400 border-b border-border pb-2">
            <Cpu className="w-4 h-4" /> Ollama Local LLM Settings
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Default Chat Model</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200"
              >
                <option value="llama3.1">llama3.1 (Recommended)</option>
                <option value="qwen2.5">qwen2.5</option>
                <option value="gemma2">gemma2</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Temperature ({temperature})</label>
              <input
                type="range"
                min="0"
                max="1.5"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
        </div>

        {/* Guardrails Section */}
        <div>
          <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-purple-400 border-b border-border pb-2">
            <Shield className="w-4 h-4" /> Operational Guardrails
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Max Consecutive AI Replies</label>
              <input
                type="number"
                value={maxReplies}
                onChange={(e) => setMaxReplies(parseInt(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Quiet Hours Range</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={quietHoursStart}
                  onChange={(e) => setQuietHoursStart(parseInt(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200"
                  placeholder="Start (23)"
                />
                <span className="text-xs text-slate-400">to</span>
                <input
                  type="number"
                  value={quietHoursEnd}
                  onChange={(e) => setQuietHoursEnd(parseInt(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200"
                  placeholder="End (07)"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button className="px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm flex items-center gap-2">
            <Save className="w-4 h-4" /> Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
}
