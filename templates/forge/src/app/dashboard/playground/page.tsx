"use client";

import { useEffect, useRef, useState } from "react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { ENDPOINTS, getEndpointData } from "./_components/playground-data";
import {
  EndpointBrowser,
  QuickActions,
  RequestBuilder,
  ResponseViewer,
  type RequestTab,
  type ResponseTab,
  type SelectedEndpoint,
} from "./_components/playground-panels";

/* DEMO_CONTENT */

export default function PlaygroundPage() {
  const [selectedEndpoint, setSelectedEndpoint] = useState<SelectedEndpoint>({
    method: "POST",
    path: "/v1/events",
  });
  const endpointData = getEndpointData(selectedEndpoint.method, selectedEndpoint.path);
  const [activeTab, setActiveTab] = useState<RequestTab>("body");
  const [responseTab, setResponseTab] = useState<ResponseTab>("body");
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(ENDPOINTS.map((g) => g.group)));
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const sendTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (sendTimerRef.current) clearTimeout(sendTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const toggleGroup = (group: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });
  };

  const selectEndpoint = (endpoint: SelectedEndpoint, nextTab?: RequestTab) => {
    const nextData = getEndpointData(endpoint.method, endpoint.path);
    setSelectedEndpoint(endpoint);
    setSent(false);
    if (nextTab) setActiveTab(nextTab);
    else if (!nextData.body && activeTab === "body") setActiveTab("headers");
  };

  const handleSend = () => {
    if (sendTimerRef.current) clearTimeout(sendTimerRef.current);
    setLoading(true);
    setSent(false);
    sendTimerRef.current = setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 800);
  };

  const handleCopy = async () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    try {
      await navigator.clipboard.writeText(endpointData.response);
      setCopied(true);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <MotionDiv variants={smoothStagger} initial="hidden" animate="visible">
      <MotionDiv variants={smoothFadeUp}>
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">API Playground</h1>
        <p className="mt-1 text-sm text-[var(--text-tertiary)]">Explore and test API endpoints interactively.</p>
        <p className="mt-2 text-xs text-[var(--text-tertiary)]" data-ai-disclosure="non-ai-surface">
          Responses shown here are mock fixtures, not AI-generated content. They mirror the API shapes used throughout the Forge dashboard
          preview.
        </p>
      </MotionDiv>

      <MotionDiv
        variants={smoothFadeUp}
        className="mt-6 grid gap-0 overflow-hidden rounded-xl border border-[var(--border-primary)] lg:grid-cols-[240px_1fr_1fr]"
      >
        <EndpointBrowser
          selectedEndpoint={selectedEndpoint}
          expandedGroups={expandedGroups}
          activeTab={activeTab}
          onToggleGroup={toggleGroup}
          onSelectEndpoint={selectEndpoint}
        />
        <RequestBuilder
          endpointData={endpointData}
          selectedEndpoint={selectedEndpoint}
          activeTab={activeTab}
          loading={loading}
          setActiveTab={setActiveTab}
          onSend={handleSend}
        />
        <ResponseViewer
          endpointData={endpointData}
          sent={sent}
          loading={loading}
          copied={copied}
          responseTab={responseTab}
          setResponseTab={setResponseTab}
          onCopy={handleCopy}
        />
      </MotionDiv>

      <MotionDiv variants={smoothFadeUp} className="mt-4 flex flex-wrap gap-2">
        <QuickActions selectedEndpoint={selectedEndpoint} onSelectEndpoint={selectEndpoint} />
      </MotionDiv>
    </MotionDiv>
  );
}
