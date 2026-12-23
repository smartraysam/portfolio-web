'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, X, Send, User } from 'lucide-react';

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h1 className="text-sm font-bold text-white mt-2.5 mb-1.5 first:mt-0">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-[13px] font-bold text-white mt-2.5 mb-1.5 first:mt-0">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-xs font-bold text-sky-300 mt-2 mb-1 first:mt-0">{children}</h3>
  ),
  h4: ({ children }) => (
    <h4 className="text-xs font-semibold text-slate-100 mt-2 mb-1 first:mt-0">{children}</h4>
  ),
  p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
  ul: ({ children }) => (
    <ul className="list-disc pl-4 mb-2 last:mb-0 space-y-1 marker:text-sky-400">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-4 mb-2 last:mb-0 space-y-1 marker:text-sky-400">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
  em: ({ children }) => <em className="italic text-slate-300">{children}</em>,
  a: ({ href, children }) => {
    const isExternal = href?.startsWith('http://') || href?.startsWith('https://');
    return (
      <a
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        className="text-sky-400 hover:text-sky-300 underline underline-offset-2 break-words"
      >
        {children}
      </a>
    );
  },
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-sky-500/50 pl-3 my-2 text-slate-300 italic">
      {children}
    </blockquote>
  ),
  code: ({ className, children, ...props }) => {
    const isBlock = Boolean(className?.includes('language-'));
    if (isBlock) {
      return (
        <code className={`font-mono text-[11px] text-sky-200 ${className ?? ''}`} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code
        className="px-1.5 py-0.5 rounded bg-slate-800/90 border border-slate-700/70 font-mono text-[11px] text-sky-300"
        {...props}
      >
        {children}
      </code>
    );
  },
  pre: ({ children }) => (
    <pre className="my-2 p-2.5 rounded-xl bg-slate-950/90 border border-slate-800 overflow-x-auto">
      {children}
    </pre>
  ),
  hr: () => <hr className="my-2.5 border-slate-800" />,
  table: ({ children }) => (
    <div className="my-2 overflow-x-auto">
      <table className="w-full border-collapse text-[11px]">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-slate-800 bg-slate-950/80 px-2 py-1 text-left font-semibold text-slate-100">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border border-slate-800 px-2 py-1 text-slate-300">{children}</td>
  ),
};

