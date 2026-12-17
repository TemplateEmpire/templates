import { cn } from "@/lib/utils";

interface TextSheenProps {
  text: string;
  className?: string;
  /** Seconds for one pass of the light. */
  duration?: number;
}

const STYLES = `
@media (prefers-reduced-motion: no-preference) {
  .text-sheen {
    mask-image: linear-gradient(105deg, #000 42%, rgb(0 0 0 / 0.5) 50%, #000 58%);
    mask-size: 300% 100%;
    animation: text-sheen linear infinite;
  }
}
@keyframes text-sheen { from { mask-position: 100% 0; } to { mask-position: 0% 0; } }
`;

/**
 * Text with a band of light passing through it. The band is a mask over the
 * text, so the text keeps its own colour and contrast between passes.
 */
export function TextSheen({ text, className, duration = 5 }: TextSheenProps) {
  return (
    <>
      <style href="text-sheen" precedence="default">{STYLES}</style>
      <span className={cn("text-sheen inline-block", className)} style={{ animationDuration: `${duration}s` }}>
        {text}
      </span>
    </>
  );
}
