'use client';

import { useState } from 'react';
import {
  ShieldAlert,
  UserCheck,
  Zap,
  CheckCircle2,
  AlertTriangle,
  PauseCircle,
  PlayCircle,
  Send,
  Sparkles,
} from 'lucide-react';

interface ContactItem {
  id: string;
  name: string;
  phoneNumber: string;
  relationship: string;
  status: 'ActiveAI' | 'HumanTakeover' | 'Escalated' | 'WaitingApproval';
  conversationTone: string;
}

interface MessageItem {
  id: string;
  sender: 'User' | 'Contact' | 'AI';
  content: string;
  timestamp: string;
  aiGenerated?: boolean;
}

export default function ControlRoomPage() {
  const [contacts, setContacts] = useState<ContactItem[]>([
    {
      id: 'c-1',
      name: 'Maria Silva',
      phoneNumber: '+5511999998888',
      relationship: 'Friend',
      status: 'ActiveAI',
      conversationTone: 'Casual',
    },
    {
      id: 'c-2',
      name: 'Pedro Santos',
      phoneNumber: '+5511988887777',
      relationship: 'Coworker',
      status: 'Escalated',
      conversationTone: 'Professional',
    },
  ]);

  const [selectedContact, setSelectedContact] = useState<ContactItem | null>(contacts[0]);
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: 'm-1',
      sender: 'Contact',
      content: 'E aí João, você conseguiu dar uma olhada no projeto ontem?',
      timestamp: '10:14',
    },
    {
      id: 'm-2',
      sender: 'AI',
      content: 'Opa Maria! Consegui sim, dei uma revisada rápida. Deixa eu ver se consigo finalizar os detalhes mais tarde e te aviso!',
      timestamp: '10:15',
      aiGenerated: true,
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');

  const toggleTakeover = async (contactId: string, currentStatus: string) => {
    const action = currentStatus === 'HumanTakeover' ? 'resume' : 'takeover';
    const newStatus = action === 'takeover' ? 'HumanTakeover' : 'ActiveAI';

    setContacts((prev) =>
      prev.map((c) => (c.id === contactId ? { ...c, status: newStatus } : c))
    );

    if (selectedContact?.id === contactId) {
      setSelectedContact((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim() || !selectedContact) return;

    const newMsg: MessageItem = {
      id: 'm-' + Date.now(),
      sender: 'User',
      content: inputMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      aiGenerated: false,
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputMessage('');
  };

  return (
    <div className="space-y-6">
      {/* Stat Cards Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Active AI Assistant</p>
            <h3 className="text-2xl font-bold text-emerald-400 mt-1">
              {contacts.filter((c) => c.status === 'ActiveAI').length}
            </h3>
          </div>
          <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Zap className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Escalated / Urgent</p>
            <h3 className="text-2xl font-bold text-amber-400 mt-1">
              {contacts.filter((c) => c.status === 'Escalated').length}
            </h3>
          </div>
          <div className="p-3 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Human Takeover Active</p>
            <h3 className="text-2xl font-bold text-purple-400 mt-1">
              {contacts.filter((c) => c.status === 'HumanTakeover').length}
            </h3>
          </div>
          <div className="p-3 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Local Ollama Status</p>
            <h3 className="text-2xl font-bold text-indigo-400 mt-1">Online</h3>
          </div>
          <div className="p-3 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Split-Pane Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-230px)]">
        {/* Contact List Pane */}
        <div className="glass-panel rounded-xl p-4 flex flex-col overflow-hidden">
          <h2 className="text-sm font-semibold text-slate-300 mb-3 px-1">Active WhatsApp Conversations</h2>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                onClick={() => setSelectedContact(contact)}
                className={`p-3 rounded-xl cursor-pointer transition-all border ${
                  selectedContact?.id === contact.id
                    ? 'bg-slate-800/80 border-indigo-500/50'
                    : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-sm text-slate-100">{contact.name}</span>
                  {contact.status === 'ActiveAI' && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> AI Active
                    </span>
                  )}
                  {contact.status === 'Escalated' && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Escalated
                    </span>
                  )}
                  {contact.status === 'HumanTakeover' && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1">
                      <UserCheck className="w-3 h-3" /> Human Mode
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{contact.relationship} • {contact.conversationTone}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleTakeover(contact.id, contact.status);
                    }}
                    className="text-[11px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1"
                  >
                    {contact.status === 'HumanTakeover' ? (
                      <>
                        <PlayCircle className="w-3 h-3 text-emerald-400" /> Resume AI
                      </>
                    ) : (
                      <>
                        <PauseCircle className="w-3 h-3 text-purple-400" /> Take Over
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Timeline & Control Room Pane */}
        <div className="lg:col-span-2 glass-panel rounded-xl flex flex-col overflow-hidden">
          {selectedContact ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-border flex items-center justify-between bg-slate-900/40">
                <div>
                  <h3 className="font-bold text-base text-slate-100">{selectedContact.name}</h3>
                  <p className="text-xs text-slate-400">{selectedContact.phoneNumber} • Tone: {selectedContact.conversationTone}</p>
                </div>
                <button
                  onClick={() => toggleTakeover(selectedContact.id, selectedContact.status)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    selectedContact.status === 'HumanTakeover'
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-purple-600 hover:bg-purple-500 text-white'
                  }`}
                >
                  {selectedContact.status === 'HumanTakeover' ? (
                    <>
                      <PlayCircle className="w-4 h-4" /> Allow AI to Resume
                    </>
                  ) : (
                    <>
                      <PauseCircle className="w-4 h-4" /> 1-Click Take Over
                    </>
                  )}
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/20">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[80%] ${
                      msg.sender === 'Contact' ? 'self-start' : 'self-end'
                    }`}
                  >
                    <div
                      className={`p-3 rounded-2xl text-sm ${
                        msg.sender === 'Contact'
                          ? 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700'
                          : msg.aiGenerated
                          ? 'bg-indigo-600/90 text-white rounded-tr-none border border-indigo-400/30'
                          : 'bg-emerald-600 text-white rounded-tr-none'
                      }`}
                    >
                      <p>{msg.content}</p>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1 px-1">
                      <span>{msg.timestamp}</span>
                      {msg.aiGenerated && (
                        <span className="text-indigo-300 font-medium">• Sent by AI Proxy</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Chat Input Bar */}
              <div className="p-3 border-t border-border bg-slate-900/60 flex items-center gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder={
                    selectedContact.status === 'HumanTakeover'
                      ? 'Type manual reply as João...'
                      : 'AI is active. Typing will automatically switch to manual Takeover mode...'
                  }
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={handleSendMessage}
                  className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">
              Select a conversation to view control panel
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