export function AIAssistantDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status, error, clearError } = useChat<UIMessage>({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
    messages: [
      {
        id: 'welcome',
        role: 'assistant',
        parts: [
          {
            type: 'text',
            text: `👋 Hello! I am **Samuel's AI Engineering Twin**. 

I can give you an executive pitch on his 8+ years of experience, explain the system design of his projects (like **Fenris LiveStream**, **SellersPro**, or his work at **HP Inc.**), or dive deep into his architectural decisions and tech stack.

How can I help you today?`,
          },
        ],
      },
    ],
  });

  const isLoading = status === 'submitted' || status === 'streaming';

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    if (error) clearError();
    sendMessage({ text: trimmed });
    setInput('');
  };

  const quickPrompts = [
    { label: '⚡ 30s Recruiter Pitch', prompt: 'Give me the 30-second executive pitch on Samuel for a technical recruiter.' },
    { label: '🎥 Fenris LiveStream Architecture', prompt: 'Explain the architecture and AWS IVS video pipeline of Fenris Media.' },
    { label: '🛍️ SellersPro PgVector RAG', prompt: 'How does the autonomous AI agent and PgVector RAG work in SellersPro?' },
    { label: '🔒 Why are projects NDA?', prompt: 'Why are some of Samuel\'s projects marked Private / Client Architecture?' },
    { label: '🛠️ Core Tech Stack', prompt: 'What are Samuel\'s primary languages, databases, and frameworks?' },
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSelectPrompt = (promptText: string) => {
    setInput(promptText);
  };

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
          <button
            onClick={() => setIsOpen(true)}
            className="group relative flex items-center gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-full bg-slate-900 border border-sky-500/40 text-white font-mono text-xs shadow-2xl hover:border-sky-400 hover:scale-105 active:scale-95 transition-all duration-300 backdrop-blur-xl"
            aria-label="Open AI Assistant"
          >
            {/* Animated Glow Halo */}
            <span className="absolute -inset-0.5 rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 opacity-30 group-hover:opacity-60 blur-sm transition duration-300" />
            
            <div className="relative flex items-center gap-2">
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400">
                <Bot className="w-3 sm:w-3.5 h-3 sm:h-3.5 animate-pulse" />
              </div>
              <span className="font-semibold text-slate-100 text-xs">Ask AI</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
            </div>
          </button>
        </div>
      )}

      {/* Floating Chat Widget */}
      {isOpen && (
        <>
          {/* Mobile backdrop */}
          <div 
            className="sm:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity" 
            onClick={() => setIsOpen(false)} 
          />

          <div className="fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-6 sm:right-6 z-50 w-auto sm:w-[420px] h-[520px] max-h-[85vh] sm:max-h-[600px] bg-[#0a0e17] border border-slate-800/90 rounded-2xl shadow-2xl shadow-black/80 flex flex-col justify-between text-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
            
            {/* Header */}
            <div className="p-3.5 sm:p-4 border-b border-slate-800/80 bg-[#0c121e]/90 backdrop-blur-md flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 font-mono">
                    <span>Samuel&apos;s AI Twin</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Grounded in Samuel&apos;s Systems
                  </span>
                </div>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800/60 hover:bg-slate-700/60 text-slate-400 hover:text-white transition-colors"
                aria-label="Close Assistant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3.5 text-xs leading-relaxed">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {m.role === 'assistant' && (
                    <div className="w-6 h-6 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div
                    className={`max-w-[88%] sm:max-w-[85%] rounded-2xl p-3 sm:p-3.5 ${
                      m.role === 'user'
                        ? 'bg-sky-500 text-slate-950 font-medium rounded-tr-none whitespace-pre-wrap'
                        : 'bg-slate-900/90 border border-slate-800 text-slate-200 rounded-tl-none break-words'
                    }`}
                  >
                    {m.role === 'assistant' ? (
                      <div className="min-w-0">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={markdownComponents}
                        >
                          {m.parts
                            .filter(
                              (part): part is Extract<typeof part, { type: 'text' }> =>
                                part.type === 'text'
                            )
                            .map((part) => part.text)
                            .join('')}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <div>
                        {m.parts
                          .filter(
                            (part): part is Extract<typeof part, { type: 'text' }> =>
                              part.type === 'text'
                          )
                          .map((part, idx) => (
                            <span key={idx}>{part.text}</span>
                          ))}
                      </div>
                    )}
                  </div>

                  {m.role === 'user' && (
                    <div className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-0.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-2.5 items-center text-slate-400 text-xs font-mono">
                  <div className="w-6 h-6 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
                    <Bot className="w-3.5 h-3.5 animate-spin" />
                  </div>
                  <span>Streaming response...</span>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300 font-mono">
                  Failed to get a response: {error.message || 'Please try again.'}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompt Suggestions */}
            <div className="px-3.5 py-2 border-t border-slate-800/60 bg-slate-950/40">
              <div className="text-[10px] font-mono text-slate-500 mb-1.5 uppercase">Suggested Questions:</div>
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {quickPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectPrompt(p.prompt)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-mono whitespace-nowrap border border-slate-800 transition-colors shrink-0 active:scale-[0.98]"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Footer */}
            <form
              onSubmit={handleSubmit}
              className="p-2.5 sm:p-3 border-t border-slate-800/80 bg-[#0c121e] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about Samuel's systems..."
                className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-base sm:text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-colors font-mono"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="p-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-bold transition-all shrink-0 active:scale-95"
                aria-label="Send message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

          </div>
        </>
      )}
    </>
  );
}
