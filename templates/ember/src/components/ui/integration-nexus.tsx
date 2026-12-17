"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { CreditCard, Database, Webhook, Mail, MessageSquare, Zap } from "lucide-react";

const APP_NODES = [
  { id: "stripe", icon: CreditCard, color: "text-(--primary)", bg: "bg-(--primary)/10", border: "border-(--primary)/20" },
  { id: "salesforce", icon: Database, color: "text-(--primary)", bg: "bg-(--primary)/10", border: "border-(--primary)/20" },
  { id: "webhook", icon: Webhook, color: "text-(--accent-fg)", bg: "bg-(--accent)/10", border: "border-(--primary)/20" },
  { id: "mailchimp", icon: Mail, color: "text-(--accent-fg)", bg: "bg-(--accent)/10", border: "border-(--primary)/20" },
  { id: "slack", icon: MessageSquare, color: "text-(--destructive)", bg: "bg-(--destructive)/10", border: "border-(--destructive)/20" },
];

export function IntegrationNexus() {
  const radius = 35; // Percentage radius

  // useReducedMotion() is null until resolved client-side; only `false` grants
  // animate-permission. The orbiting-particle loop animates SVG cx/cy AND opacity
  // and the core-pulse loop animates opacity — neither is suppressed by Motion's
  // reducedMotion="user" (transforms only) nor by the CSS reduced-motion reset
  // (CSS animations only), so without this gate they keep running for
  // reduced-motion users (WCAG 2.3.3). When !canAnimate the particles sit at their
  // base node positions and the core pulse rests at its base opacity, no loop.
  const prefersReducedMotion = useReducedMotion();
  const canAnimate = prefersReducedMotion === false;

  return (
    <div className="w-full h-[400px] md:h-[500px] relative bg-(--card) rounded-2xl border border-(--border) card-shadow-premium overflow-hidden flex items-center justify-center group flex-col">
      
      {/* Background Radar Rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
        <div className="w-[80%] md:w-[60%] aspect-square rounded-full border border-(--muted-fg) absolute" />
        <div className="w-[60%] md:w-[45%] aspect-square rounded-full border border-dashed border-(--muted-fg) absolute animate-spin-slow" style={{ animationDuration: "30s" }} />
      </div>

      {/* SVG Connecting Lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
        <defs>
          <linearGradient id="orb-glow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.8" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        {APP_NODES.map((_, i) => {
          const angle = (i * (360 / APP_NODES.length)) * (Math.PI / 180);
          const x2 = 50 + radius * Math.cos(angle);
          const y2 = 50 + radius * Math.sin(angle);
          
          return (
            <g key={i}>
              <line x1="50%" y1="50%" x2={`${x2}%`} y2={`${y2}%`} className="stroke-(--border)" strokeWidth="1" />
              {/* Animated particle on the line. Static end-state (reduced motion):
                  rests at its base node position, no opacity loop. */}
              <motion.circle
                r="2"
                fill="currentColor"
                className="text-(--primary)"
                initial={{ cx: `${x2}%`, cy: `${y2}%`, opacity: 0 }}
                animate={
                  canAnimate
                    ? { cx: "50%", cy: "50%", opacity: [0, 1, 0] }
                    : { cx: `${x2}%`, cy: `${y2}%`, opacity: 0.6 }
                }
                transition={
                  canAnimate
                    ? { duration: 1.5, delay: i * 0.4, repeat: Infinity, ease: "linear" }
                    : { duration: 0 }
                }
              />
            </g>
          );
        })}
      </svg>

      {/* Center Core Node */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20">
        <div className="relative">
          {/* Pulse Effect — static end-state (reduced motion): rests at base
              scale + opacity, no loop. */}
          <motion.div
            className="absolute inset-0 rounded-full bg-(--primary) opacity-30 blur-md"
            animate={canAnimate ? { scale: [1, 1.5, 1], opacity: [0.3, 0.1, 0.3] } : { scale: 1, opacity: 0.3 }}
            transition={
              canAnimate
                ? { duration: 3, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0 }
            }
          />
          <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-(--primary) to-(--destructive) border-2 border-(--primary) flex items-center justify-center card-shadow-premium relative z-10 transition-transform group-hover:scale-105 duration-500">
            <Zap size={32} className="text-white fill-white" />
          </div>
        </div>
      </div>

      {/* Orbiting App Nodes */}
      {APP_NODES.map((node, i) => {
        const angle = (i * (360 / APP_NODES.length)) * (Math.PI / 180);
        const x = 50 + radius * Math.cos(angle);
        const y = 50 + radius * Math.sin(angle);

        return (
          <motion.div
            key={node.id}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 + 0.3, type: "spring" }}
            className={`absolute w-12 h-12 md:w-14 md:h-14 rounded-xl border ${node.border} ${node.bg} flex items-center justify-center card-shadow-premium backdrop-blur transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10 hover:scale-110 transition-all`}
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <node.icon size={20} className={node.color} />
          </motion.div>
        );
      })}

    </div>
  );
}
