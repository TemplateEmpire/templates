/* DEMO_CONTENT */
/*
 * Orchestrates scripted demo chat replies from chat-scripts.ts. Replace the
 * local scripted-response flow with a fetch/streaming call to your real AI
 * backend before publishing the dashboard.
 */
"use client";

import { useCallback } from "react";
import { SCRIPTED_REPLIES, FALLBACK_REPLY } from "@/components/dashboard/chat-scripts";
import { type Message, type Attachment } from "@/components/dashboard/chat-types";

interface UseChatOrchestrationProps {
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  input: string;
  setInput: React.Dispatch<React.SetStateAction<string>>;
  attachments: Attachment[];
  setAttachments: React.Dispatch<React.SetStateAction<Attachment[]>>;
  setIsTyping: React.Dispatch<React.SetStateAction<boolean>>;
  selectedModel: string;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  sendTimeoutRef: React.MutableRefObject<ReturnType<typeof setTimeout> | null>;
  sendIntervalRef: React.MutableRefObject<ReturnType<typeof setInterval> | null>;
  retryTimeoutRef: React.MutableRefObject<ReturnType<typeof setTimeout> | null>;
  isMountedRef: React.MutableRefObject<boolean>;
  motionEnabled: boolean;
  updateActiveConversation: (updates: { messages?: Message[]; preview?: string; messageCount?: number; updatedAt?: string }) => void;
}

interface UseChatOrchestrationResult {
  sendMessage: () => void;
  handleRetry: (messageId: string) => void;
  handleEdit: (messageId: string) => void;
}

type TimeoutRef = React.MutableRefObject<ReturnType<typeof setTimeout> | null>;
type IntervalRef = React.MutableRefObject<ReturnType<typeof setInterval> | null>;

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

function buildConversationSnapshot(messages: Message[]) {
  const previewMessage = [...messages].reverse().find((message) => message.content.trim());
  return {
    messages,
    preview: previewMessage?.content.slice(0, 40) ?? "",
    messageCount: messages.length,
    updatedAt: "Just now",
  };
}

export function useChatOrchestration({
  messages,
  setMessages,
  input,
  setInput,
  attachments,
  setAttachments,
  setIsTyping,
  selectedModel,
  inputRef,
  sendTimeoutRef,
  sendIntervalRef,
  retryTimeoutRef,
  isMountedRef,
  motionEnabled,
  updateActiveConversation,
}: UseChatOrchestrationProps): UseChatOrchestrationResult {
  const clearPendingResponse = useCallback(() => {
    clearTimeoutRef(sendTimeoutRef);
    clearIntervalRef(sendIntervalRef);
    clearTimeoutRef(retryTimeoutRef);
    setIsTyping(false);
  }, [retryTimeoutRef, sendIntervalRef, sendTimeoutRef, setIsTyping]);

  const sendMessage = useCallback(() => {
    const text = input.trim();
    if (!text && attachments.length === 0) return;
    clearPendingResponse();
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      attachments: attachments.length > 0 ? [...attachments] : undefined,
    };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    if (inputRef.current) inputRef.current.style.height = "auto";
    setAttachments([]);
    setIsTyping(true);
    updateActiveConversation({ messages: updated, preview: text.slice(0, 40), messageCount: updated.length, updatedAt: "Just now" });

    // Check for scripted response (case-insensitive match)
    const fullResponse = SCRIPTED_REPLIES[text.toLowerCase()] ?? FALLBACK_REPLY;

    // Simulate typing delay then stream character by character
    const aiMsgId = (Date.now() + 1).toString();
    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    sendTimeoutRef.current = setTimeout(() => {
      sendTimeoutRef.current = null;
      setIsTyping(false);

      // Add empty assistant message then stream into it
      const aiMsg: Message = {
        id: aiMsgId,
        role: "assistant",
        content: "",
        timestamp,
        model: selectedModel,
        isStreaming: true,
      };
      if (!motionEnabled) {
        const finalMessage = { ...aiMsg, content: fullResponse, isStreaming: false };
        const nextMessages = [...updated, finalMessage];
        setMessages(nextMessages);
        updateActiveConversation({ messages: nextMessages, messageCount: nextMessages.length, updatedAt: "Just now" });
        return;
      }

      const streamingMessages = [...updated, aiMsg];
      setMessages(streamingMessages);

      // Stream characters at ~30ms per char (fast enough to look real)
      let charIndex = 0;
      sendIntervalRef.current = setInterval(() => {
        // Bail if the component has unmounted. The clearInterval from unmount
        // cleanup doesn't cancel a callback already queued for this tick.
        if (!isMountedRef.current) {
          if (sendIntervalRef.current) clearInterval(sendIntervalRef.current);
          sendIntervalRef.current = null;
          return;
        }
        charIndex += 2; // 2 chars at a time for speed
        if (charIndex >= fullResponse.length) {
          charIndex = fullResponse.length;
          if (sendIntervalRef.current) clearInterval(sendIntervalRef.current);
          sendIntervalRef.current = null;
          // Update conversation with final message after streaming completes.
          const nextMessages = [...updated, { ...aiMsg, content: fullResponse, isStreaming: false }];
          setMessages(nextMessages);
          updateActiveConversation({ messages: nextMessages, messageCount: nextMessages.length, updatedAt: "Just now" });
        } else {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === aiMsgId ? { ...m, content: fullResponse.slice(0, charIndex) } : m,
            ),
          );
        }
      }, 18);
    }, 800);
  }, [
    input, attachments, messages, selectedModel,
    setMessages, setInput, setAttachments, setIsTyping,
    inputRef, sendTimeoutRef, sendIntervalRef, isMountedRef, motionEnabled,
    updateActiveConversation, clearPendingResponse,
  ]);

  const handleRetry = useCallback((messageId: string) => {
    // Find the message and truncate from that point
    const idx = messages.findIndex((m) => m.id === messageId);
    if (idx === -1) return;
    clearPendingResponse();
    const truncatedMessages = messages.slice(0, idx);
    setMessages(truncatedMessages);
    updateActiveConversation(buildConversationSnapshot(truncatedMessages));
    setIsTyping(true);
    retryTimeoutRef.current = setTimeout(() => {
      retryTimeoutRef.current = null;
      const aiMsg: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: "Here's an alternative response to your previous message. Each regeneration can produce different results depending on the model's parameters and sampling.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        model: selectedModel,
      };
      const nextMessages = [...truncatedMessages, aiMsg];
      setMessages(nextMessages);
      updateActiveConversation(buildConversationSnapshot(nextMessages));
      setIsTyping(false);
    }, 1500);
  }, [clearPendingResponse, messages, selectedModel, setMessages, setIsTyping, retryTimeoutRef, updateActiveConversation]);

  const handleEdit = useCallback((messageId: string) => {
    const msg = messages.find((m) => m.id === messageId);
    if (!msg) return;
    clearPendingResponse();
    // Truncate conversation to before this message
    const idx = messages.findIndex((m) => m.id === messageId);
    const truncatedMessages = messages.slice(0, idx);
    setMessages(truncatedMessages);
    updateActiveConversation(buildConversationSnapshot(truncatedMessages));
    // Put the message content back in the input for editing
    setInput(msg.content);
    inputRef.current?.focus();
  }, [clearPendingResponse, messages, setMessages, setInput, inputRef, updateActiveConversation]);

  return { sendMessage, handleRetry, handleEdit };
}
