'use client';

/* "use client" remains for conversation state, search, and input state.
   The Motion imports previously used for variants+staggerChildren mount
   orchestration have been removed; per-row entry is driven by CSS
   `animate-fade-in` with inline `animationDelay`. Thread-switch replay
   is achieved by a `key` on the message list that remounts the children
   when the active conversation changes. */
import { useState, useRef, useCallback } from 'react';
import {
  Search, Shield, AlertTriangle, Send, ChevronDown, ArrowLeft, Plus,
} from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  sender: 'provider' | 'patient';
  text: string;
  time: string;
}

interface Conversation {
  id: string;
  patientName: string;
  initials: string;
  avatarColor: string;
  lastMessage: string;
  timestamp: string;
  unread: boolean;
  urgent: boolean;
  messages: Message[];
}

const CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    patientName: 'Eleanor Hartman',
    initials: 'EH',
    avatarColor: 'bg-primary text-primary-foreground',
    lastMessage: 'Thank you, Dr. Chen. I will keep tracking my levels.',
    timestamp: '10:32 AM',
    unread: true,
    urgent: false,
    messages: [
      { id: 'm1-1', sender: 'provider', text: 'Hi Eleanor, I reviewed your latest glucose readings from the portal. Your fasting levels have been trending down nicely, great job with the dietary changes.', time: '9:15 AM' },
      { id: 'm1-2', sender: 'patient', text: 'Thank you! I have been following the meal plan you recommended. Should I continue with the same Metformin dose?', time: '9:22 AM' },
      { id: 'm1-3', sender: 'provider', text: 'Yes, let us keep the current dose for now. I would like to recheck your HbA1c at your next visit in February. If it stays below 7.0 we may discuss reducing the dose.', time: '9:45 AM' },
      { id: 'm1-4', sender: 'patient', text: 'That sounds wonderful. I have also been walking 30 minutes daily.', time: '10:10 AM' },
      { id: 'm1-5', sender: 'provider', text: 'That is exactly what I like to hear. Keep it up and make sure to stay hydrated. Let me know if you notice any dizziness or low-sugar episodes.', time: '10:18 AM' },
      { id: 'm1-6', sender: 'patient', text: 'Thank you, Dr. Chen. I will keep tracking my levels.', time: '10:32 AM' },
    ],
  },
  {
    id: 'conv-2',
    patientName: 'Marcus Webb',
    initials: 'MW',
    avatarColor: 'bg-primary text-primary-foreground',
    lastMessage: 'I am running low on my Eliquis. Can you send a refill?',
    timestamp: '9:48 AM',
    unread: true,
    urgent: true,
    messages: [
      { id: 'm2-1', sender: 'patient', text: 'Good morning Dr. Chen. I am running low on my Eliquis. Can you send a refill? I only have 3 days left.', time: '9:48 AM' },
      { id: 'm2-2', sender: 'provider', text: 'Good morning Marcus. I will send the refill to your pharmacy right away. Which pharmacy are you using, still the Walgreens on State Street?', time: '10:05 AM' },
      { id: 'm2-3', sender: 'patient', text: 'Yes, same one. Thank you for the quick response.', time: '10:12 AM' },
      { id: 'm2-4', sender: 'provider', text: 'Refill has been submitted. They should have it ready within 2 hours. Please do not skip any doses. It is critical for your AFib management.', time: '10:20 AM' },
      { id: 'm2-5', sender: 'patient', text: 'Understood. I will pick it up on my lunch break. Thanks, Doc.', time: '10:25 AM' },
    ],
  },
  {
    id: 'conv-3',
    patientName: 'Sofia Reyes',
    initials: 'SR',
    avatarColor: 'bg-primary text-primary-foreground',
    lastMessage: 'Can I move my Thursday appointment to Friday?',
    timestamp: 'Yesterday',
    unread: false,
    urgent: false,
    messages: [
      { id: 'm3-1', sender: 'patient', text: 'Hi Dr. Chen, I have a conflict with my Thursday appointment. Can I move it to Friday instead?', time: 'Yesterday 3:15 PM' },
      { id: 'm3-2', sender: 'provider', text: 'Hi Sofia, let me check the Friday schedule. I have an opening at 2:00 PM. Would that work?', time: 'Yesterday 4:02 PM' },
      { id: 'm3-3', sender: 'patient', text: 'That is perfect. Thank you so much!', time: 'Yesterday 4:10 PM' },
      { id: 'm3-4', sender: 'provider', text: 'Great, I have updated your appointment. See you Friday at 2 PM. We will review your thyroid levels then.', time: 'Yesterday 4:22 PM' },
    ],
  },
  {
    id: 'conv-4',
    patientName: 'Fatima Al-Hassan',
    initials: 'FA',
    avatarColor: 'bg-primary text-primary-foreground',
    lastMessage: 'Are my lab results back yet?',
    timestamp: 'Yesterday',
    unread: false,
    urgent: false,
    messages: [
      { id: 'm4-1', sender: 'patient', text: 'Hi Dr. Chen, I had blood work done last week. Are my lab results back yet?', time: 'Yesterday 11:30 AM' },
      { id: 'm4-2', sender: 'provider', text: 'Hi Fatima, yes, your results just came in. Everything looks normal. Your CBC and metabolic panel are within range. I have posted the full results to your patient portal.', time: 'Yesterday 1:15 PM' },
      { id: 'm4-3', sender: 'patient', text: 'That is a relief. What about the migraine medication, is it something we should adjust?', time: 'Yesterday 1:22 PM' },
      { id: 'm4-4', sender: 'provider', text: 'Your current regimen seems to be working well based on the frequency you reported. Let us keep it steady and reassess at your next visit.', time: 'Yesterday 1:40 PM' },
    ],
  },
  {
    id: 'conv-5',
    patientName: 'James Thornton',
    initials: 'JT',
    avatarColor: 'bg-primary text-primary-foreground',
    lastMessage: 'The incision site looks like it is healing well.',
    timestamp: 'Jun 6',
    unread: false,
    urgent: false,
    messages: [
      { id: 'm5-1', sender: 'provider', text: 'Hi James, how are you feeling after the procedure last week? Any pain, swelling, or signs of infection at the incision site?', time: 'Jun 6 9:00 AM' },
      { id: 'm5-2', sender: 'patient', text: 'I am feeling much better. Some mild soreness but no redness or discharge.', time: 'Jun 6 10:30 AM' },
      { id: 'm5-3', sender: 'provider', text: 'That sounds normal for this stage of recovery. Continue with the prescribed pain management and keep the area clean and dry. You can resume light activity.', time: 'Jun 6 11:05 AM' },
      { id: 'm5-4', sender: 'patient', text: 'The incision site looks like it is healing well. Should I still come in next week?', time: 'Jun 6 2:15 PM' },
      { id: 'm5-5', sender: 'provider', text: 'Yes, please keep the follow-up appointment so I can examine the site in person. See you Monday.', time: 'Jun 6 2:40 PM' },
    ],
  },
  {
    id: 'conv-6',
    patientName: 'Priya Nair',
    initials: 'PN',
    avatarColor: 'bg-primary text-primary-foreground',
    lastMessage: 'Could you refer me to an allergist?',
    timestamp: 'Jun 5',
    unread: false,
    urgent: false,
    messages: [
      { id: 'm6-1', sender: 'patient', text: 'Hi Dr. Chen, my seasonal allergies have been really bad this year despite the medication. Could you refer me to an allergist?', time: 'Jun 5 8:45 AM' },
      { id: 'm6-2', sender: 'provider', text: 'I am sorry to hear that, Priya. I can absolutely place a referral. Dr. Kim at Midwest Allergy Associates is excellent. I will send the referral today.', time: 'Jun 5 10:00 AM' },
      { id: 'm6-3', sender: 'patient', text: 'Thank you! Will they contact me to schedule?', time: 'Jun 5 10:15 AM' },
      { id: 'm6-4', sender: 'provider', text: 'Yes, their office will call you within 2-3 business days. In the meantime, you can try adding a nasal saline rinse to your routine. It helps many patients.', time: 'Jun 5 10:30 AM' },
    ],
  },
];

