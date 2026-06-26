import { useEffect, useRef, useState } from 'react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { track } from '../utils/analytics';

// Floating "ResumeAI Assistant" chat widget. Self-contained and SAFE:
// - Only renders for a logged-in user when chat is live (GET /api/ai/status -> { chat: true },
//   which is gated server-side behind AI_SUGGEST_ENABLED + a configured provider).
// - Free for any logged-in user, metered like /enhance (Free = monthly AI cap, Pro = unlimited);
//   hitting the cap returns 402 QUOTA_EXCEEDED and the global UpgradeModal opens via api.js.
const GREETING = {
  role: 'assistant',
  content: "Hi! I'm the ResumeAI assistant. Ask me about building your resume, picking a template, AI suggestions, or your plan.",
};

export default function ChatWidget() {
  const { user } = useAuth();
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  // Discover whether chat is live for this logged-in user (env flag + provider configured).
  useEffect(() => {
    if (!user) {
      setEnabled(false);
      return undefined;
    }
    let cancelled = false;
    api
      .get('/api/ai/status')
      .then(({ data }) => { if (!cancelled) setEnabled(Boolean(data && data.chat)); })
      .catch(() => { if (!cancelled) setEnabled(false); });
    return () => { cancelled = true; };
  }, [user]);

  // Keep the latest message in view.
  useEffect(() => {
    if (open && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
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

    // Conversation so far (drop the canned greeting) becomes context; `text` is the new turn.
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
        // Free monthly AI cap reached; the global UpgradeModal opens via the api.js 402 interceptor.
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
        className="fixed bottom-5 right-5 z-[50] w-14 h-14 rounded-full bg-teal-600 hover:bg-teal-500 text-white shadow-xl shadow-black/20 grid place-items-center transition-colors"
        aria-label={open ? 'Close ResumeAI assistant' : 'Open ResumeAI assistant'}
        title="ResumeAI assistant"
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-5 z-[50] w-[92vw] max-w-sm h-[28rem] max-h-[70vh] glass-effect rounded-3xl flex flex-col overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-white/30 dark:border-white/10">
            <span className="w-8 h-8 grid place-items-center rounded-xl bg-teal-600/10 text-teal-600 dark:text-teal-400">
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">ResumeAI Assistant</p>
              <p className="text-xs text-subtle">Resume help, on demand</p>
            </div>
            <button
              type="button"
              onClick={toggle}
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4 text-gray-500 dark:text-gray-300" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-teal-600 text-white'
                      : 'glass-effect text-gray-700 dark:text-gray-200'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="glass-effect rounded-2xl px-3 py-2 text-sm text-subtle">Thinking…</div>
              </div>
            )}
          </div>

          <form onSubmit={send} className="p-2 border-t border-white/30 dark:border-white/10 flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your resume…"
              disabled={loading}
              className="flex-1 input-surface rounded-xl px-3 py-2 text-sm outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-9 h-9 shrink-0 grid place-items-center rounded-xl bg-teal-600 hover:bg-teal-500 text-white disabled:opacity-50 transition-colors"
              aria-label="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
