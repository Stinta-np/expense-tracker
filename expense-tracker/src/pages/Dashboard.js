import { useSelector, useDispatch } from "react-redux";
import { logout } from "../features/auth/authSlice";
import { addTransaction, deleteTransaction, updateTransaction } from "../features/transactions/transactionSlice";
import { useState } from "react";
import Chart from "../components/Chart";
import MonthlyChart from "../components/MonthlyChart";
import { useNavigate } from "react-router-dom";
import { fetchTransactions } from "../features/transactions/transactionSlice";
import { useEffect } from "react";

const CATEGORIES = [
  "General", "Travel", "Salary", 
  "Shopping","Rent","Petrol Expense",
  "Grocery Shopping","Online purchase",
  "Restaurant Bill","Entertainment","Electricity Bill",
  "Water Bill","Medical Emergency","Insurance"];

const CAT_META = {
  General:            { icon: "📌", color: "#8b8cf8" },
  Travel:             { icon: "✈️", color: "#38bdf8" },
  Salary:             { icon: "💼", color: "#4ade80" },
  Shopping:           { icon: "🛍️", color: "#f472b6" },

  Rent:               { icon: "🏠", color: "#fb7185" },
  "Petrol Expense":   { icon: "⛽", color: "#f97316" },
  "Grocery Shopping": { icon: "🛒", color: "#22c55e" },
  "Online purchase":  { icon: "💻", color: "#6366f1" },
  "Restaurant Bill":  { icon: "🍽️", color: "#eab308" },

  Entertainment:      { icon: "🎬", color: "#a855f7" },
  "Electricity Bill":     { icon: "💡", color: "#facc15" },
  "Water Bill":       { icon: "🚰", color: "#06b6d4" },
  "Medical Emergency":{ icon: "🏥", color: "#ef4444" },
  Insurance:          { icon: "🛡️", color: "#14b8a6" }
};

const MONTHS = ["All Months","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function StatCard({ label, value, positive, neutral }) {
  const color = neutral ? "#c8a85a" : positive ? "#3d9e5f" : "#e05252";
  return (
    <div style={{ ...S.statCard, borderTop: `3px solid ${color}` }}>
      <p style={{ ...S.statLabel }}>{label}</p>
      <p style={{ ...S.statValue, color }}>{value}</p>
    </div>
  );
}

