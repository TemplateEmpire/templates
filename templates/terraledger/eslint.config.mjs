import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // jsx-a11y: registered and scoped by ...nextVitals spread — cannot add separate config object.
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
  {
    files: ["src/components/globe/**/*.tsx", "src/components/providers.tsx"],
    rules: {
      // Three.js objects are created imperatively during render (new THREE.Line, etc.)
      // React Compiler flags these as impure but they are standard R3F patterns.
      "react-hooks/purity": "off",
      "react-hooks/immutability": "off",
      // SSR-safe hydration sync requires setState in useEffect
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
      "src/hooks/**/*.ts",
      "src/components/ui/**/*.tsx",
      "src/components/sections/**/*.tsx",
      "src/components/layout/**/*.tsx",
      "src/components/dashboard/**/*.tsx",
      "src/app/dashboard/page.tsx",
    ],
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/immutability": "off",
      "react-hooks/purity": "off",
    },
  },
]);

export default eslintConfig;