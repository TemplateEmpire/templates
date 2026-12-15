import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Full WCAG 2.2 AA static analysis — recommended ruleset catches: missing
  // alt text, unlabelled interactive elements, keyboard-inaccessible widgets,
  // invalid ARIA roles, missing lang attribute, low-quality anchor text, etc.
  // Runs at lint time so a11y regressions are caught before Lighthouse.
  //
  // Plugin is already registered by eslint-config-next — spread rules only
  // to avoid "Cannot redefine plugin" conflict.
  { rules: jsxA11y.flatConfigs.recommended.rules },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "scripts/**"]),
  {
    rules: {
      // Allow _-prefixed variables for destructure-to-omit pattern: const { key: _unused, ...rest } = obj;
      "@typescript-eslint/no-unused-vars": ["warn", { varsIgnorePattern: "^_", argsIgnorePattern: "^_" }],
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
      "src/app/dashboard/**/*.tsx",
    ],
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/immutability": "off",
      "react-hooks/purity": "off",
    },
  },
]);

export default eslintConfig;
