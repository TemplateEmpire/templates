'use client';

/* DEMO_CONTENT
 * Patient-portal messaging UI populated with fictional secure-message
 * threads between mock patient "Eleanor Hartman" and the care team.
 * Email addresses, message bodies, and timestamps are all placeholder
 * fixtures. Replace with a real messaging backend (HIPAA-appropriate
 * encryption + audit logging) before production use.
 */
/* "use client" remains because of the active-conversation useState. The
   Motion imports previously used for variants+staggerChildren mount
   orchestration have been removed; stagger is driven by CSS
   `animate-fade-up` with inline `animationDelay`. */
import { useState } from 'react';
import {
  Shield, Send, ChevronLeft, Clock, Plus,
} from 'lucide-react';
import { PortalShell } from '@/components/portal/portal-shell';
import { cn } from '@/lib/utils';

/* ── Conversations ─────────────────────────────────────────────── */
interface Conversation {
  id: string;
  name: string;
  role: string;
  lastMessage: string;
  time: string;
  unread: boolean;
  avatar: string;
}

const CONVERSATIONS: Conversation[] = [
  {
    id: 'C-1',
    name: 'Dr. Sarah Chen',
    role: 'Internal Medicine',
    lastMessage: 'Your latest lab results look good overall. I would like to discuss your HbA1c at our next visit.',
    time: '2 hours ago',
    unread: true,
    avatar: 'SC',
  },
  {
    id: 'C-2',
    name: 'Nurse Maria Lopez',
    role: 'Care Coordinator',
    lastMessage: 'Hi Eleanor, your prescription refill has been sent to Metro Pharmacy. It should be ready by tomorrow.',
    time: '1 day ago',
    unread: false,
    avatar: 'ML',
  },
  {
    id: 'C-3',
    name: 'Billing Department',
    role: 'Patient Accounts',
    lastMessage: 'Your insurance claim for the Nov 28 visit has been processed. No balance due.',
    time: '3 days ago',
    unread: false,
    avatar: 'BD',
  },
  {
    id: 'C-4',
    name: 'Pharmacy Team',
    role: 'Metro Pharmacy',
    lastMessage: 'Your Atorvastatin 20mg refill is ready for pickup at the Main St location.',
    time: '4 days ago',
    unread: false,
    avatar: 'PT',
  },
  {
    id: 'C-5',
    name: 'Billing Support',
    role: 'Patient Financial Services',
    lastMessage: 'We have updated your payment method on file. You are all set for future copays.',
    time: '1 week ago',
    unread: false,
    avatar: 'BS',
  },
];

/* ── Thread Messages ───────────────────────────────────────────── */
interface Message {
  id: string;
  sender: 'patient' | 'provider';
  name: string;
  text: string;
  time: string;
}

