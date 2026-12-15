"use client";

import { motion } from "motion/react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { MessageSquare, Heart, Eye, Share2, Users } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

const PLATFORMS = [
  { name: "Twitter / X", handle: "@ember", followers: "24.8k", growth: "+2.1%", posts: 148, engagement: "4.2%", color: "bg-blue-500" },
  { name: "LinkedIn", handle: `${SITE_CONFIG.name} Technologies`, followers: "18.3k", growth: "+3.7%", posts: 62, engagement: "6.8%", color: "bg-indigo-600" },
  { name: "Instagram", handle: "@ember.app", followers: "12.1k", growth: "+5.2%", posts: 94, engagement: "3.9%", color: "bg-pink-500" },
];

const RECENT_POSTS = [
  {
    platform: "Twitter / X",
    content: `Marketing automation should feel like a superpower, not a chore. That's why we built ${SITE_CONFIG.name}.`,
    impressions: "42.1k",
    engagement: "1,847",
    likes: "412",
    shares: "89",
    time: "2h ago",
  },
  {
    platform: "LinkedIn",
    content: "Excited to announce our new A/B testing engine. Test subject lines, send times, and content variants all from one workflow.",
    impressions: "28.9k",
    engagement: "2,341",
    likes: "534",
    shares: "127",
    time: "1d ago",
  },
  {
    platform: "Instagram",
    content: "Behind the scenes of our Q1 planning session. The team is fired up for what's coming next.",
    impressions: "15.2k",
    engagement: "982",
    likes: "845",
    shares: "34",
    time: "3d ago",
  },
];

export default function SocialMediaPage() {
  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <div>
        <h2 className="text-lg font-display font-bold text-(--fg) flex items-center gap-2">
          <MessageSquare size={20} className="text-(--primary)" /> Social Media
        </h2>
        <p className="text-sm text-(--muted-fg) mt-1">Monitor social presence and engagement across platforms</p>
      </div>

      {/* Platform cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PLATFORMS.map((p, i) => (
          <motion.div
            key={p.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
          >
            <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl p-5 card-shadow-premium h-full">
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 rounded-xl ${p.color} flex items-center justify-center`}>
                  <MessageSquare size={18} className="text-white" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-(--fg) text-sm">{p.name}</h3>
                  <p className="text-xs text-(--muted-fg)">{p.handle}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-(--muted-fg)">Followers</p>
                  <p className="text-lg font-bold text-(--fg)">{p.followers}</p>
                  <p className="text-xs text-severity-success font-semibold">{p.growth}</p>
                </div>
                <div>
                  <p className="text-xs text-(--muted-fg)">Posts (30d)</p>
                  <p className="text-lg font-bold text-(--fg)">{p.posts}</p>
                  <p className="text-xs text-(--muted-fg)">{p.engagement} eng.</p>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>

      {/* Recent posts */}
      <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium">
        <div className="p-5 border-b border-(--border)">
          <h3 className="font-display font-bold text-(--fg)">Recent Posts</h3>
        </div>
        <div className="divide-y divide-(--border)">
          {RECENT_POSTS.map((post, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.1 }}
              className="p-5 hover:bg-(--muted)/10 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-(--primary)">{post.platform}</span>
                <span className="text-xs text-(--muted-fg)">{post.time}</span>
              </div>
              <p className="text-sm text-(--fg) leading-relaxed mb-3">{post.content}</p>
              <div className="flex items-center gap-5 text-xs text-(--muted-fg)">
                <span className="flex items-center gap-1"><Eye size={12} /> {post.impressions}</span>
                <span className="flex items-center gap-1"><Users size={12} /> {post.engagement}</span>
                <span className="flex items-center gap-1"><Heart size={12} /> {post.likes}</span>
                <span className="flex items-center gap-1"><Share2 size={12} /> {post.shares}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </SpotlightCard>
    </div>
  );
}
