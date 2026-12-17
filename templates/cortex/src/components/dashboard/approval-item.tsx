"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ApprovalItem as TApprovalItem } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";
import { smoothTransition } from "@/lib/animations";
import { STAGGER } from "@/lib/tokens";

interface ApprovalItemProps {
  item: TApprovalItem;
  index?: number;
}

export function ApprovalItem({ item, index = 0 }: ApprovalItemProps) {
  const [state, setState] = useState<"pending" | "approved" | "rejected">("pending");

  const riskVariant =
    item.risk === "high" ? "error" : item.risk === "medium" ? "amber" : "idle";

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ ...smoothTransition, delay: index * STAGGER.tight }}
      animate={{ opacity: state !== "pending" ? 0.5 : 1 }}
      className="panel flex flex-col gap-3 transition-opacity"
      aria-label={`Approval request from ${item.agentName}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-xs font-semibold text-(--text-secondary) font-mono">
              {item.agentName}
            </span>
            <Badge variant={riskVariant}>{item.risk} risk</Badge>
            {state !== "pending" && (
              <Badge variant={state === "approved" ? "running" : "error"}>
                {state}
              </Badge>
            )}
          </div>
          <p className="text-sm text-(--text-primary) font-mono break-all leading-snug">
            {item.action}
          </p>
        </div>
        <span className="text-xs text-(--text-tertiary) shrink-0 mt-0.5">{item.requestedAt}</span>
      </div>

      <p className="text-xs text-(--text-secondary) leading-relaxed">{item.context}</p>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-(--border-default)">
        <p className="text-xs font-mono text-(--text-tertiary) flex-1 min-w-0 truncate">
          {item.details}
        </p>
        <AnimatePresence mode="wait">
          {state === "pending" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2"
            >
              <Button
                variant="outline"
                size="sm"
                onClick={() => setState("rejected")}
                aria-label={`Reject: ${item.action}`}
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Reject
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={() => setState("approved")}
                aria-label={`Approve: ${item.action}`}
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Approve
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}