const THREAD_MESSAGES: Record<string, Message[]> = {
  'C-1': [
    {
      id: 'M-1',
      sender: 'provider',
      name: 'Dr. Sarah Chen',
      text: 'Hi Eleanor, I have reviewed your latest lab results from November 20th. Your fasting glucose is at 118 mg/dL which is slightly elevated, and your HbA1c is 7.1%, just above our target of 7.0%. The good news is that this is a significant improvement from 7.8% six months ago.',
      time: 'Today at 9:15 AM',
    },
    {
      id: 'M-2',
      sender: 'provider',
      name: 'Dr. Sarah Chen',
      text: 'Your kidney function looks stable with an eGFR of 78 and creatinine at 0.92. Your cholesterol panel is excellent: LDL at 94 is right where we want it.',
      time: 'Today at 9:16 AM',
    },
    {
      id: 'M-3',
      sender: 'patient',
      name: 'Eleanor Hartman',
      text: 'Thank you for the update, Dr. Chen. I have been trying to stick to the diet plan and walking 30 minutes every day. Should I be concerned about the glucose level?',
      time: 'Today at 10:32 AM',
    },
    {
      id: 'M-4',
      sender: 'provider',
      name: 'Dr. Sarah Chen',
      text: 'Your lifestyle changes are clearly working. Keep it up! The glucose is only slightly elevated and the trend is heading in the right direction. We will discuss fine-tuning your Metformin dosage at our June 15 appointment. No changes needed before then.',
      time: 'Today at 11:05 AM',
    },
  ],
  'C-2': [
    {
      id: 'M-5',
      sender: 'provider',
      name: 'Nurse Maria Lopez',
      text: 'Hi Eleanor, your prescription refill for Metformin 1500mg ER has been sent to Metro Pharmacy. It should be ready for pickup by tomorrow afternoon.',
      time: 'Yesterday at 3:20 PM',
    },
    {
      id: 'M-6',
      sender: 'patient',
      name: 'Eleanor Hartman',
      text: 'Thank you, Maria! Will my copay be the same as last time?',
      time: 'Yesterday at 4:45 PM',
    },
    {
      id: 'M-7',
      sender: 'provider',
      name: 'Nurse Maria Lopez',
      text: 'Yes, it should be the same $15 copay with your Aetna PPO plan. Let me know if you have any issues at the pharmacy.',
      time: 'Yesterday at 5:10 PM',
    },
  ],
  'C-3': [
    {
      id: 'M-8',
      sender: 'provider',
      name: 'Billing Department',
      text: 'Your insurance claim for the office visit on November 28, 2024 has been processed by Aetna. The total charge was $285.00, and your plan covered the full amount after your copay of $35.00 which was collected at the time of service. No additional balance is due.',
      time: '3 days ago',
    },
    {
      id: 'M-9',
      sender: 'patient',
      name: 'Eleanor Hartman',
      text: 'Great, thank you for letting me know!',
      time: '3 days ago',
    },
  ],
  'C-4': [
    {
      id: 'M-10',
      sender: 'provider',
      name: 'Pharmacy Team',
      text: 'Hi Eleanor, this is a notification from Metro Pharmacy. Your Atorvastatin 20mg refill has been processed and is ready for pickup at our Main St location. Pickup hours are Monday through Saturday, 8 AM to 9 PM.',
      time: '4 days ago',
    },
    {
      id: 'M-11',
      sender: 'patient',
      name: 'Eleanor Hartman',
      text: 'Thanks! Can someone else pick it up on my behalf?',
      time: '4 days ago',
    },
    {
      id: 'M-12',
      sender: 'provider',
      name: 'Pharmacy Team',
      text: 'Yes, as long as they bring a valid photo ID and know your date of birth, they can pick up the prescription for you.',
      time: '4 days ago',
    },
  ],
  'C-5': [
    {
      id: 'M-13',
      sender: 'patient',
      name: 'Eleanor Hartman',
      text: 'Hi, I need to update my credit card on file for copays. My old card expired.',
      time: '1 week ago',
    },
    {
      id: 'M-14',
      sender: 'provider',
      name: 'Billing Support',
      text: 'No problem, Eleanor. I have sent a secure payment link to your email at eleanor.hartman@example.com. You can use it to enter your new card details safely.',
      time: '1 week ago',
    },
    {
      id: 'M-15',
      sender: 'patient',
      name: 'Eleanor Hartman',
      text: 'Done! I just submitted the new card info through the link.',
      time: '1 week ago',
    },
    {
      id: 'M-16',
      sender: 'provider',
      name: 'Billing Support',
      text: 'We have updated your payment method on file. You are all set for future copays. Let us know if you need anything else!',
      time: '1 week ago',
    },
  ],
};

