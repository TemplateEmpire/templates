"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dispatch, RefObject, SetStateAction } from "react";
import { ChatHistoryPanel } from "@/components/dashboard/ChatHistoryPanel";
import { ChatInput } from "@/components/dashboard/ChatInput";
import { ChatContextRail } from "@/components/dashboard/ChatContextRail";
import { ChatHeader } from "@/components/dashboard/ChatHeader";
import {
  DashboardChatMessages,
  DashboardSuggestions,
} from "@/components/dashboard/DashboardChatContent";
import type {
  Attachment,
  Conversation,
  Message,
  MessageContext,
} from "@/components/dashboard/chat-types";
import { useFocusTrap } from "@/hooks/use-focus-trap";

interface DashboardChatShellProps {
  aiDisclosure: string;
  historyOpen: boolean;
  contextOpen: boolean;
  conversations: Conversation[];
  activeConv: Conversation;
  activeConvId: string;
  messages: Message[];
  isTyping: boolean;
  copiedId: string | null;
  copyAnnouncement: string;
  selectedModel: string;
  modelOpen: boolean;
  activeContexts: MessageContext[];
  input: string;
  attachments: Attachment[];
  messagesEndRef: RefObject<HTMLDivElement | null>;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  modelRef: RefObject<HTMLDivElement | null>;
  onSwitchConversation: (conv: Conversation) => void;
  onNewChat: () => void;
  onDeleteConversation: (convId: string) => void;
  onCloseHistory: () => void;
  onOpenHistory: () => void;
  onCloseContext: () => void;
  onToggleContext: () => void;
  onSelectModel: (model: string) => void;
  onToggleModel: () => void;
  onCopy: (id: string, content: string) => void;
  onRetry: (messageId: string) => void;
  onEdit: (messageId: string) => void;
  onOpenContexts: (contexts: MessageContext[]) => void;
  onSuggestion: (suggestion: string) => void;
  onInputChange: (value: string) => void;
  onSend: () => void;
  setAttachments: Dispatch<SetStateAction<Attachment[]>>;
}

function useMobileDrawerBreakpoint() {
  const [isMobileDrawer, setIsMobileDrawer] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 1023px)");
    const update = () => setIsMobileDrawer(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return isMobileDrawer;
}

