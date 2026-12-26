import ts from "typescript-eslint";
export default [
  ...ts.configs.recommended,
  {
    rules: {
      "no-empty": "error",
      "no-constant-condition": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
    },
  },
];
