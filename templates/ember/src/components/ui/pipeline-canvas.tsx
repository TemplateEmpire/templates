"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Users, Mail, MousePointerClick, Filter } from "lucide-react";

const NODES = [
  { id: 1, type: "trigger", title: "Segment Entry", desc: "High Intent Users", icon: Users, x: 10, y: 50, color: "text-(--primary)", bg: "bg-(--primary)/10", border: "border-(--primary)/20" },
  { id: 2, type: "action", title: "Wait 2 Hours", desc: "Delay", icon: Filter, x: 35, y: 50, color: "text-(--muted-fg)", bg: "bg-(--muted)", border: "border-(--border)" },
  { id: 3, type: "action", title: "Send Email", desc: "Welcome Flow", icon: Mail, x: 60, y: 25, color: "text-(--destructive)", bg: "bg-(--destructive)/10", border: "border-(--destructive)/20" },
  { id: 4, type: "action", title: "Send SMS", desc: "Promo Code", icon: MousePointerClick, x: 60, y: 75, color: "text-(--primary)", bg: "bg-(--primary)/10", border: "border-(--primary)/20" },
  { id: 5, type: "end", title: "Goal Met", desc: "Converted", icon: Users, x: 90, y: 50, color: "text-(--fg)", bg: "bg-(--card)", border: "border-(--border)" }
];

export function PipelineCanvas() {
  // useReducedMotion() is null until resolved client-side; only `false` grants
  // animate-permission. The data-packet loops animate SVG strokeDashoffset, which
  // Motion's reducedMotion="user" does NOT suppress (transforms only) and the CSS
  // reduced-motion reset does NOT touch (CSS animations only) — so without this
  // gate they keep travelling for reduced-motion users (WCAG 2.3.3). When
  // !canAnimate the packet strokes render fully drawn (offset 0), no loop.
  const prefersReducedMotion = useReducedMotion();
  const canAnimate = prefersReducedMotion === false;

  // Simple bezier curve generator from node to node
  const generatePath = (startX: number, startY: number, endX: number, endY: number) => {
    const cp1x = startX + (endX - startX) / 2;
    const cp1y = startY;
    const cp2x = startX + (endX - startX) / 2;
    const cp2y = endY;
    return `M ${startX}% ${startY}% C ${cp1x}% ${cp1y}%, ${cp2x}% ${cp2y}%, ${endX}% ${endY}%`;
  };

  return (
    <div className="w-full h-full min-h-[400px] md:min-h-[500px] relative bg-gradient-to-br from-(--bg) to-(--muted)/20 overflow-hidden flex items-center justify-center rounded-2xl border border-(--border) card-shadow-premium">
      
      {/* Grid Pattern Background */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none" 
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, currentcolor 1px, transparent 0)', backgroundSize: '24px 24px' }} 
      />

      {/* SVG Connections Layer */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none stroke-(--border)" style={{ fill: "none", strokeWidth: 2 }}>
        <path d={generatePath(10, 50, 35, 50)} />
        <path d={generatePath(35, 50, 60, 25)} />
        <path d={generatePath(35, 50, 60, 75)} />
        <path d={generatePath(60, 25, 90, 50)} />
        <path d={generatePath(60, 75, 90, 50)} />

        {/* Animated Data Packets (Glowing dashes representing traffic). Static
            end-state (reduced motion): the packet stroke is fully drawn along the
            path (offset 0, solid), no travelling loop. */}
        <motion.path
          d={generatePath(10, 50, 35, 50)}
          className="stroke-(--primary)"
          strokeWidth={3}
          strokeDasharray="0 100"
          animate={
            canAnimate
              ? { strokeDasharray: "20 100", strokeDashoffset: -100 }
              : { strokeDasharray: "100 0", strokeDashoffset: 0 }
          }
          transition={
            canAnimate
              ? { duration: 1.5, repeat: Infinity, ease: "linear" }
              : { duration: 0 }
          }
        />
        <motion.path
          d={generatePath(35, 50, 60, 25)}
          className="stroke-(--primary)"
          strokeWidth={3}
          strokeDasharray="0 100"
          animate={
            canAnimate
              ? { strokeDasharray: "20 100", strokeDashoffset: -100 }
              : { strokeDasharray: "100 0", strokeDashoffset: 0 }
          }
          transition={
            canAnimate
              ? { duration: 1.5, repeat: Infinity, ease: "linear", delay: 0.5 }
              : { duration: 0 }
          }
        />
      </svg>

      {/* Nodes Layer */}
      {NODES.map((node, i) => (
        <motion.div
          key={node.id}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: i * 0.1, type: "spring" }}
          className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10 group"
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
        >
          <div className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl border ${node.border} ${node.bg} flex items-center justify-center card-shadow backdrop-blur-sm group-hover:scale-105 transition-transform`}>
            <node.icon size={24} className={node.color} />
          </div>
          
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 text-center opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-(--card) border border-(--border) px-3 py-1.5 rounded-lg shadow-xl font-sans">
            <p className="text-xs font-bold text-(--fg)">{node.title}</p>
            <p className="text-[10px] text-(--muted-fg)">{node.desc}</p>
            {node.type !== "trigger" && (
              <div className="mt-1 flex items-center justify-center gap-2 text-[10px] text-(--primary) font-bold bg-(--primary)/10 px-2 py-0.5 rounded">
                +4.2% Conv
              </div>
            )}
          </div>
        </motion.div>
      ))}

    </div>
  );
}
