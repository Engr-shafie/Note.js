import { useEffect, useMemo, useState } from "react";
import { financeApi } from "./services/api";

const initialForm = {
  title: "",
  amount: "",
  type: "expense",
  category: "General",
  date: new Date().toISOString().slice(0, 10),
};

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [filterType, setFilterType] = useState("all");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function loadTransactions() {
    try {
      setError("");
      setLoading(true);
      const data = await financeApi.getTransactions();
      const list = Array.isArray(data) ? data : data?.transactions || [];
      setTransactions(list);
    } catch (err) {
      setError(err.message || "Cilad ayaa ka dhacday soo raridda xogta.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const item of transactions) {
      const amt = Number(item.amount) || 0;
      if (item.type === "income") income += amt;
      else expense += amt;
    }
    return { income, expense, balance: income - expense };
  }, [transactions]);

  const filtered = useMemo(() => {
    if (filterType === "all") return transactions;
    return transactions.filter((t) => t.type === filterType);
  }, [transactions, filterType]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || Number(form.amount) <= 0) {
      setError("Fadlan geli cinwaan iyo lacag ka weyn 0.");
      return;
    }
    try {
      setSubmitting(true);
      setError("");
      await financeApi.createTransaction({
        ...form,
        amount: Number(form.amount),
      });
      setForm(initialForm);
      await loadTransactions();
    } catch (err) {
      setError(err.message || "Ma suuragelin kaydinta.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    try {
      setError("");
      await financeApi.deleteTransaction(id);
      setTransactions((prev) => prev.filter((t) => (t._id || t.id) !== id));
    } catch (err) {
      setError(err.message || "Ma suuragelin tirtiridda.");
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>Finance Tracker</h1>
        <button onClick={loadTransactions} disabled={loading}>
          Cusbooneysii
        </button>
      </header>

      <section className="cards">
        <div className="card">
          <span>Balance</span>
          <strong>${summary.balance.toFixed(2)}</strong>
        </div>
        <div className="card">
          <span>Income</span>
          <strong className="income">+${summary.income.toFixed(2)}</strong>
        </div>
        <div className="card">
          <span>Expense</span>
          <strong className="expense">-${summary.expense.toFixed(2)}</strong>
        </div>
      </section>

      {error && <div className="error">{error}</div>}

      <form className="form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Cinwaanka (tusaale: Rent, Salary)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Qiimaha"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
        />
        <select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <input
          type="text"
          placeholder="Category"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        />
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
        />
        <button type="submit" disabled={submitting}>
          {submitting ? "Kaydinaya..." : "Ku dar"}
        </button>
      </form>

      <div className="filters">
        <button
          className={filterType === "all" ? "active" : ""}
          onClick={() => setFilterType("all")}
        >
          All
        </button>
        <button
          className={filterType === "income" ? "active" : ""}
          onClick={() => setFilterType("income")}
        >
          Income
        </button>
        <button
          className={filterType === "expense" ? "active" : ""}
          onClick={() => setFilterType("expense")}
        >
          Expense
        </button>
      </div>

      {loading ? (
        <p>Xogta ayaa soo degaysa...</p>
      ) : filtered.length === 0 ? (
        <p>Wax dhaqdhaqaaq maaliyadeed ah ma jiro.</p>
      ) : (
        <ul className="list">
          {filtered.map((t) => {
            const id = t._id || t.id;
            return (
              <li key={id} className="item">
                <div>
                  <strong>{t.title}</strong>
                  <div className="meta">
                    {t.category || "General"} •{" "}
                    {t.date ? String(t.date).slice(0, 10) : ""}
                  </div>
                </div>
                <div className="actions">
                  <span className={t.type === "income" ? "income" : "expense"}>
                    {t.type === "income" ? "+" : "-"}$
                    {Number(t.amount || 0).toFixed(2)}
                  </span>
                  <button onClick={() => handleDelete(id)}>Tirtir</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}