function Dashboard() {
  const user     = useSelector((s) => s.auth.user);
  const { list, loading } = useSelector((s) => s.transactions);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [text, setText]         = useState("");
  const [amount, setAmount]     = useState("");
  const [category, setCategory] = useState("General");
  const [editId, setEditId]     = useState(null);
  const [filter, setFilter]     = useState("All");
  const [search, setSearch]     = useState("");
  const [month, setMonth]       = useState("All");
  const [toast, setToast]       = useState(null);
  useEffect(() => {dispatch(fetchTransactions());}, [dispatch]);

  const amounts  = list.map((t) => t.amount);
  const balance  = amounts.reduce((a, v) => a + v, 0);
  const income   = amounts.filter((v) => v > 0).reduce((a, v) => a + v, 0);
  const expense  = amounts.filter((v) => v < 0).reduce((a, v) => a + v, 0);

  const monthlyData = Array(12).fill(0);
  list.forEach((t) => {
    const m = new Date(t.date || Date.now()).getMonth();
    monthlyData[m] += t.amount;
  });

  const filteredList = list
    .filter((t) => {
        if (filter === "All") return true;
        if (filter === "No General") return t.category !== "General";
        return t.category === filter;
    })
    .filter((t) => t.text.toLowerCase().includes(search.toLowerCase()))
    .filter((t) => month === "All" ? true : new Date(t.date || Date.now()).getMonth().toString() === month);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  function handleSubmit() {
    const num = Number(amount);
    if (!amount || isNaN(num)) return;
    if (editId) {
      dispatch(updateTransaction({ id: editId, text, amount: num, category, date: new Date().toISOString() }));
      setEditId(null);
      showToast("Transaction updated");
    } else {
      dispatch(addTransaction({ id: Date.now(), text, amount: num, category, date: new Date().toISOString() }));
      showToast(num > 0 ? "Income added" : "Expense added");
    }
    setText(""); setAmount("");
  }

  function handleEdit(t) {
    setEditId(t.id); setText(t.text); setAmount(t.amount); setCategory(t.category);
    document.getElementById("addSection")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleDelete(id) {
    dispatch(deleteTransaction(id));
    showToast("Transaction deleted");
  }

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  return (
    <div style={S.root}>
      {/* Google Fonts */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />

      {/* Background decoration */}
      <div style={S.bgBlob1} />
      <div style={S.bgBlob2} />

      {/* ── SIDEBAR ── */}
      <aside style={S.sidebar}>
        <div style={S.sideTop}>
          <div style={S.logoMark}>₹</div>
          <h1 style={S.brand}>ledger.</h1>
          <p style={S.brandSub}>Personal Finance</p>
        </div>

        <div style={S.userChip}>
          <div style={S.avatar}>{user?.[0]?.toUpperCase() || "?"}</div>
          <div>
            <p style={S.userName}>{user}</p>
            <p style={S.userSub}>Personal account</p>
          </div>
        </div>

        <nav style={S.nav}>
  <div
    onClick={() => navigate("/dashboard")}
    style={{ ...S.navItem, ...S.navItemActive }}
  >
    <span style={S.navIcon}>◈</span>
    <span>Dashboard</span>
  </div>

  <div
    onClick={() => navigate("/transactions")}
    style={S.navItem}
  >
    <span style={S.navIcon}>⇄</span>
    <span>Transactions</span>
  </div>

  <div
    onClick={() => navigate("/analytics")}
    style={S.navItem}
  >
    <span style={S.navIcon}>◎</span>
    <span>Analytics</span>
  </div>

  <div
    onClick={() => navigate("/budgets")}
    style={S.navItem}
  >
    <span style={S.navIcon}>◇</span>
    <span>Budgets</span>
  </div>
</nav>

        <button style={S.logoutBtn} onClick={() => {
          dispatch(logout());
          navigate("/"); // ✅ home/login page
        }}>
         <span>⏻</span> Logout
        </button>
      </aside>

      {/* ── MAIN ── */}
      <main style={S.main}>

        {/* Header */}
        <div style={S.topBar}>
          <div>
            <h2 style={S.pageTitle}>Dashboard</h2>
            <p style={S.pageDate}>{dateStr}</p>
          </div>
        </div>

        {/* Stat cards */}
        <div style={S.statsRow}>
          <StatCard label="Net Balance"    value={`₹${balance.toLocaleString("en-IN")}`} neutral />
          <StatCard label="Total Income"   value={`₹${income.toLocaleString("en-IN")}`}  positive />
          <StatCard label="Total Expense"  value={`₹${Math.abs(expense).toLocaleString("en-IN")}`} />
        </div>

        {/* Content grid */}
        <div style={S.grid}>

          {/* ── LEFT COLUMN ── */}
          <div style={S.leftCol}>

            {/* Charts card */}
            <div style={S.card}>
              <p style={S.cardLabel}>Overview</p>
              <h3 style={S.cardTitle}>Income vs Expense</h3>
              <Chart income={income} expense={expense} />
            </div>

            <div style={S.card}>
              <p style={S.cardLabel}>2026</p>
              <h3 style={S.cardTitle}>Monthly Report</h3>
              <MonthlyChart data={monthlyData} />
            </div>

          </div>

          {/* ── RIGHT COLUMN ── */}
          <div style={S.rightCol}>

            {/* Add / Edit Transaction */}
            <div style={S.card} id="addSection">
              <p style={S.cardLabel}>{editId ? "Editing" : "New"}</p>
              <h3 style={S.cardTitle}>{editId ? "Edit Transaction" : "Add Transaction"}</h3>

              <div style={S.formGrid}>
                <div style={S.field}>
                  <label style={S.label}>Description</label>
                  <input
                    style={S.input}
                    placeholder="What was this for?"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                  />
                </div>

                <div style={S.field}>
                  <label style={S.label}>Category</label>
                  <select style={S.input} value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="">Select category</option>

                    {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                     {CAT_META[c]?.icon} {c}
                    </option>
                    ))}
                  </select>
                </div>

                <div style={S.field}>
                  <label style={S.label}>Amount (₹) — positive = income, negative = expense</label>
                  <input
                    style={S.input}
                    type="number"
                    placeholder="e.g. 5000 or -250"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  />
                </div>
              </div>

              <div style={S.formActions}>
                {editId && (
                  <button
                    style={S.cancelBtn}
                    onClick={() => { setEditId(null); setText(""); setAmount(""); }}
                  >
                    Cancel
                  </button>
                )}
                <button style={S.submitBtn} onClick={handleSubmit}>
                  {editId ? "Save Changes" : "+ Add Transaction"}
                </button>
              </div>
            </div>

            {/* Transactions */}
            <div style={S.card}>
              <p style={S.cardLabel}>History</p>
              <h3 style={S.cardTitle}>Transactions</h3>

              {/* Filters */}
              <div style={S.filters}>
                <input
                  style={{ ...S.input, ...S.searchInput }}
                  placeholder="🔍  Search..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select style={{ ...S.input, ...S.filterSelect }} value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option value="All">All categories</option>
                  <option value="No General">Without General</option>
                  {CATEGORIES.map((c) => (<option key={c} value={c}>{c}</option>))}
                </select>
                <select style={{ ...S.input, ...S.filterSelect }} value={month} onChange={(e) => setMonth(e.target.value)}>
                  {MONTHS.map((m, i) => (
                    <option key={i} value={i === 0 ? "All" : String(i - 1)}>{m}</option>
                  ))}
                </select>
              </div>

              {/* List */}
              <div style={S.txList}>
                {loading ? (
  <p>Loading transactions...</p>
) : list.length === 0 ? (
  <div style={S.empty}>
    <div style={S.emptyIcon}>🌱</div>
    <p>No transactions yet.<br />Add one above.</p>
  </div>
) : filteredList.length === 0 ? (
  <div style={S.empty}>
    <div style={S.emptyIcon}>🔍</div>
    <p>No results found.</p>
  </div>
) : (
  filteredList.map((t) => {
    const meta = CAT_META[t.category] || CAT_META.General;
    const isIncome = t.amount > 0;

    return (
      <div key={t.id} style={S.txItem}>
        <div style={{ ...S.txIconWrap, background: meta.color + "22" }}>
          <span style={S.txIcon}>{meta.icon}</span>
        </div>

        <div style={S.txInfo}>
          <p style={S.txName}>{t.text || t.category}</p>
          <p style={S.txMeta}>
            {t.category} · {new Date(t.date || Date.now()).toLocaleDateString("en-IN")}
          </p>
        </div>

        <p style={{ ...S.txAmount, color: isIncome ? "#3d9e5f" : "#e05252" }}>
          {isIncome ? "+" : ""}₹{Math.abs(t.amount).toLocaleString("en-IN")}
        </p>

        <div style={S.txActions}>
          <button style={S.editBtn} onClick={() => handleEdit(t)}>✎</button>
          <button style={S.delBtn} onClick={() => handleDelete(t.id)}>✕</button>
        </div>
      </div>
    );
  })
)}
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div style={S.toast}>
          <span style={S.toastDot} />
          {toast}
        </div>
      )}
    </div>
  );
}

