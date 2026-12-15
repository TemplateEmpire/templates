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
  // LiveActivityRail adjusts state during render, which the React docs recommend
  // over an effect for derived state. This rule reports it as a false positive.
  {
    files: ["src/components/ui/live-activity-rail.tsx"],
    rules: { "react-hooks/refs": "off" },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "scripts/**"]),
  {
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
]);

export default eslintConfig;
