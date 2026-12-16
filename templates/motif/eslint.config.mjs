// @ts-check
import { defineConfig } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";

export default defineConfig([
  nextVitals,
  nextTs,
  // jsx-a11y recommended rules for WCAG 2.2 AA static analysis.
  // Spread rules only to avoid "Cannot redefine plugin" conflict with next.
  { rules: jsxA11y.flatConfigs.recommended.rules },
  {
    ignores: [".next/**", "out/**", "build/**", "next-env.d.ts"],
  },
  {
    rules: {
      "react-hooks/set-state-in-effect": "off",
    },
  },
  {
    // Animation-bearing surfaces — UI primitives, marketing sections,
    // layout shells, animation hooks, and any other surfaces that share
    // the same patterns (see the `files` list below for exact coverage). The React Compiler ESLint plugin incorrectly flags
    // several React-blessed idioms used in these files:
    //   - render-time access to Motion (motion/react) MotionValues via `style={{ x, y }}`
    //   - callback ref sharing between tilt + spotlight overlays
    //   - render-time refs+setState ("adjust state during render", per react.dev)
    //   - `Date.now()` inside event handlers (legitimately impure)
    //
    // EXTEND the `files` list below when adding new surfaces with the same
    // patterns (e.g. count-up tiles with MotionValue refs).
    files: [
      "src/components/ui/**/*.tsx",
      "src/components/sections/**/*.tsx",
      "src/components/layout/**/*.tsx",
      "src/hooks/**/*.ts",
    ],
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/immutability": "off",
      "react-hooks/purity": "off",
    },
  },
]);
