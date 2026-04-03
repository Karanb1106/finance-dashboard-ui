import { useEffect, useMemo, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line, Pie } from "react-chartjs-2";
import {
  Search,
  PlusCircle,
  Moon,
  Sun,
  Users,
  Edit3,
  Trash2,
} from "lucide-react";
import { useFinanceStore, categories } from "./store";
import type { Transaction } from "./store";
import "./App.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
);

const toCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    value,
  );

const monthLabel = (date: string) => new Date(date).toISOString().slice(0, 7);

type TransactionForm = {
  date: string;
  description: string;
  category: string;
  amount: number;
  type: "income" | "expense";
};

function App() {
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [form, setForm] = useState<TransactionForm>({
    date: "",
    description: "",
    category: "Food",
    amount: 0,
    type: "expense",
  });

  const {
    transactions,
    role,
    search,
    categoryFilter,
    typeFilter,
    darkMode,
    setRole,
    setSearch,
    setCategoryFilter,
    setTypeFilter,
    addTransaction,
    updateTransaction,
    removeTransaction,
    toggleDarkMode,
  } = useFinanceStore();

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter(
        (tx) =>
          tx.description.toLowerCase().includes(search.toLowerCase()) ||
          tx.category.toLowerCase().includes(search.toLowerCase()),
      )
      .filter((tx) =>
        categoryFilter === "All" ? true : tx.category === categoryFilter,
      )
      .filter((tx) => (typeFilter === "all" ? true : tx.type === typeFilter))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, search, categoryFilter, typeFilter]);

  const totals = useMemo(() => {
    const income = transactions
      .filter((tx) => tx.type === "income")
      .reduce((sum, tx) => sum + tx.amount, 0);
    const expenses = transactions
      .filter((tx) => tx.type === "expense")
      .reduce((sum, tx) => sum + tx.amount, 0);
    return { income, expenses, balance: income - expenses };
  }, [transactions]);

  const timelineData = useMemo(() => {
    const groups = new Map<string, { income: number; expense: number }>();
    transactions.forEach((tx) => {
      const month = monthLabel(tx.date);
      const current = groups.get(month) ?? { income: 0, expense: 0 };
      if (tx.type === "income") current.income += tx.amount;
      else current.expense += tx.amount;
      groups.set(month, current);
    });
    const sorted = Array.from(groups.entries()).sort(([a], [b]) =>
      a.localeCompare(b),
    );
    const labels = sorted.map(([month]) => month);
    const balancePoints: number[] = [];
    let cum = 0;
    sorted.forEach(([, value]) => {
      cum += value.income - value.expense;
      balancePoints.push(cum);
    });
    return { labels, data: balancePoints };
  }, [transactions]);

  const categorySeries = useMemo(() => {
    const map = new Map<string, number>();
    transactions
      .filter((tx) => tx.type === "expense")
      .forEach((tx) =>
        map.set(tx.category, (map.get(tx.category) ?? 0) + tx.amount),
      );
    const labels = Array.from(map.keys());
    const data = Array.from(map.values());
    return { labels, data };
  }, [transactions]);

  const highestCategory = useMemo(() => {
    const sums = new Map<string, number>();
    transactions.forEach((tx) =>
      sums.set(tx.category, (sums.get(tx.category) ?? 0) + tx.amount),
    );
    const sorted = Array.from(sums.entries()).sort((a, b) => b[1] - a[1]);
    return sorted[0] ? `${sorted[0][0]} (${toCurrency(sorted[0][1])})` : "None";
  }, [transactions]);

  const monthlyComparison = useMemo(() => {
    const pts = [
      ...new Set(transactions.map((tx) => monthLabel(tx.date))),
    ].sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    if (pts.length < 2) return "Not enough history";
    const prev = pts[pts.length - 2];
    const curr = pts[pts.length - 1];
    const sum = (month: string) =>
      transactions
        .filter((tx) => monthLabel(tx.date) === month)
        .reduce(
          (acc, tx) => acc + (tx.type === "income" ? tx.amount : -tx.amount),
          0,
        );
    const last = sum(prev);
    const current = sum(curr);
    const diff = current - last;
    const pct = last === 0 ? 0 : (diff / Math.abs(last)) * 100;
    return `${curr}: ${toCurrency(current)} (${diff >= 0 ? "+" : ""}${toCurrency(diff)} | ${pct.toFixed(1)}%) from ${prev}`;
  }, [transactions]);

  useEffect(() => {
    document.body.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.date || !form.description || !form.amount || !form.category)
      return;

    const tx: Transaction = {
      id: editing ? editing.id : Math.random().toString(36).slice(2, 10),
      ...form,
      amount: Number(form.amount),
    };
    if (editing) updateTransaction(tx);
    else addTransaction(tx);

    setForm({
      date: "",
      description: "",
      category: "Food",
      amount: 0,
      type: "expense",
    });
    setEditing(null);
  };

  const startEdit = (tx: Transaction) => {
    setEditing(tx);
    setForm({
      date: tx.date,
      description: tx.description,
      category: tx.category,
      amount: tx.amount,
      type: tx.type,
    });
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Finance Dashboard</h1>
          <p>
            Role: <strong>{role}</strong>
          </p>
        </div>
        <div className="actions">
          <button
            onClick={toggleDarkMode}
            className="icon-button"
            aria-label="toggle dark mode"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as "Viewer" | "Admin")}
            aria-label="role selector"
          >
            <option value="Viewer">Viewer</option>
            <option value="Admin">Admin</option>
          </select>
        </div>
      </header>

      <section className="grid-overview">
        <article className="summary-card">
          <p>Total Balance</p>
          <h2>{toCurrency(totals.balance)}</h2>
        </article>
        <article className="summary-card">
          <p>Total Income</p>
          <h2>{toCurrency(totals.income)}</h2>
        </article>
        <article className="summary-card">
          <p>Total Expenses</p>
          <h2>{toCurrency(totals.expenses)}</h2>
        </article>
      </section>

      <section className="charts-row">
        <div className="card chart-card">
          <h3>Balance Trend</h3>
          <Line
            data={{
              labels: timelineData.labels,
              datasets: [
                {
                  label: "Account Balance",
                  data: timelineData.data,
                  fill: true,
                  backgroundColor: "rgba(99, 179, 237, 0.2)",
                  borderColor: "#60a5fa",
                  tension: 0.3,
                },
              ],
            }}
            options={{
              responsive: true,
              plugins: { legend: { display: false } },
            }}
          />
        </div>

        <div className="card chart-card">
          <h3>Expense Breakdown</h3>
          {categorySeries.labels.length ? (
            <Pie
              data={{
                labels: categorySeries.labels,
                datasets: [
                  {
                    data: categorySeries.data,
                    backgroundColor: [
                      "#ef4444",
                      "#f97316",
                      "#eab308",
                      "#22c55e",
                      "#3b82f6",
                      "#8b5cf6",
                      "#ec4899",
                      "#14b8a6",
                      "#64748b",
                      "#a855f7",
                    ],
                  },
                ],
              }}
              options={{
                responsive: true,
                plugins: { legend: { position: "bottom" } },
              }}
            />
          ) : (
            <p>No expense data available</p>
          )}
        </div>
      </section>

      <section className="data-board">
        <header className="board-header">
          <h3>Transactions</h3>
          <div className="filter-group">
            <Search size={16} />
            <input
              value={search}
              placeholder="Search description or category"
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
            >
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
        </header>

        {role === "Admin" && (
          <section className="card form-card">
            <h4>{editing ? "Edit Transaction" : "Add Transaction"}</h4>
            <form onSubmit={handleSubmit} className="transaction-form">
              <input
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, date: e.target.value }))
                }
                required
              />
              <input
                type="text"
                value={form.description}
                placeholder="Description"
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                required
              />
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value }))
                }
              >
                {categories
                  .filter((c) => c !== "All")
                  .map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
              </select>
              <input
                type="number"
                value={form.amount}
                placeholder="Amount"
                min="0"
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    amount: Number(e.target.value),
                  }))
                }
                required
              />
              <select
                value={form.type}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    type: e.target.value as "income" | "expense",
                  }))
                }
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
              <button type="submit" className="primary-btn">
                <PlusCircle size={14} /> {editing ? "Update" : "Add"}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(null);
                    setForm({
                      date: "",
                      description: "",
                      category: "Food",
                      amount: 0,
                      type: "expense",
                    });
                  }}
                  className="ghost-btn"
                >
                  Cancel
                </button>
              )}
            </form>
          </section>
        )}

        <div className="table-wrapper">
          {filteredTransactions.length ? (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Type</th>
                  {role === "Admin" && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{new Date(tx.date).toLocaleDateString()}</td>
                    <td>{tx.description}</td>
                    <td>{tx.category}</td>
                    <td className={tx.type}>{toCurrency(tx.amount)}</td>
                    <td>{tx.type}</td>
                    {role === "Admin" && (
                      <td className="actions-cell">
                        <button
                          className="icon-button"
                          onClick={() => startEdit(tx)}
                          aria-label="edit transaction"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          className="icon-button danger"
                          onClick={() => removeTransaction(tx.id)}
                          aria-label="delete transaction"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="empty-state">
              No transactions found matching selection.
            </p>
          )}
        </div>
      </section>

      <section className="card insights-card">
        <h3>Insights</h3>
        <ul>
          <li>
            <Users size={16} /> Highest total category:{" "}
            <strong>{highestCategory}</strong>
          </li>
          <li>
            <Users size={16} /> {monthlyComparison}
          </li>
          <li>
            <Users size={16} /> Net savings rate:{" "}
            <strong>
              {(totals.balance === 0
                ? 0
                : (totals.balance / (totals.income || 1)) * 100
              ).toFixed(1)}
              %
            </strong>
          </li>
        </ul>
      </section>
    </div>
  );
}

export default App;
