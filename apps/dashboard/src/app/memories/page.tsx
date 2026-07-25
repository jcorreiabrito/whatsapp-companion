'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';

export default function MemoriesPage() {
  const [memories] = useState([
    {
      id: 'm-1',
      contactName: 'Maria Silva',
      category: 'Hobby',
      key: 'Esporte Favorito',
      value: 'Futebol e Beach Tennis',
      confidence: 1.0,
    },
    {
      id: 'm-2',
      contactName: 'Pedro Santos',
      category: 'Project',
      key: 'Projeto Atual',
      value: 'Migração para Arquitetura Monorepo',
      confidence: 0.95,
    },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Long-Term Semantic Memory</h2>
          <p className="text-xs text-slate-400">Stored facts, hobbies, preferences, and inside jokes retrieved dynamically per request.</p>
        </div>
        <button className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add Memory Fact
        </button>
      </div>

      <div className="space-y-3">
        {memories.map((mem) => (
          <div key={mem.id} className="glass-panel p-4 rounded-xl flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-100">{mem.key}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {mem.category}
                </span>
                <span className="text-xs text-slate-400">• For {mem.contactName}</span>
              </div>
              <p className="text-sm text-slate-300">{mem.value}</p>
            </div>
            <div className="text-right text-xs text-slate-400">
              <span>Confidence: </span>
              <strong className="text-emerald-400">{(mem.confidence * 100).toFixed(0)}%</strong>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
