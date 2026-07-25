'use client';

export default function ContactsPage() {
  const contactsList = [
    {
      id: 'c-1',
      name: 'Maria Silva',
      phone: '+5511999998888',
      relationship: 'Friend',
      tags: ['Friend', 'VIP'],
      health: 'Excellent',
      engagementScore: 88,
      lastTalked: 'Today',
      avgResponse: '4 mins',
    },
    {
      id: 'c-2',
      name: 'Pedro Santos',
      phone: '+5511988887777',
      relationship: 'Coworker',
      tags: ['Work', 'Project X'],
      health: 'Good',
      engagementScore: 65,
      lastTalked: '2 days ago',
      avgResponse: '12 mins',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Contacts & Relationship Analytics</h2>
          <p className="text-xs text-slate-400">Track interaction health, sentiment trends, and response metrics.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {contactsList.map((c) => (
          <div key={c.id} className="glass-panel p-5 rounded-xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-100">{c.name}</h3>
                <p className="text-xs text-slate-400">{c.phone} • {c.relationship}</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {c.health} Health
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                <p className="text-slate-400">Engagement</p>
                <p className="text-sm font-bold text-indigo-400 mt-0.5">{c.engagementScore}/100</p>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                <p className="text-slate-400">Last Talked</p>
                <p className="text-sm font-bold text-slate-200 mt-0.5">{c.lastTalked}</p>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                <p className="text-slate-400">Avg Response</p>
                <p className="text-sm font-bold text-slate-200 mt-0.5">{c.avgResponse}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              {c.tags.map((tag) => (
                <span key={tag} className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