export function DashboardChatShell({
  aiDisclosure,
  historyOpen,
  contextOpen,
  conversations,
  activeConv,
  activeConvId,
  messages,
  isTyping,
  copiedId,
  copyAnnouncement,
  selectedModel,
  modelOpen,
  activeContexts,
  input,
  attachments,
  messagesEndRef,
  inputRef,
  modelRef,
  onSwitchConversation,
  onNewChat,
  onDeleteConversation,
  onCloseHistory,
  onOpenHistory,
  onCloseContext,
  onToggleContext,
  onSelectModel,
  onToggleModel,
  onCopy,
  onRetry,
  onEdit,
  onOpenContexts,
  onSuggestion,
  onInputChange,
  onSend,
  setAttachments,
}: DashboardChatShellProps) {
  const isMobileDrawer = useMobileDrawerBreakpoint();
  const historyPanelRef = useRef<HTMLElement | null>(null);
  const contextPanelRef = useRef<HTMLElement | null>(null);
  const historyButtonRef = useRef<HTMLButtonElement | null>(null);
  const contextButtonRef = useRef<HTMLButtonElement | null>(null);
  const historyPanelId = "chat-history-panel";
  const historyTitleId = "chat-history-panel-title";
  const contextPanelId = "chat-context-rail";
  const contextTitleId = "chat-context-rail-title";
  const trapHistory = historyOpen && isMobileDrawer;
  const trapContext = contextOpen && isMobileDrawer;
  const mobileDrawerOpen = trapHistory || trapContext;
  const mainInertProps = mobileDrawerOpen ? ({ inert: true } as { inert?: boolean }) : {};

  const focusHistoryTrigger = useCallback(() => {
    requestAnimationFrame(() => historyButtonRef.current?.focus());
  }, []);

  const focusContextTrigger = useCallback(() => {
    requestAnimationFrame(() => contextButtonRef.current?.focus());
  }, []);

  const closeHistoryDrawer = useCallback(() => {
    onCloseHistory();
    if (isMobileDrawer) focusHistoryTrigger();
  }, [focusHistoryTrigger, isMobileDrawer, onCloseHistory]);

  const openHistoryDrawer = useCallback(() => {
    onOpenHistory();
  }, [onOpenHistory]);

  const closeContextDrawer = useCallback(() => {
    onCloseContext();
    if (isMobileDrawer) focusContextTrigger();
  }, [focusContextTrigger, isMobileDrawer, onCloseContext]);

  const toggleContextDrawer = useCallback(() => {
    if (contextOpen) {
      closeContextDrawer();
      return;
    }
    onToggleContext();
  }, [closeContextDrawer, contextOpen, onToggleContext]);

  useFocusTrap(historyPanelRef, trapHistory);
  useFocusTrap(contextPanelRef, trapContext);

  useEffect(() => {
    if (!mobileDrawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (trapContext) {
        closeContextDrawer();
        return;
      }
      if (trapHistory) closeHistoryDrawer();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [closeContextDrawer, closeHistoryDrawer, mobileDrawerOpen, trapContext, trapHistory]);

  return (
    <div className="flex h-full -m-6 -mb-6">
      {historyOpen && (
        <ChatHistoryPanel
          panelRef={historyPanelRef}
          mobileDialog={trapHistory}
          titleId={historyTitleId}
          conversations={conversations}
          activeConvId={activeConvId}
          onSwitch={onSwitchConversation}
          onNew={onNewChat}
          onClose={closeHistoryDrawer}
          onDelete={onDeleteConversation}
        />
      )}

      {historyOpen && (
        <button type="button" aria-hidden="true" tabIndex={-1} className="absolute inset-0 z-10 bg-(--overlay-bg) lg:hidden" onClick={closeHistoryDrawer} />
      )}

      <div
        className="flex min-w-0 flex-1 flex-col"
        aria-hidden={mobileDrawerOpen ? true : undefined}
        {...mainInertProps}
      >
        <ChatHeader
          activeConv={activeConv}
          messageCount={messages.length}
          historyOpen={historyOpen}
          historyButtonRef={historyButtonRef}
          historyPanelId={historyPanelId}
          onOpenHistory={openHistoryDrawer}
          selectedModel={selectedModel}
          onSelectModel={onSelectModel}
          modelOpen={modelOpen}
          onToggleModel={onToggleModel}
          modelRef={modelRef}
          onNewChat={onNewChat}
          contextOpen={contextOpen}
          contextButtonRef={contextButtonRef}
          contextPanelId={contextPanelId}
          onToggleContext={toggleContextDrawer}
        />
        <p className="border-b border-(--glass-8) px-4 py-2 text-xs text-muted-foreground">
          {aiDisclosure}
        </p>

        <DashboardChatMessages
          messages={messages}
          isTyping={isTyping}
          copiedId={copiedId}
          copyAnnouncement={copyAnnouncement}
          onCopy={onCopy}
          onRetry={onRetry}
          onEdit={onEdit}
          onOpenContexts={onOpenContexts}
          messagesEndRef={messagesEndRef}
        />

        <DashboardSuggestions visible={messages.length <= 1} onSelect={onSuggestion} />

        <ChatInput
          input={input}
          onInputChange={onInputChange}
          onSend={onSend}
          isTyping={isTyping}
          attachments={attachments}
          setAttachments={setAttachments}
          inputRef={inputRef}
        />
      </div>

      {contextOpen && (
        <button type="button" aria-hidden="true" tabIndex={-1} className="absolute inset-0 z-10 bg-(--overlay-bg) lg:hidden" onClick={closeContextDrawer} />
      )}

      {contextOpen && (
        <ChatContextRail
          isOpen={contextOpen}
          panelRef={contextPanelRef}
          mobileDialog={trapContext}
          titleId={contextTitleId}
          onClose={closeContextDrawer}
          contexts={activeContexts}
        />
      )}
    </div>
  );
}
