"use client";

import { useEffect, useRef, useState } from "react";
import type { ComponentProps } from "react";
import { DashboardChatShell } from "@/components/dashboard/DashboardChatShell";
import {
  DEMO_CONVERSATIONS,
  type Attachment,
  type Conversation,
  type Message,
  type MessageContext,
} from "@/components/dashboard/chat-types";
import { SITE_CONFIG } from "@/lib/site-config";
import { useMotionPreference } from "@/hooks";
import { useChatOrchestration } from "@/app/dashboard/hooks/use-chat-orchestration";

type TimeoutRef = { current: ReturnType<typeof setTimeout> | null };
type IntervalRef = { current: ReturnType<typeof setInterval> | null };
type ShellProps = Omit<ComponentProps<typeof DashboardChatShell>, "aiDisclosure">;

function clearTimeoutRef(timerRef: TimeoutRef) {
  const timer = timerRef.current;
  if (timer) clearTimeout(timer);
  timerRef.current = null;
}

function clearIntervalRef(timerRef: IntervalRef) {
  const timer = timerRef.current;
  if (timer) clearInterval(timer);
  timerRef.current = null;
}

export function useDashboardChatController(): { activeConv: Conversation | undefined; startNewChat: () => void; shellProps: ShellProps | null } {
  const [conversations, setConversations] = useState<Conversation[]>(DEMO_CONVERSATIONS);
  const [activeConvId, setActiveConvId] = useState<string>("conv-1");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);
  const [activeContexts, setActiveContexts] = useState<MessageContext[]>([]);
  const activeConv = conversations.find((c) => c.id === activeConvId) ?? conversations[0];
  const [messages, setMessages] = useState<Message[]>(activeConv?.messages ?? []);
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>(activeConv?.model ?? `${SITE_CONFIG.name} Pro`);
  const [modelOpen, setModelOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyAnnouncement, setCopyAnnouncement] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const modelRef = useRef<HTMLDivElement>(null);
  const sendTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sendIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const retryTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { motionEnabled } = useMotionPreference();
  const isMountedRef = useRef(true);
  const isInitialRender = useRef(true);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      clearTimeoutRef(sendTimeoutRef);
      clearIntervalRef(sendIntervalRef);
      clearTimeoutRef(retryTimeoutRef);
      clearTimeoutRef(copyTimeoutRef);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- desktop rail default after hydration
      setHistoryOpen(true);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: isInitialRender.current || !motionEnabled ? "instant" : "smooth",
    });
    isInitialRender.current = false;
  }, [messages, isTyping, motionEnabled]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (modelOpen && modelRef.current && !modelRef.current.contains(e.target as Node)) {
        setModelOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [modelOpen]);

  const updateActiveConversation = (updates: Partial<Conversation>) => {
    setConversations((prev) => prev.map((c) => (c.id === activeConvId ? { ...c, ...updates } : c)));
  };

  const clearPendingChatWork = () => {
    clearTimeoutRef(sendTimeoutRef);
    clearIntervalRef(sendIntervalRef);
    clearTimeoutRef(retryTimeoutRef);
    setIsTyping(false);
  };

  const switchConversation = (conv: Conversation) => {
    clearPendingChatWork();
    setActiveConvId(conv.id);
    setMessages(conv.messages);
    setSelectedModel(conv.model);
    setInput("");
    setActiveContexts([]);
    if (inputRef.current) inputRef.current.style.height = "auto";
  };

  const startNewChat = () => {
    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      title: "New conversation",
      preview: "",
      model: selectedModel,
      messageCount: 1,
      updatedAt: "Just now",
      messages: [{
        id: Date.now().toString(),
        role: "assistant",
        content: "Hello! How can I help you today?",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        model: selectedModel,
      }],
    };
    setConversations((prev) => [newConv, ...prev]);
    switchConversation(newConv);
  };

  const { sendMessage: handleSend, handleRetry, handleEdit } = useChatOrchestration({
    messages, setMessages, input, setInput, attachments, setAttachments, setIsTyping,
    selectedModel, inputRef, sendTimeoutRef, sendIntervalRef, retryTimeoutRef,
    isMountedRef, motionEnabled, updateActiveConversation,
  });

  const handleCopy = async (id: string, content: string) => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(content);
    } catch {
      setCopiedId(null);
      setCopyAnnouncement("Copy failed. Your browser blocked clipboard access.");
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = setTimeout(() => setCopyAnnouncement(""), 3000);
      return;
    }
    setCopiedId(id);
    setCopyAnnouncement("Message copied.");
    if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    copyTimeoutRef.current = setTimeout(() => {
      setCopiedId(null);
      setCopyAnnouncement("");
    }, 2000);
  };

  const deleteConversation = (convId: string) => {
    if (convId === activeConvId) clearPendingChatWork();
    const next = conversations.filter((c) => c.id !== convId);
    setConversations(next);
    if (convId === activeConvId) {
      const fallback = next[0];
      if (fallback) switchConversation(fallback);
    }
  };

  if (!activeConv) return { activeConv, startNewChat, shellProps: null };

  return {
    activeConv,
    startNewChat,
    shellProps: {
      historyOpen, contextOpen, conversations, activeConv, activeConvId, messages,
      isTyping, copiedId, copyAnnouncement, selectedModel, modelOpen, activeContexts, input,
      attachments, messagesEndRef, inputRef, modelRef,
      onSwitchConversation: switchConversation,
      onNewChat: startNewChat,
      onDeleteConversation: deleteConversation,
      onCloseHistory: () => setHistoryOpen(false),
      onOpenHistory: () => setHistoryOpen(true),
      onCloseContext: () => setContextOpen(false),
      onToggleContext: () => setContextOpen(!contextOpen),
      onSelectModel: (m) => { setSelectedModel(m); setModelOpen(false); },
      onToggleModel: () => setModelOpen(!modelOpen),
      onCopy: handleCopy,
      onRetry: handleRetry,
      onEdit: handleEdit,
      onOpenContexts: (ctxs) => { setActiveContexts(ctxs); setContextOpen(true); },
      onSuggestion: (suggestion) => { setInput(suggestion); inputRef.current?.focus(); },
      onInputChange: setInput,
      onSend: handleSend,
      setAttachments,
    },
  };
}
