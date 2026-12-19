import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import jsxA11y from "eslint-plugin-jsx-a11y";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import tailwindcss from "eslint-plugin-tailwindcss";
import globals from "globals";

export default defineConfig([
  globalIgnores([".next/**", "out/**", "node_modules/**", "public/**", "next-env.d.ts"]),

  js.configs.recommended,
  ...nextVitals,
  ...nextTs,
  { rules: jsxA11y.flatConfigs.recommended.rules },

  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      "simple-import-sort": simpleImportSort,
      tailwindcss,
    },
    settings: {
      tailwindcss: {
        cssConfigPath: "./src/styles/globals.css",
      },
    },
    rules: {
      "no-console": ["error", { allow: ["warn", "info", "error"] }],
      "no-restricted-syntax": ["error", { selector: "TSEnumDeclaration", message: "Don't declare enums" }],
      "prefer-arrow-callback": "error",
      "prefer-const": "error",
      "func-style": ["error", "expression"],
      "arrow-body-style": ["error", "always"],
      "no-restricted-imports": ["error", { paths: [{ name: "react", importNames: ["default"] }] }],
      "react/prop-types": "off",
      "react/react-in-jsx-scope": "off",
      "react/display-name": "error",
      "react/jsx-handler-names": [
        "error",
        {
          eventHandlerPrefix: "handle",
          eventHandlerPropPrefix: "on",
          checkLocalVariables: true,
          checkInlineFunction: true,
        },
      ],
      "react/destructuring-assignment": ["error", "never"],
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      // useEffect 内でのデータ取得を指摘する React Compiler 向けの新ルール。取得処理を見直すまでは警告にとどめる
      "react-hooks/set-state-in-effect": "warn",
      "import/newline-after-import": "error",
      "import/no-default-export": "error",
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
      "tailwindcss/classnames-order": "warn",
      "tailwindcss/no-custom-classname": "warn",
      "tailwindcss/no-contradicting-classname": "error",
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-require-imports": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "@typescript-eslint/consistent-type-imports": ["warn", { prefer: "type-imports" }],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/naming-convention": [
        "error",
        { selector: ["typeAlias", "typeParameter"], format: ["PascalCase"] },
        {
          selector: ["property", "parameterProperty", "method"],
          format: ["camelCase"],
        },
        // classcat に渡す "p-3 bg-blue-200" のような引用符が必要なキーは対象外にする
        { selector: "objectLiteralProperty", modifiers: ["requiresQuotes"], format: null },
        {
          selector: "variable",
          types: ["boolean"],
          format: ["PascalCase"],
          prefix: ["is", "has", "should"],
        },
      ],
      "jsx-a11y/anchor-is-valid": [
        "error",
        {
          components: ["Link"],
          specialLink: ["hrefLeft", "hrefRight"],
          aspects: ["invalidHref", "preferButton"],
        },
      ],
    },
  },

  {
    files: ["src/pages/**/*.tsx"],
    rules: { "import/no-default-export": "off" },
  },

  prettier,
]);