const CANNED_RESPONSES = [
  "Thank you for reaching out. I'll review your records and follow up shortly.",
  "Your lab results look normal. No changes to your current treatment plan needed.",
  "Please schedule a follow-up appointment at your earliest convenience.",
  "I've sent a new prescription to your pharmacy. It should be ready within 2 hours.",
  "If symptoms persist or worsen, please visit the emergency department immediately.",
];

function MessageInput() {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState('');
  const [cannedOpen, setCannedOpen] = useState(false);

  const autoResize = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const lineHeight = 20;
    const maxHeight = lineHeight * 4 + 20; // 4 lines + padding
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (value.trim()) {
        setValue('');
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
        }
      }
    }
  };

  const insertCanned = (text: string) => {
    setValue(text);
    setCannedOpen(false);
    setTimeout(() => {
      autoResize();
      textareaRef.current?.focus();
    }, 0);
  };

  return (
    <div className="p-3 border-t border-border shrink-0">
      <div className="flex items-end gap-2">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            rows={2}
            value={value}
            onChange={(e) => { setValue(e.target.value); autoResize(); }}
            onKeyDown={handleKeyDown}
            aria-label="Type a message"
            placeholder="Type a message... (Ctrl+Enter to send)"
            className="flex w-full rounded-lg border border-input bg-input px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none transition-colors"
            style={{ minHeight: 60 }}
          />
        </div>
        <div className="flex flex-col gap-1.5 shrink-0">
          <div className="relative">
            <button
              onClick={() => setCannedOpen((v) => !v)}
              className="inline-flex items-center justify-center gap-1.5 h-[28px] w-[88px] rounded-lg border border-border text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              Canned
              <ChevronDown className={cn('h-3 w-3 transition-transform', cannedOpen && 'rotate-180')} aria-hidden="true" />
            </button>
            {cannedOpen && (
              <>
                <button type="button" aria-hidden="true" tabIndex={-1} className="fixed inset-0 z-30" onClick={() => setCannedOpen(false)} />
                <div className="absolute bottom-full right-0 mb-2 w-80 bg-card border border-border rounded-xl shadow-xl py-1.5 z-40">
                  <p className="px-3 py-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Canned Responses</p>
                  {CANNED_RESPONSES.map((text, i) => (
                    <button
                      key={i}
                      onClick={() => insertCanned(text)}
                      className="w-full text-left px-3 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors leading-relaxed"
                    >
                      {text}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <button
            onClick={() => {
              if (value.trim()) {
                setValue('');
                if (textareaRef.current) textareaRef.current.style.height = 'auto';
              }
            }}
            className="inline-flex items-center justify-center gap-1.5 h-[28px] w-[88px] rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors"
          >
            <Send className="h-3 w-3" aria-hidden="true" />
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MessagingPage() {
  const [activeId, setActiveId] = useState(CONVERSATIONS[0]!.id);
  const [search, setSearch] = useState('');
  const [mobileShowThread, setMobileShowThread] = useState(false);

  const active = CONVERSATIONS.find((c) => c.id === activeId) ?? CONVERSATIONS[0]!;

  const filtered = search
    ? CONVERSATIONS.filter((c) =>
        c.patientName.toLowerCase().includes(search.toLowerCase())
      )
    : CONVERSATIONS;

  function selectConversation(id: string) {
    setActiveId(id);
    setMobileShowThread(true);
  }

  return (
    <DashboardShell title="Messaging">
      <div className="flex h-[calc(100vh-140px)] rounded-xl border border-border bg-card overflow-hidden">
        {/* ── Left panel: Inbox ── */}
        <div
          className={cn(
            'w-full md:w-80 md:flex flex-col border-r border-border shrink-0',
            mobileShowThread ? 'hidden md:flex' : 'flex'
          )}
        >
          <div className="flex items-center gap-2 h-16 px-3 border-b border-border shrink-0">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <input
                  type="text"
                  aria-label="Search messages"
                  placeholder="Search..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-input pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
                />
              </div>
              <button className="inline-flex items-center justify-center h-10 w-10 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shrink-0" aria-label="New message">
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
          </div>

          <ul
            className="flex-1 overflow-y-auto"
            aria-label="Conversations"
          >
            {filtered.map((conv, i) => (
              <li
                key={conv.id}
                className="animate-fade-in"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <button
                  onClick={() => selectConversation(conv.id)}
                  className={cn(
                    'w-full flex items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/50 border-b border-border/50',
                    conv.id === activeId && 'bg-primary/10'
                  )}
                  aria-current={conv.id === activeId ? 'true' : undefined}
                >
                  <div className={cn('w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shrink-0', conv.avatarColor)}>
                    {conv.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn('text-sm font-semibold text-foreground truncate', conv.unread && 'text-foreground')}>
                        {conv.patientName}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {conv.urgent && (
                          <AlertTriangle className="h-3.5 w-3.5 text-destructive" aria-label="Urgent" />
                        )}
                        {conv.unread && (
                          <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-label="Unread" />
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">{conv.lastMessage}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{conv.timestamp}</p>
                  </div>
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="p-6 text-center text-sm text-muted-foreground">No conversations found.</li>
            )}
          </ul>
        </div>

        <div
          className={cn(
            'flex-1 flex flex-col min-w-0',
            !mobileShowThread ? 'hidden md:flex' : 'flex'
          )}
        >
          <div className="flex items-center gap-3 px-4 h-16 border-b border-border shrink-0">
            <button
              onClick={() => setMobileShowThread(false)}
              className="md:hidden p-2 -ml-2 rounded-lg text-muted-foreground hover:bg-muted min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Back to inbox"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className={cn('w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0', active.avatarColor)}>
              {active.initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{active.patientName}</p>
              <div className="flex items-center gap-1.5">
                <Shield className="h-3 w-3 text-severity-success" aria-hidden="true" />
                <span className="text-[10px] font-medium text-severity-success">HIPAA Secured</span>
              </div>
            </div>
            {active.urgent && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-destructive/10 text-destructive text-xs font-semibold">
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                Urgent
              </span>
            )}
            <button className="h-8 px-3 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
              Mark urgent
            </button>
          </div>

          <div
            key={active.id}
            className="flex-1 overflow-y-auto p-4 space-y-4"
          >
            {active.messages.map((msg, i) => (
              <div
                key={msg.id}
                className={cn(
                  'animate-fade-up flex flex-col max-w-[75%]',
                  msg.sender === 'provider' ? 'ml-auto items-end' : 'mr-auto items-start'
                )}
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div
                  className={cn(
                    'rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                    msg.sender === 'provider'
                      ? 'bg-primary text-primary-foreground rounded-br-md'
                      : 'bg-card border border-border text-foreground rounded-bl-md'
                  )}
                >
                  {msg.text}
                </div>
                <span className="text-[10px] text-muted-foreground mt-1 px-1">{msg.time}</span>
              </div>
            ))}
          </div>

          <div className="px-4 py-2 border-t border-border bg-muted/30">
            <p className="text-[10px] text-muted-foreground text-center">
              <Shield className="inline h-3 w-3 mr-1 -mt-0.5" aria-hidden="true" />
              All messages are encrypted and HIPAA-compliant. Messages are retained for 7 years per policy.
            </p>
          </div>

          <MessageInput />
        </div>
      </div>
    </DashboardShell>
  );
}
