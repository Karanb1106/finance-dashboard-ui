# Finance Dashboard UI (React + TypeScript)

A finance dashboard UI created for an intern assignment, including:

- Dashboard summary cards: Total balance, income, expenses
- Time-based line chart (balance trend)
- Categorical pie chart (expense breakdown)
- Transaction list with search, category/type filters, sorting, and empty state
- Role-based UI behavior: Viewer read-only, Admin can add/edit/remove transactions
- Insights (highest category, monthly comparison, savings rate)
- Dark mode toggle, responsive layout, and modern styles
- Zustand for state management, Chart.js for charts, Lucide icons

## Run project

```bash
cd finance-dashboard
npm install
npm run dev
```

Then open the provided local URL (usually http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Project structure

- `src/App.tsx`: Main dashboard UI and interaction logic
- `src/App.css`: Styling for cards, charts, tables, dark mode
- `src/store.ts`: Zustand state and mock transaction data
- `package.json`: dependencies: `react`, `react-dom`, `chart.js`, `react-chartjs-2`, `lucide-react`, `zustand`

## Features implemented

1. Dashboard Overview
   - Cards: Total Balance, Income, Expenses
   - Time-based chart (line trend)
   - Categorical visualization (expense pie chart)

2. Transactions Section
   - List of transactions with date, description, category, amount, type
   - Search, category filter, type filter
   - Admin mode: add/edit/delete
   - Viewer mode: view only

3. Basic Role-Based UI
   - Switch role in header select
   - Admin shows add/edit form and action buttons

4. Insights
   - Highest spending/earning category
   - Monthly comparison message
   - Net savings ratio

5. State management
   - Zustand handles transactions, role, filters, dark mode

6. UX
   - Mobile-friendly, responsive columns
   - Dark mode with body class toggle
   - Empty state handling

## Notes

- No backend required; data stored in-memory on reload.
- Optional improvement: persist state to localStorage, implement actual API.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs["recommended-typescript"],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```