/* ── Styles ── */
const S = {
  root: {
    display: "flex",
    minHeight: "100vh",
    background: "#faf8f4",
    fontFamily: "'DM Sans', sans-serif",
    position: "relative",
    overflow: "hidden",
  },
  bgBlob1: {
    position: "fixed", width: 600, height: 600, borderRadius: "50%",
    background: "radial-gradient(circle, rgba(200,168,90,0.08) 0%, transparent 70%)",
    top: -200, right: -100, pointerEvents: "none", zIndex: 0,
  },
  bgBlob2: {
    position: "fixed", width: 500, height: 500, borderRadius: "50%",
    background: "radial-gradient(circle, rgba(61,158,95,0.07) 0%, transparent 70%)",
    bottom: -100, left: 200, pointerEvents: "none", zIndex: 0,
  },

  /* Sidebar */
  sidebar: {
    width: 240, background: "#1a1f16", display: "flex", flexDirection: "column",
    padding: "32px 20px", position: "fixed", height: "100vh", left: 0, top: 0, zIndex: 10,
  },
  sideTop: { marginBottom: 28 },
  logoMark: {
    width: 42, height: 42, borderRadius: 12, background: "#c8a85a",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 20, fontWeight: 700, color: "#1a1f16", marginBottom: 12,
  },
  brand: {
    fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700,
    color: "#f5f0e8", margin: 0, letterSpacing: "-0.5px",
  },
  brandSub: { color: "rgba(245,240,232,0.4)", fontSize: 12, margin: "4px 0 0" },
  userChip: {
    display: "flex", alignItems: "center", gap: 12,
    background: "rgba(255,255,255,0.06)", borderRadius: 12,
    padding: "12px 14px", marginBottom: 28,
  },
  avatar: {
    width: 36, height: 36, borderRadius: "50%",
    background: "linear-gradient(135deg, #c8a85a, #e8c06a)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontWeight: 700, fontSize: 14, color: "#1a1f16", flexShrink: 0,
  },
  userName: { color: "#f5f0e8", fontWeight: 600, fontSize: 14, margin: 0 },
  userSub: { color: "rgba(245,240,232,0.4)", fontSize: 11, margin: "2px 0 0" },
  nav: { flex: 1 },
  navItem: {
    display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
    borderRadius: 10, cursor: "pointer", color: "rgba(245,240,232,0.45)",
    fontSize: 14, fontWeight: 500, marginBottom: 2, transition: "all 0.2s",
  },
  navItemActive: { background: "rgba(200,168,90,0.15)", color: "#c8a85a" },
  navIcon: { fontSize: 16, width: 20, textAlign: "center" },
  logoutBtn: {
    display: "flex", alignItems: "center", gap: 8,
    background: "rgba(224,82,82,0.12)", border: "1px solid rgba(224,82,82,0.2)",
    borderRadius: 10, padding: "10px 14px",
    color: "#e05252", fontFamily: "'DM Sans', sans-serif",
    fontSize: 13, fontWeight: 600, cursor: "pointer",
  },

  /* Main */
  main: {
    marginLeft: 240, flex: 1, padding: "40px 44px",
    position: "relative", zIndex: 1, maxWidth: "calc(100vw - 240px)",
  },
  topBar: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 },
  pageTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 34, fontWeight: 700, color: "#1a1f16", margin: 0,
  },
  pageDate: { color: "#9ca3af", fontSize: 13, marginTop: 4 },

  /* Stats */
  statsRow: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 18, marginBottom: 28 },
  statCard: {
    background: "#fff", borderRadius: 18, padding: "24px 26px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
  },
  statLabel: { fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "1px", margin: "0 0 8px" },
  statValue: { fontFamily: "'Playfair Display', serif", fontSize: 30, fontWeight: 700, margin: 0 },

  /* Grid */
  grid: { display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 24, alignItems: "start" },
  leftCol: { display: "flex", flexDirection: "column", gap: 24 },
  rightCol: { display: "flex", flexDirection: "column", gap: 24 },

  /* Card */
  card: {
    background: "#ffffff", borderRadius: 22,
    padding: "28px 28px 28px", boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
  },
  cardLabel: { fontSize: 11, fontWeight: 600, color: "#c8a85a", textTransform: "uppercase", letterSpacing: "1.2px", margin: "0 0 4px" },
  cardTitle: { fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 700, color: "#1a1f16", margin: "0 0 24px" },

  /* Form */
  formGrid: { display: "flex", flexDirection: "column", gap: 14 },
  field: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 11, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.8px" },
  input: {
    border: "1.5px solid #e8e3da", borderRadius: 12, padding: "12px 15px",
    fontSize: 14, fontFamily: "'DM Sans', sans-serif", color: "#1a1f16",
    background: "#faf8f4", outline: "none", width: "100%", boxSizing: "border-box",
    transition: "border-color 0.2s",
  },
  formActions: { display: "flex", gap: 10, marginTop: 18 },
  submitBtn: {
    flex: 1, background: "#1a1f16", color: "#f5f0e8", border: "none",
    borderRadius: 12, padding: "13px 20px",
    fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 700,
    cursor: "pointer",
  },
  cancelBtn: {
    background: "#faf8f4", color: "#6b7280",
    border: "1.5px solid #e8e3da", borderRadius: 12,
    padding: "13px 18px", fontFamily: "'DM Sans', sans-serif",
    fontSize: 14, fontWeight: 600, cursor: "pointer",
  },

  /* Filters */
  filters: { display: "flex", flexDirection: "column", gap: 8, marginBottom: 18 },
  searchInput: {},
  filterSelect: {},

  /* Transaction list */
  txList: { display: "flex", flexDirection: "column", gap: 8, maxHeight: 380, overflowY: "auto" },
  txItem: {
    display: "flex", alignItems: "center", gap: 12,
    padding: "12px 14px", borderRadius: 14,
    background: "#faf8f4", border: "1px solid #f0ece4",
    transition: "transform 0.15s",
  },
  txIconWrap: {
    width: 40, height: 40, borderRadius: 12,
    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  txIcon: { fontSize: 18 },
  txInfo: { flex: 1, minWidth: 0 },
  txName: { fontSize: 14, fontWeight: 500, color: "#1a1f16", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  txMeta: { fontSize: 11, color: "#9ca3af", margin: "2px 0 0" },
  txAmount: { fontFamily: "'Playfair Display', serif", fontSize: 16, fontWeight: 700, flexShrink: 0 },
  txActions: { display: "flex", gap: 4, flexShrink: 0 },
  editBtn: {
    width: 30, height: 30, borderRadius: 8, border: "none",
    background: "transparent", cursor: "pointer", color: "#9ca3af",
    fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center",
  },
  delBtn: {
    width: 30, height: 30, borderRadius: 8, border: "none",
    background: "transparent", cursor: "pointer", color: "#e05252",
    fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center",
  },

  empty: { textAlign: "center", padding: "36px 20px", color: "#9ca3af" },
  emptyIcon: { fontSize: 36, marginBottom: 10, opacity: 0.5 },

  /* Toast */
  toast: {
    position: "fixed", bottom: 28, right: 28,
    background: "#1a1f16", color: "#f5f0e8",
    padding: "12px 20px", borderRadius: 14,
    fontSize: 14, fontWeight: 500, zIndex: 999,
    display: "flex", alignItems: "center", gap: 10,
    boxShadow: "0 8px 30px rgba(0,0,0,0.2)",
    animation: "fadeIn 0.3s ease",
  },
  toastDot: {
    width: 8, height: 8, borderRadius: "50%",
    background: "#c8a85a", flexShrink: 0,
  },
};

export default Dashboard;
