import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // jsx-a11y recommended rules for WCAG 2.2 AA static analysis.
  // Spread rules only to avoid "Cannot redefine plugin" conflict with next.
  { rules: jsxA11y.flatConfigs.recommended.rules },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "scripts/**"]),
  {
    rules: {
      // Allow _-prefixed variables for destructure-to-omit pattern: const { key: _unused, ...rest } = obj;
      "@typescript-eslint/no-unused-vars": ["warn", { varsIgnorePattern: "^_", argsIgnorePattern: "^_" }],
    },
  },
  {
    // Marketing/UI primitives + animation hooks: legitimate render-time access
    // to Motion (motion/react) MotionValues and callback refs.
    files: [
      "src/hooks/**/*.ts",
      "src/components/ui/**/*.tsx",
      "src/components/sections/**/*.tsx",
      "src/components/layout/**/*.tsx",
    ],
    rules: {
      // Motion (motion/react) MotionValues are designed for render-time access via style={{ x, y }}.
      "react-hooks/refs": "off",
      // Animation hooks legitimately share refs between tilt + spotlight via callback ref pattern.
      "react-hooks/immutability": "off",
      // Event handlers like handleSend use Date.now() which the compiler incorrectly flags as impure render code.
      "react-hooks/purity": "off",
    },
  },
  {
    // Dashboard files that legitimately need the relax — explicit list rather
    // than `src/components/dashboard/**` so non-animation dashboard code stays
    // under the strict rules. New files don't get the relax automatically.
    // If a new file lights up one of these rules legitimately, add it here.
    files: [
      // Dashboard components that use MotionValues, callback refs, or Date.now() in handlers
      "src/components/dashboard/AddServerForm.tsx",
      "src/components/dashboard/ChatContextRail.tsx",
      "src/components/dashboard/ChatHeader.tsx",
      "src/components/dashboard/ChatHistoryPanel.tsx",
      "src/components/dashboard/ChatInput.tsx",
      "src/components/dashboard/ChatMessage.tsx",
      "src/components/dashboard/CommandPalette.tsx",
      "src/components/dashboard/DashboardSidebar.tsx",
      "src/components/dashboard/PlaygroundSidebar.tsx",
      "src/components/dashboard/RagDocumentRow.tsx",
      "src/components/dashboard/RagDocumentTable.tsx",
      "src/components/dashboard/TeamInviteForm.tsx",
      "src/components/dashboard/UsageCostByModel.tsx",
      "src/components/dashboard/UsagePeakHours.tsx",
      // Dashboard pages with motion / count-up animations / event-handler Date.now()
      "src/app/dashboard/page.tsx",
      "src/app/dashboard/playground/page.tsx",
      "src/app/dashboard/prompt-builder/page.tsx",
      "src/app/dashboard/model-comparison/page.tsx",
      "src/app/dashboard/rag-manager/page.tsx",
      "src/app/dashboard/usage/page.tsx",
    ],
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/immutability": "off",
      "react-hooks/purity": "off",
    },
  },
]);

export default eslintConfig;
