import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2, MessageSquare, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/src/components/ui/button';
import { Textarea } from '@/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import { useAuth } from '@/src/app/authContext';
import { adminApi, publicApi } from '@/src/services/api';
import { getRealtimeSocket } from '@/src/services/realtime';
import type { ApplicationChatMessage } from '@/src/types/foundation';

function formatMessageTime(value: string, language: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return date.toLocaleString(language === 'rw' ? 'rw-RW' : 'en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return date.toLocaleString();
  }
}

function ChatThread({
  applicationId,
  role,
  token,
  applicantName,
  onUpdated,
}: {
  applicationId: string;
  role: 'applicant' | 'admin';
  token: string | null;
  applicantName: string;
  onUpdated?: () => void;
}) {
  const { t, i18n } = useTranslation('common');
  const [messages, setMessages] = useState<ApplicationChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [connected, setConnected] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const request =
      role === 'admin'
        ? adminApi.getApplicationMessages(token, applicationId)
        : publicApi.getApplicationMessages(applicationId, token || '');

    request
      .then((result) => {
        if (!cancelled) setMessages(result.messages);
      })
      .catch((error) => {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : t('common:chat.loadError'));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [applicationId, role, token, t]);

  useEffect(() => {
    if (!token) return;
    const socket = getRealtimeSocket({
      role,
      token,
      applicationId: role === 'applicant' ? applicationId : undefined,
    });

    const handleMessage = (message: ApplicationChatMessage) => {
      if (!message || message.applicationId !== applicationId) return;
      setMessages((previous) =>
        previous.some((item) => item.id === message.id) ? previous : [...previous, message]
      );
    };
    const handleUpdated = (payload: { applicationId?: string }) => {
      if (payload?.applicationId === applicationId) onUpdated?.();
    };
    const handleConnect = () => setConnected(true);
    const handleDisconnect = () => setConnected(false);

    socket.emit('application:join', applicationId);
    socket.on('application:message', handleMessage);
    socket.on('application:updated', handleUpdated);
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    if (socket.connected) setConnected(true);

    return () => {
      socket.emit('application:leave', applicationId);
      socket.off('application:message', handleMessage);
      socket.off('application:updated', handleUpdated);
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
    };
  }, [applicationId, onUpdated, role, token]);

  useEffect(() => {
    const node = listRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages, loading]);

  const submitMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;

    setSending(true);
    try {
      const message =
        role === 'admin'
          ? await adminApi.sendApplicationMessage(token, applicationId, body)
          : await publicApi.sendApplicationMessage(applicationId, token || '', body);
      setMessages((previous) =>
        previous.some((item) => item.id === message.id) ? previous : [...previous, message]
      );
      setDraft('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common:chat.sendError'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-display text-base font-extrabold text-[#174B3A] sm:text-lg">
            {t('common:chat.title')}
          </h3>
          <p className="text-xs text-[#4B5A52] sm:text-sm">
            {role === 'admin'
              ? t('common:chat.adminSubtitle', { name: applicantName })
              : t('common:chat.applicantSubtitle')}
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
            connected ? 'bg-emerald-100 text-emerald-800' : 'bg-[#F1F6F2] text-[#4B5A52]'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${connected ? 'bg-emerald-600' : 'bg-[#9AA8A0]'}`}
            aria-hidden="true"
          />
          {connected ? t('common:chat.live') : t('common:chat.connecting')}
        </span>
      </div>

      <div
        ref={listRef}
        className="min-h-44 max-h-80 overflow-y-auto rounded-2xl border border-[#DDE7E0] bg-[#F6F8F5] p-3 sm:p-4"
        role="log"
        aria-live="polite"
      >
        {loading ? (
          <p className="flex items-center justify-center gap-2 py-8 text-sm text-[#4B5A52]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            {t('common:chat.loading')}
          </p>
        ) : messages.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#4B5A52]">{t('common:chat.empty')}</p>
        ) : (
          <div className="space-y-3">
            {messages.map((message) => {
              const yours = message.sender === role;
              return (
                <div
                  key={message.id}
                  className={`flex min-w-0 ${yours ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] min-w-0 rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${
                      yours
                        ? 'bg-[#174B3A] text-white'
                        : 'border border-[#DDE7E0] bg-white text-[#0B100D]'
                    }`}
                  >
                    <p className="break-words whitespace-pre-wrap">{message.body}</p>
                    <p
                      className={`mt-1 text-[10px] ${yours ? 'text-white/70' : 'text-[#64736B]'}`}
                    >
                      {message.senderName} · {formatMessageTime(message.createdAt, i18n.language)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <form className="flex flex-col gap-2 sm:flex-row sm:items-end" onSubmit={submitMessage}>
        <Textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={2}
          maxLength={2000}
          placeholder={t('common:chat.placeholder')}
          className="min-h-[64px] min-w-0 flex-1 rounded-xl border-[#D8E3DB] bg-white"
          aria-label={t('common:chat.placeholder')}
        />
        <Button
          type="submit"
          disabled={sending || !draft.trim()}
          className="w-full rounded-xl sm:w-auto sm:shrink-0"
        >
          {sending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{sending ? t('common:chat.sending') : t('common:chat.send')}</span>
        </Button>
      </form>
    </div>
  );
}

export function ApplicantChatPanel({
  applicationId,
  applicantToken,
  applicantName,
}: {
  applicationId: string;
  applicantToken: string;
  applicantName: string;
}) {
  return (
    <section className="rounded-[24px] border border-[#DDE7E0] bg-white p-5 shadow-[0_24px_70px_-58px_rgba(23,75,58,0.65)] sm:p-6">
      <ChatThread
        applicationId={applicationId}
        role="applicant"
        token={applicantToken}
        applicantName={applicantName}
      />
    </section>
  );
}

export function AdminApplicationChat({
  applicationId,
  applicantName,
  onUpdated,
}: {
  applicationId: string;
  applicantName: string;
  onUpdated?: () => void;
}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const { adminToken } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="rounded-xl"
        onClick={() => setOpen(true)}
      >
        <MessageSquare className="h-4 w-4" aria-hidden="true" />
        <span>{t('dashboard:admin.chat.open')}</span>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl p-4 sm:p-6" closeLabel={t('common:close')}>
          <DialogHeader>
            <DialogTitle>{t('dashboard:admin.chat.title')}</DialogTitle>
            <DialogDescription>
              {t('dashboard:admin.chat.description', { name: applicantName })}
            </DialogDescription>
          </DialogHeader>
          {adminToken ? (
            <ChatThread
              applicationId={applicationId}
              role="admin"
              token={adminToken}
              applicantName={applicantName}
              onUpdated={onUpdated}
            />
          ) : (
            <p className="text-sm text-[#4B5A52]">{t('common:errorLoading')}</p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
