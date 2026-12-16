"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { TEAM } from "@/lib/mock-data";

export function IssueCommentForm() {
  const [comment, setComment] = useState("");
  const self = TEAM[0]; // Wei Zhang

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setComment("");
  }

  return (
    <div className="flex gap-3 pt-4 border-t border-[var(--border-subtle)]">
      <Avatar initials={self.initials} color={self.avatarColor} size="sm" className="shrink-0 mt-0.5" />
      <form onSubmit={handleSubmit} className="flex-1">
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-label="Leave a comment"
          placeholder="Leave a comment…"
          rows={3}
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/50 focus:border-[var(--brand-accent)] transition-all resize-none mb-2"
        />
        <Button type="submit" size="sm" disabled={!comment.trim()}>
          Comment
        </Button>
      </form>
    </div>
  );
}
