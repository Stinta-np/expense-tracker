import { useSelector } from "react-redux";
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import { CAT_META } from "../styles";

const BUDGET_CATEGORIES = [
  "General","Food","Travel","Salary",
  "Shopping","Rent","Petrol Expense",
  "Grocery Shopping","Online Purchase",
  "Restaurant Bill","Entertainment",
  "Electricity Bill","Water Bill",
  "Medical Emergency","Insurance",
];

export default function Budgets() {
  const { list } = useSelector((s) => s.transactions);

  const [budgets, setBudgets] = useState(
    () => JSON.parse(localStorage.getItem("budgets")) || {}
  );
  const [category, setCategory] = useState("General");
  const [amount, setAmount]     = useState("");
  const [toast, setToast]       = useState(null);

  function showToast(msg, color = "#c8a85a") {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 2400);
  }

  function saveBudgets(updated) {
    setBudgets(updated);
    localStorage.setItem("budgets", JSON.stringify(updated));
  }

  function handleAdd() {
    if (!amount || Number(amount) <= 0) return;
    saveBudgets({ ...budgets, [category]: Number(amount) });
    setAmount("");
    showToast(`Budget set for ${category} ✓`);
  }

  function handleDelete(cat) {
    const updated = { ...budgets };
    delete updated[cat];
    saveBudgets(updated);
    showToast("Budget removed", "#e05252");
  }

  function getSpent(cat) {
    return list
      .filter((t) => t.category === cat && t.amount < 0)
      .reduce((a, t) => a + Math.abs(t.amount), 0);
  }

  const entries     = Object.entries(budgets);
  const overBudget  = entries.filter(([cat, lim]) => getSpent(cat) > lim);
  const totalBudget = entries.reduce((a, [, v]) => a + v, 0);
  const totalSpent  = entries.reduce((a, [cat]) => a + getSpent(cat), 0);

  return (
    <div style={S.root}>
      <Sidebar />

      <main style={S.main}>
        <p style={S.eyebrow}>Planning</p>
        <h2 style={S.pageTitle}>Budgets</h2>

        {/* ── Summary stats ── */}
        <div style={S.statsRow}>
          <div style={{ ...S.statCard, borderTop: "3px solid #c8a85a" }}>
            <p style={S.statLabel}>Total Budgeted</p>
            <p style={{ ...S.statValue, color: "#c8a85a" }}>₹{totalBudget.toLocaleString("en-IN")}</p>
          </div>
          <div style={{ ...S.statCard, borderTop: "3px solid #e05252" }}>
            <p style={S.statLabel}>Total Spent</p>
            <p style={{ ...S.statValue, color: "#e05252" }}>₹{totalSpent.toLocaleString("en-IN")}</p>
          </div>
          <div style={{ ...S.statCard, borderTop: "3px solid #3d9e5f" }}>
            <p style={S.statLabel}>Remaining</p>
            <p style={{ ...S.statValue, color: "#3d9e5f" }}>₹{Math.max(0, totalBudget - totalSpent).toLocaleString("en-IN")}</p>
          </div>
          <div style={{ ...S.statCard, borderTop: "3px solid #8b8cf8" }}>
            <p style={S.statLabel}>Over Budget</p>
            <p style={{ ...S.statValue, color: overBudget.length > 0 ? "#e05252" : "#3d9e5f" }}>
              {overBudget.length} {overBudget.length === 1 ? "category" : "categories"}
            </p>
          </div>
        </div>

        {/* ── Alerts banner ── */}
        {overBudget.length > 0 && (
          <div style={S.alertBanner}>
            <span style={S.alertIcon}>⚠️</span>
            <div>
              <p style={S.alertTitle}>Budget exceeded in {overBudget.length} {overBudget.length === 1 ? "category" : "categories"}</p>
              <p style={S.alertSub}>{overBudget.map(([cat]) => cat).join(", ")}</p>
            </div>
          </div>
        )}

        <div style={S.layout}>

          {/* ── Left: Add form ── */}
          <div style={S.formCol}>
            <div style={S.card}>
              <p style={S.cardEye}>Set Limit</p>
              <h3 style={S.cardTitle}>Add / Update Budget</h3>

              <div style={S.formFields}>
                <div>
                  <label style={S.label}>Category</label>
                  <select style={S.input} value={category} onChange={(e) => setCategory(e.target.value)}>
                    {BUDGET_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {(CAT_META[c]?.icon || "📌")} {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={S.label}>Monthly Limit (₹)</label>
                  <input
                    style={S.input} type="number" placeholder="e.g. 5000"
                    value={amount} onChange={(e) => setAmount(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  />
                </div>
                <button style={S.submitBtn} onClick={handleAdd}>
                  {budgets[category] ? "Update Budget" : "+ Set Budget"}
                </button>
              </div>

              {/* Tip */}
              <div style={S.tipBox}>
                <span style={S.tipIcon}>💡</span>
                <p style={S.tipText}>
                  Set monthly spending limits per category. You'll get alerts when you're close to or over the limit.
                </p>
              </div>
            </div>
          </div>

          {/* ── Right: Budget cards ── */}
          <div style={S.listCol}>
            {entries.length === 0 ? (
              <div style={S.emptyCard}>
                <div style={S.emptyIcon}>🎯</div>
                <p style={S.emptyTitle}>No budgets set yet</p>
                <p style={S.emptySub}>Use the form to set spending limits for each category.</p>
              </div>
            ) : (
              <div style={S.budgetGrid}>
                {entries.map(([cat, limit]) => {
                  const meta    = CAT_META[cat] || { icon: "📌", color: "#8b8cf8" };
                  const spent   = getSpent(cat);
                  const pct     = Math.min((spent / limit) * 100, 100);
                  const isOver  = spent > limit;
                  const isWarn  = !isOver && pct >= 80;
                  const barColor = isOver ? "#e05252" : isWarn ? "#f59e0b" : "#3d9e5f";
                  const remaining = Math.max(0, limit - spent);

                  return (
                    <div key={cat} style={{ ...S.budgetCard, borderLeft: `4px solid ${barColor}` }}>
                      {/* Header */}
                      <div style={S.budgetHead}>
                        <div style={{ ...S.catIconWrap, background: meta.color + "20" }}>
                          {meta.icon}
                        </div>
                        <div style={S.budgetHeadInfo}>
                          <p style={S.budgetCatName}>{cat}</p>
                          <p style={S.budgetLimitLabel}>Limit: ₹{limit.toLocaleString("en-IN")}</p>
                        </div>
                        <button style={S.delBtn} onClick={() => handleDelete(cat)} title="Delete">✕</button>
                      </div>

                      {/* Progress */}
                      <div style={S.progressBg}>
                        <div style={{ ...S.progressFill, width: pct + "%", background: barColor }} />
                      </div>

                      {/* Amounts row */}
                      <div style={S.amtRow}>
                        <div>
                          <p style={S.amtLabel}>Spent</p>
                          <p style={{ ...S.amtVal, color: barColor }}>₹{spent.toLocaleString("en-IN")}</p>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <p style={S.amtLabel}>Remaining</p>
                          <p style={{ ...S.amtVal, color: isOver ? "#e05252" : "#3d9e5f" }}>
                            {isOver ? "−" : ""}₹{(isOver ? spent - limit : remaining).toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>

                      {/* Status badge */}
                      {isOver && (
                        <div style={{ ...S.badge, background: "rgba(224,82,82,0.1)", color: "#e05252" }}>
                          ⚠ Over budget by ₹{(spent - limit).toLocaleString("en-IN")}
                        </div>
                      )}
                      {isWarn && !isOver && (
                        <div style={{ ...S.badge, background: "rgba(245,158,11,0.1)", color: "#f59e0b" }}>
                          ⚡ {pct.toFixed(0)}% used — nearing limit
                        </div>
                      )}
                      {!isWarn && !isOver && (
                        <div style={{ ...S.badge, background: "rgba(61,158,95,0.1)", color: "#3d9e5f" }}>
                          ✓ {pct.toFixed(0)}% used — on track
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </main>

      {toast && (
        <div style={{ ...S.toast, borderLeft: `4px solid ${toast.color}` }}>
          <div style={{ ...S.toastDot, background: toast.color }} />
          {toast.msg}
        </div>
      )}
    </div>
  );
}

const S = {
  root: { display: "flex", minHeight: "100vh", background: "#faf8f4", fontFamily: "'DM Sans', sans-serif" },
  main: { marginLeft: 240, flex: 1, padding: "40px 44px", maxWidth: "calc(100vw - 240px)" },

  eyebrow: { fontSize: 11, fontWeight: 700, color: "#c8a85a", textTransform: "uppercase", letterSpacing: "1.8px", margin: "0 0 6px" },
  pageTitle: { fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 700, color: "#1a1f16", margin: "0 0 28px" },

  statsRow: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginBottom: 24 },
  statCard: { background: "#fff", borderRadius: 18, padding: "20px 22px", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" },
  statLabel: { fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "1px", margin: "0 0 8px" },
  statValue: { fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 700, margin: 0 },

  alertBanner: {
    display: "flex", alignItems: "flex-start", gap: 14,
    background: "rgba(224,82,82,0.08)", border: "1.5px solid rgba(224,82,82,0.25)",
    borderRadius: 14, padding: "16px 20px", marginBottom: 24,
  },
  alertIcon:  { fontSize: 22, flexShrink: 0, marginTop: 1 },
  alertTitle: { fontSize: 14, fontWeight: 700, color: "#e05252", margin: "0 0 3px" },
  alertSub:   { fontSize: 13, color: "#b05252", margin: 0 },

  layout: { display: "grid", gridTemplateColumns: "340px 1fr", gap: 24, alignItems: "start" },

  formCol: {},
  card: { background: "#fff", borderRadius: 22, padding: "26px 28px", boxShadow: "0 4px 24px rgba(0,0,0,0.06)" },
  cardEye: { fontSize: 11, fontWeight: 700, color: "#c8a85a", textTransform: "uppercase", letterSpacing: "1.4px", margin: "0 0 4px" },
  cardTitle: { fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 700, color: "#1a1f16", margin: "0 0 22px" },
  formFields: { display: "flex", flexDirection: "column", gap: 16 },
  label: { fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.9px", display: "block", marginBottom: 6 },
  input: {
    border: "1.5px solid #e8e3da", borderRadius: 12, padding: "12px 15px",
    fontSize: 14, fontFamily: "'DM Sans', sans-serif", color: "#1a1f16",
    background: "#faf8f4", outline: "none", width: "100%", boxSizing: "border-box",
  },
  submitBtn: {
    background: "#1a1f16", color: "#f5f0e8", border: "none",
    borderRadius: 12, padding: "14px",
    fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 700,
    cursor: "pointer", width: "100%", marginTop: 4,
  },
  tipBox: {
    display: "flex", gap: 10, alignItems: "flex-start",
    background: "#faf8f4", borderRadius: 12, padding: "14px 16px", marginTop: 20,
  },
  tipIcon:  { fontSize: 18, flexShrink: 0 },
  tipText:  { fontSize: 12, color: "#9ca3af", lineHeight: 1.6, margin: 0 },

  listCol: {},
  budgetGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))", gap: 18 },

  budgetCard: {
    background: "#fff", borderRadius: 18,
    padding: "20px 22px", boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
    display: "flex", flexDirection: "column", gap: 12,
  },
  budgetHead: { display: "flex", alignItems: "center", gap: 12 },
  catIconWrap: { width: 40, height: 40, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 },
  budgetHeadInfo: { flex: 1 },
  budgetCatName:  { fontSize: 15, fontWeight: 700, color: "#1a1f16", margin: 0 },
  budgetLimitLabel: { fontSize: 12, color: "#9ca3af", margin: "2px 0 0" },
  delBtn: {
    width: 28, height: 28, borderRadius: 8, border: "none",
    background: "rgba(224,82,82,0.1)", cursor: "pointer",
    color: "#e05252", fontSize: 13, flexShrink: 0,
  },

  progressBg: { height: 8, background: "#f0ece4", borderRadius: 8 },
  progressFill: { height: "100%", borderRadius: 8, transition: "width 0.5s ease" },

  amtRow: { display: "flex", justifyContent: "space-between" },
  amtLabel: { fontSize: 11, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.6px", margin: "0 0 3px" },
  amtVal:   { fontFamily: "'Playfair Display', serif", fontSize: 17, fontWeight: 700, margin: 0 },

  badge: { borderRadius: 8, padding: "7px 11px", fontSize: 12, fontWeight: 600 },

  emptyCard: {
    background: "#fff", borderRadius: 22, padding: "60px 40px",
    textAlign: "center", boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
  },
  emptyIcon:  { fontSize: 48, marginBottom: 14, opacity: 0.5 },
  emptyTitle: { fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 700, color: "#1a1f16", margin: "0 0 8px" },
  emptySub:   { fontSize: 14, color: "#9ca3af", margin: 0, lineHeight: 1.6 },

  toast: {
    position: "fixed", bottom: 28, right: 28,
    background: "#fff", color: "#1a1f16",
    padding: "12px 20px", borderRadius: 14, fontSize: 14, fontWeight: 500,
    zIndex: 999, display: "flex", alignItems: "center", gap: 10,
    boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
  },
  toastDot: { width: 8, height: 8, borderRadius: "50%", flexShrink: 0 },
};