import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,

  {
    rules: {
      "@typescript-eslint/no-explicit-any": "off", // allow `any` type
      "@typescript-eslint/no-unused-vars": "off", // allow unused variables
      "no-unused-vars": "off", // base rule (for JS)
      "no-console": "off", // allow console.log
      "no-empty-function": "off", // allow empty functions
      "@typescript-eslint/no-empty-function": "off",
      // new in eslint-config-next 16 (React Compiler rules); existing code relies on these patterns
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/immutability": "off",
      "react-hooks/refs": "off",
    },
  },

  // new-site animation engine: verbatim ports of the original dense canvas / Three.js scripts
  // (`// @ts-nocheck`, terse expression statements). The React layer next to it is linted normally.
  {
    files: ["src/app/v2/_engine/**/*.ts", "src/app/v3/_engine/**/*.ts"],
    rules: {
      "@typescript-eslint/ban-ts-comment": "off",
      "@typescript-eslint/no-unused-expressions": "off",
      "prefer-const": "off",
    },
  },
];

export default eslintConfig;
