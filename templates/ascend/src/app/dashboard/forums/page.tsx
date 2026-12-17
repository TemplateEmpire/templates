import type { Metadata } from "next";
import { Pin, CheckCircle, Eye, MessageCircle } from "lucide-react";
import { forumThreads } from "@/lib/mock-data";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Discussion Forums" };

export default function ForumsPage() {
  const totalThreads = forumThreads.length;
  const totalReplies = forumThreads.reduce((s, t) => s + t.replies, 0);
  const solvedCount = forumThreads.filter((t) => t.solved).length;

  return (
    <div className="p-6 lg:p-8 max-w-[1200px]">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-(--text-primary)">Discussion Forums</h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Course discussions, Q&A, and peer support.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="panel p-4">
          <p className="text-2xl font-extrabold text-(--text-primary)">{totalThreads}</p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Threads</p>
        </div>
        <div className="panel p-4">
          <p className="text-2xl font-extrabold text-(--brand-blue)">{totalReplies}</p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Replies</p>
        </div>
        <div className="panel p-4">
          <p className="text-2xl font-extrabold text-(--brand-accent-text)">{solvedCount}</p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Solved</p>
        </div>
      </div>

      {/* Thread list */}
      <div className="panel divide-y divide-(--border-default)">
        {forumThreads.map((thread) => (
          <div key={thread.id} className="flex items-start gap-4 px-5 py-4 hover:bg-(--bg-elevated) transition-colors">
            <Avatar name={thread.author} initials={thread.authorInitials} size="sm" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                {thread.pinned && <Pin className="h-3 w-3 text-(--brand-xp) shrink-0" aria-label="Pinned" />}
                <h3 className="text-sm font-semibold text-(--text-primary) truncate">{thread.title}</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default" className="text-[9px]">{thread.course}</Badge>
                {thread.solved && (
                  <Badge variant="active" className="text-[9px]">
                    <CheckCircle className="h-2.5 w-2.5 mr-0.5" aria-hidden />
                    Solved
                  </Badge>
                )}
                <span className="text-[10px] text-(--text-tertiary)">{thread.author}</span>
                <span className="text-[10px] text-(--text-tertiary)">&middot; {thread.lastActivity}</span>
              </div>
            </div>
            <div className="flex items-center gap-4 shrink-0 text-(--text-tertiary)">
              <span className="flex items-center gap-1 text-xs">
                <MessageCircle className="h-3 w-3" aria-hidden />
                {thread.replies}
              </span>
              <span className="flex items-center gap-1 text-xs">
                <Eye className="h-3 w-3" aria-hidden />
                {thread.views}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
