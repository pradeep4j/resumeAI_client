import { useEffect, useRef, useState } from 'react';
import { MessageCircle, X, Send, Sparkles, Bot, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { track } from '../utils/analytics';

// Floating "ResumeAI Assistant" chat widget.
const GREETING = {
  role: 'assistant',
  content: "Hi! I'm the ResumeAI assistant. Ask me about building your resume, picking a template, AI suggestions, or your plan.",
};

export default function ChatWidget() {
  const { user } = useAuth();
  const [enabled, setEnabled] = useState(true);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  // Discover whether chat is live for this user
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
          // If server explicitly returns false for chat, set to false; otherwise keep enabled
          if (data.chat === false) setEnabled(false);
          else setEnabled(true);
        }
      })
      .catch(() => {
        // Fallback to enabled for logged in user if network status check fails
        if (!cancelled) setEnabled(true);
      });
    return () => { cancelled = true; };
  }, [user]);

  // Keep the latest message in view.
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

  const send = async (e) => {
    if (e) e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const prior = messages
      .filter((m) => m !== GREETING)
      .map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setInput('');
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

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        className="fixed bottom-5 right-5 z-[9999] w-14 h-14 rounded-full bg-[#4248f5] hover:bg-[#353bd6] text-white shadow-2xl shadow-black/30 grid place-items-center transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
        aria-label={open ? 'Close ResumeAI assistant' : 'Open ResumeAI assistant'}
        title="ResumeAI assistant"
      >
        {open ? <X className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-5 z-[9999] w-[90vw] sm:w-[380px] h-[520px] rounded-3xl spatial-glass border border-white/40 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl"
          >
            <div className="p-4 border-b border-black/5 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 grid place-items-center rounded-xl bg-[#4248f5]/10 text-[#4248f5] dark:text-[#4248f5]">
                  <Bot className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100">ResumeAI Assistant</h3>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">Ask about templates, ATS, or pricing</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {m.role === 'assistant' && (
                    <span className="w-7 h-7 shrink-0 grid place-items-center rounded-lg bg-[#4248f5]/10 text-[#4248f5] dark:text-[#4248f5] mt-0.5">
                      <Sparkles className="w-4 h-4" />
                    </span>
                  )}
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#4248f5] text-white shadow-md'
                        : 'bg-black/5 dark:bg-white/5 text-gray-800 dark:text-gray-200 border border-black/5 dark:border-white/5'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Loader2 className="w-4 h-4 animate-spin text-[#4248f5]" />
                  Thinking...
                </div>
              )}
            </div>

            <form onSubmit={send} className="p-3 border-t border-black/5 dark:border-white/10 flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question..."
                className="flex-1 px-3 py-2 text-xs rounded-xl input-surface focus:outline-none focus:ring-2 focus:ring-[#4248f5]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="w-9 h-9 shrink-0 grid place-items-center rounded-xl bg-[#4248f5] hover:bg-[#353bd6] text-white disabled:opacity-50 transition-colors cursor-pointer"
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


