import { useEffect, useRef, useState } from 'react';
import { X, Send, Sparkles, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { track } from '../utils/analytics';

const GREETING = {
  role: 'assistant',
  content: "Hi! I'm the ResumeAI assistant. Ask me about building your resume, ATS scoring, templates, or Pro AI.",
};

const QUICK_PROMPTS = [
  'Which template passes ATS best?',
  'How does Career Memory work?',
  'What is included in Pro AI?',
];

export default function ChatWidget() {
  const { user } = useAuth();
  const [enabled, setEnabled] = useState(true);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!user) {
      setEnabled(false);
      return undefined;
    }
    let cancelled = false;
    api
      .get('/api/ai/status')
      .then(({ data }) => {
        if (!cancelled && data) {
          setEnabled(data.chat !== false);
        }
      })
      .catch(() => {
        if (!cancelled) setEnabled(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  if (!user || !enabled) return null;

  const toggle = () => {
    setOpen((o) => {
      const next = !o;
      if (next) track('ai_chat_opened', {});
      return next;
    });
  };

  const sendMessage = async (textToSend) => {
    const text = (textToSend ?? input).trim();
    if (!text || loading) return;

    const prior = messages
      .filter((m) => m !== GREETING)
      .map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    if (!textToSend) setInput('');
    setLoading(true);
    track('ai_chat_message', {});

    try {
      const { data } = await api.post('/api/ai/chat', { messages: prior, message: text });
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      const code = err.response?.data?.code;
      let reply;
      if (code === 'QUOTA_EXCEEDED' || code === 'PLAN_UPGRADE_REQUIRED') {
        reply = "You've reached this month's free AI limit. Upgrade to Pro AI for unlimited chat.";
      } else if (code === 'AI_CHAT_DISABLED' || code === 'AI_NOT_CONFIGURED') {
        reply = 'The assistant is offline right now. Please try again later.';
      } else {
        reply = err.response?.data?.error || 'Something went wrong. Please try again.';
      }
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <>
      <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-[65]">
        {!open && (
          <span className="absolute inset-0 rounded-full bg-[#fc6203]/40 animate-pulse-ring pointer-events-none" />
        )}
        <motion.button
          type="button"
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.94 }}
          onClick={toggle}
          className="relative w-13 h-13 sm:w-14 sm:h-14 p-3.5 rounded-full bg-gradient-to-br from-[#fc6203] to-orange-500 text-white shadow-2xl shadow-[#fc6203]/40 grid place-items-center cursor-pointer border border-white/20"
          aria-label={open ? 'Close ResumeAI assistant' : 'Open ResumeAI assistant'}
          title="ResumeAI assistant"
        >
          {open ? <X className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
        </motion.button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="fixed bottom-20 sm:bottom-24 left-3 right-3 sm:left-auto sm:right-5 z-[65] sm:w-[390px] h-[min(74vh,520px)] rounded-3xl spatial-glass shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="p-4 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between bg-gradient-to-r from-[#fc6203]/10 via-orange-500/5 to-transparent">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 grid place-items-center rounded-xl bg-gradient-to-br from-[#fc6203] to-orange-500 text-white shadow-md shadow-[#fc6203]/25">
                  <Bot className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                    ResumeAI Assistant
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Templates, ATS tips &amp; career guidance
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-200/60 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition-colors cursor-pointer"
                aria-label="Close chat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {m.role === 'assistant' && (
                    <span className="w-7 h-7 shrink-0 grid place-items-center rounded-lg bg-[#fc6203]/12 text-[#fc6203] dark:text-[#ff8538] mt-0.5">
                      <Sparkles className="w-3.5 h-3.5" />
                    </span>
                  )}
                  <div
                    className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-gradient-to-r from-[#fc6203] to-orange-500 text-white shadow-md shadow-[#fc6203]/20 rounded-br-sm'
                        : 'bg-slate-100/90 dark:bg-white/[0.06] text-slate-800 dark:text-slate-200 border border-slate-200/70 dark:border-white/[0.08] rounded-bl-sm'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}

              {messages.length === 1 && !loading && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="text-[11px] font-medium px-2.5 py-1.5 rounded-xl bg-[#fc6203]/8 hover:bg-[#fc6203]/15 text-[#d94e00] dark:text-[#ffa46b] border border-[#fc6203]/20 transition-colors text-left"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pl-9">
                  <span className="inline-flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#fc6203] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#fc6203] animate-bounce" style={{ animationDelay: '0.15s' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#fc6203] animate-bounce" style={{ animationDelay: '0.3s' }} />
                  </span>
                  <span>Thinking…</span>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="p-3 border-t border-slate-200/80 dark:border-[#73462a]/40 flex items-center gap-2 bg-white/50 dark:bg-gradient-to-r dark:from-[#73462a]/30 dark:to-[#1e110a]/80">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about your resume…"
                className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm rounded-xl input-surface"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="w-10 h-10 shrink-0 btn-primary rounded-xl"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
