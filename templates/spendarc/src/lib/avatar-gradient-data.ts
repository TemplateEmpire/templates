/**
 * avatarGradient — produces a deterministic CSS gradient string from a two-character
 * initials string. Each character's char-code is multiplied by a prime to spread hues
 * across the visible spectrum. The resulting colours are intentional variety for demo
 * avatar placeholders — NOT brand colours. Replace with real photos/avatars in production.
 */
export function avatarGradient(initials: string): string {
  const h0 = (initials.charCodeAt(0) * 37) % 360;
  const h1 = (initials.charCodeAt(1) * 59) % 360;
  return `linear-gradient(135deg, oklch(0.45 0.2 ${h0}) 0%, oklch(0.35 0.18 ${h1}) 100%)`;
}