export default function MessagesPage() {
  const [activeConvo, setActiveConvo] = useState<string | null>(null);

  const activeThread = activeConvo ? THREAD_MESSAGES[activeConvo] ?? [] : [];
  const activeContact = CONVERSATIONS.find((c) => c.id === activeConvo);

  return (
    <PortalShell>
      <div className="flex flex-col space-y-4 h-[calc(100vh-160px)]">
        {/* Header */}
        <div className="animate-fade-up flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground font-display">Messages</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Secure messaging with your care team.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
              <Shield className="h-3 w-3" aria-hidden="true" />
              HIPAA Secured
            </span>
            <button className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Message
            </button>
          </div>
        </div>

        {/* Messages container */}
        <div
          className="animate-fade-up rounded-xl border border-border bg-card overflow-hidden flex-1"
          style={{ animationDelay: '70ms' }}
        >
          <div className="flex h-full">
            {/* Conversation list */}
            <div className={cn(
              'w-full md:w-80 md:border-r md:border-border flex flex-col shrink-0',
              activeConvo && 'hidden md:flex',
            )}>
              <div className="p-4 border-b border-border">
                <h2 className="text-sm font-semibold text-foreground">Conversations</h2>
              </div>
              <div className="flex-1 overflow-y-auto">
                {CONVERSATIONS.map((convo) => (
                  <button
                    key={convo.id}
                    onClick={() => setActiveConvo(convo.id)}
                    className={cn(
                      'w-full text-left flex items-start gap-3 px-4 py-3.5 border-b border-border transition-colors',
                      activeConvo === convo.id ? 'bg-accent' : 'hover:bg-muted',
                    )}
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-foreground font-semibold text-xs shrink-0">
                      {convo.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className={cn('text-sm font-medium text-foreground truncate', convo.unread && 'font-bold')}>
                          {convo.name}
                        </p>
                        <span className="text-[10px] text-muted-foreground shrink-0 ml-2">{convo.time}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{convo.role}</p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{convo.lastMessage}</p>
                    </div>
                    {convo.unread && (
                      <span className="w-2 h-2 rounded-full bg-primary shrink-0 mt-2" aria-label="Unread" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Thread view */}
            <div className={cn(
              'flex-1 flex flex-col',
              !activeConvo && 'hidden md:flex',
            )}>
              {activeConvo && activeContact ? (
                <>
                  {/* Thread header */}
                  <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
                    <button
                      onClick={() => setActiveConvo(null)}
                      className="md:hidden p-1.5 rounded-lg text-muted-foreground hover:bg-muted min-h-[44px] min-w-[44px] flex items-center justify-center"
                      aria-label="Back to conversations"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-foreground font-semibold text-xs shrink-0">
                      {activeContact.avatar}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{activeContact.name}</p>
                      <p className="text-xs text-muted-foreground">{activeContact.role}</p>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4" data-lenis-prevent>
                    {activeThread.map((msg) => (
                      <div
                        key={msg.id}
                        className={cn(
                          'flex',
                          msg.sender === 'patient' ? 'justify-end' : 'justify-start',
                        )}
                      >
                        <div className={cn(
                          'max-w-[80%] rounded-xl px-4 py-3',
                          msg.sender === 'patient'
                            ? 'bg-primary text-primary-foreground rounded-br-sm'
                            : 'bg-muted text-foreground rounded-bl-sm',
                        )}>
                          <p className="text-sm leading-relaxed">{msg.text}</p>
                          <p className={cn(
                            'text-[10px] mt-1.5',
                            msg.sender === 'patient' ? 'text-primary-foreground/70' : 'text-muted-foreground',
                          )}>
                            {msg.time}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Input */}
                  <div className="border-t border-border p-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        aria-label="Type a message"
                        placeholder="Type a message..."
                        className="flex-1 h-11 rounded-lg border border-border bg-input px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                      <button
                        className="h-11 w-11 rounded-lg bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors shrink-0"
                        aria-label="Send message"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground mt-2">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      Messages are typically responded to within 24 hours during business days.
                    </p>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-center p-6">
                  <div>
                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                      <Shield className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Select a conversation to view messages.
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      All messages are encrypted and HIPAA compliant.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
