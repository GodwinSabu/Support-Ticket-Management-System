import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { FiAlertTriangle, FiCpu, FiSend, FiTrash2 } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { chatApi, errorMessage } from '../services/api';
import { Avatar, ConfirmDialog, EmptyState, PageHeader, Spinner } from '../components/ui';
import { timeAgo } from '../lib/constants';

const SUGGESTIONS = [
  'How do I create a support ticket?',
  'What do the different ticket statuses mean?',
  'When should I mark a ticket as high priority?',
  'Can I edit a ticket after submitting it?',
];

/**
 * Renders the assistant's reply with light markdown support (bold, inline
 * code, bullets) without pulling in a full markdown renderer.
 */
const AiMessage = ({ text }) => {
  const lines = text.split('\n').filter((line) => line.trim() !== '');

  // Bold, italic and inline code. Split keeps the delimiters so each run can be
  // wrapped in the right element; anything unmatched passes through as text.
  const inline = (value) =>
    value
      .split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g)
      .filter(Boolean)
      .map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
          return <em key={i}>{part.slice(1, -1)}</em>;
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return <code key={i}>{part.slice(1, -1)}</code>;
        }
        return part;
      });

  return (
    <div className="ai-prose space-y-2 text-sm leading-relaxed">
      {lines.map((line, index) => {
        const trimmed = line.trim();

        // Horizontal rule
        if (/^([-*_])\1{2,}$/.test(trimmed)) {
          return (
            <hr key={index} className="my-3 border-slate-200 dark:border-slate-700" />
          );
        }

        // Markdown heading (### Foo)
        const heading = trimmed.match(/^#{1,6}\s+(.*)$/);
        if (heading) {
          return (
            <p key={index} className="pt-1 font-semibold text-slate-900 dark:text-white">
              {inline(heading[1])}
            </p>
          );
        }

        const bullet = trimmed.match(/^[-*•]\s+(.*)$/);
        if (bullet) {
          return (
            <div key={index} className="flex gap-2">
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
              <span>{inline(bullet[1])}</span>
            </div>
          );
        }

        const numbered = trimmed.match(/^(\d+)[.)]\s+(.*)$/);
        if (numbered) {
          return (
            <div key={index} className="flex gap-2">
              <span className="shrink-0 font-semibold text-brand-500">{numbered[1]}.</span>
              <span>{inline(numbered[2])}</span>
            </div>
          );
        }

        return <p key={index}>{inline(line)}</p>;
      })}
    </div>
  );
};

const Chatbot = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    let active = true;

    chatApi
      .history()
      .then(({ data }) => active && setMessages(data.data))
      .catch((error) => active && toast.error(errorMessage(error, 'Could not load your chat history.')))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  // Keep the newest exchange in view as the conversation grows.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  const send = async (text) => {
    const message = text.trim();
    if (!message || sending) return;

    setInput('');
    setSending(true);

    // Optimistic bubble so the user sees their message immediately.
    const pendingId = `pending-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { _id: pendingId, userMessage: message, aiResponse: null, createdAt: new Date().toISOString() },
    ]);

    try {
      const { data } = await chatApi.send(message);
      setMessages((prev) => prev.map((m) => (m._id === pendingId ? data.data : m)));
    } catch (error) {
      // Drop the optimistic bubble and restore the text so nothing is lost.
      setMessages((prev) => prev.filter((m) => m._id !== pendingId));
      setInput(message);
      toast.error(errorMessage(error, 'The assistant could not answer. Please try again.'));
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleClear = async () => {
    setClearing(true);
    try {
      await chatApi.clear();
      setMessages([]);
      toast.success('Chat history cleared');
    } catch (error) {
      toast.error(errorMessage(error, 'Could not clear your chat history.'));
    } finally {
      setClearing(false);
      setConfirmOpen(false);
    }
  };

  const onKeyDown = (e) => {
    // Enter sends, Shift+Enter inserts a newline.
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        title="AI Assistant"
        subtitle="Ask about tickets, statuses or how to use the app. Powered by Google Gemini."
        icon={FiCpu}
      >
        {messages.length > 0 && (
          <button onClick={() => setConfirmOpen(true)} className="btn-secondary btn-sm">
            <FiTrash2 className="h-3.5 w-3.5" />
            Clear history
          </button>
        )}
      </PageHeader>

      <div className="card flex h-[min(70vh,640px)] flex-col overflow-hidden">
        {/* ---------------------------- Transcript --------------------------- */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <Spinner className="h-6 w-6 text-brand-500" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center">
              <EmptyState
                icon={FiCpu}
                title="Ask me anything about support"
                description="I can explain how tickets work, what each status means, and how to get your issue resolved faster."
              />
              <div className="grid w-full max-w-lg gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => send(suggestion)}
                    className="rounded-xl border border-slate-200 bg-white p-3 text-left text-sm text-slate-700
                               transition hover:border-brand-300 hover:shadow-sm dark:border-slate-800
                               dark:bg-slate-900 dark:text-slate-300 dark:hover:border-brand-700"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message._id} className="space-y-4">
                {/* User turn */}
                <div className="flex items-start justify-end gap-3">
                  <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-brand-600 px-4 py-2.5 text-sm text-white shadow-sm">
                    <p className="whitespace-pre-wrap">{message.userMessage}</p>
                    <p className="mt-1 text-right text-[11px] text-white/60">
                      {timeAgo(message.createdAt)}
                    </p>
                  </div>
                  <Avatar name={user.fullName} size="sm" />
                </div>

                {/* Assistant turn */}
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-sm">
                    <FiCpu className="h-4 w-4" />
                  </span>
                  <div
                    className="max-w-[80%] rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3
                               text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200"
                  >
                    {message.aiResponse === null ? (
                      <div className="flex items-center gap-1.5 py-1" aria-label="Assistant is typing">
                        {[0, 1, 2].map((i) => (
                          <span
                            key={i}
                            className="h-2 w-2 animate-typing rounded-full bg-slate-400 dark:bg-slate-500"
                            style={{ animationDelay: `${i * 0.15}s` }}
                          />
                        ))}
                      </div>
                    ) : (
                      <AiMessage text={message.aiResponse} />
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={endRef} />
        </div>

        {/* ----------------------------- Composer ---------------------------- */}
        <div className="border-t border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-end gap-2"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              maxLength={1000}
              placeholder="Ask a question…  (Enter to send, Shift+Enter for a new line)"
              className="input max-h-32 resize-none py-3"
              disabled={sending}
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="btn-primary h-[46px] shrink-0 px-4"
              aria-label="Send message"
            >
              {sending ? <Spinner className="h-4 w-4" /> : <FiSend className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-2 flex items-center gap-1.5 px-1 text-[11px] text-muted">
            <FiAlertTriangle className="h-3 w-3" />
            AI responses can be inaccurate. Raise a ticket for anything account-specific.
          </p>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleClear}
        busy={clearing}
        title="Clear chat history?"
        confirmLabel="Clear history"
        message="Every message in this conversation will be permanently deleted from your account. This cannot be undone."
      />
    </div>
  );
};

export default Chatbot;
