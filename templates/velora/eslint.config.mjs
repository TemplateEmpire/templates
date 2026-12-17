import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Documentation and CI/CD templates — not part of the build
    ".docs/**",
    // Local agent memory/cache files
    ".remember/**",
    // Generated test artifacts
    "coverage/**",
    "test-results/**",
    "playwright-report/**",
    // CommonJS scripts use require() by design
    "**/*.cjs",
  ]),
]);

export default eslintConfig;
