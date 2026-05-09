import { useSelector } from "react-redux";
import Chart from "../components/Chart";
import MonthlyChart from "../components/MonthlyChart";
import Sidebar from "../components/Sidebar";
import { CAT_META, CATEGORIES } from "../styles";

const MONTHS_LABELS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function StatCard({ label, value, color, sub }) {
  return (
    <div style={{ ...S.statCard, borderTop: `3px solid ${color}` }}>
      <p style={S.statLabel}>{label}</p>
      <p style={{ ...S.statValue, color }}>{value}</p>
      {sub && <p style={S.statSub}>{sub}</p>}
    </div>
  );
}

export default function Analytics() {
  const { list } = useSelector((s) => s.transactions);

  const amounts  = list.map((t) => t.amount);
  const income   = amounts.filter((a) => a > 0).reduce((a, b) => a + b, 0);
  const expense  = amounts.filter((a) => a < 0).reduce((a, b) => a + b, 0);
  const balance  = income + expense;
  const txCount  = list.length;

  // Monthly data
  const monthlyData = Array(12).fill(0);
  list.forEach((t) => {
    const m = new Date(t.date || Date.now()).getMonth();
    monthlyData[m] += t.amount;
  });

  // Category-wise expense breakdown
  const catSpend = {};
  list.filter((t) => t.amount < 0).forEach((t) => {
    catSpend[t.category] = (catSpend[t.category] || 0) + Math.abs(t.amount);
  });
  const catEntries = Object.entries(catSpend).sort((a, b) => b[1] - a[1]);
  const totalExp   = Object.values(catSpend).reduce((a, v) => a + v, 0) || 1;

  // Top 3 spending months
  const monthRank = monthlyData
    .map((v, i) => ({ label: MONTHS_LABELS[i], value: v }))
    .filter((m) => m.value !== 0)
    .sort((a, b) => b.value - a.value);

  // Avg monthly expense (months with data)
  const activeMonths = monthlyData.filter((v) => v < 0).length || 1;
  const avgMonthly   = Math.abs(expense) / activeMonths;

  // Savings rate
  const savingsRate = income > 0 ? (((income + expense) / income) * 100).toFixed(1) : "—";

  return (
    <div style={S.root}>
      <Sidebar />

      <main style={S.main}>
        <p style={S.eyebrow}>Insights</p>
        <h2 style={S.pageTitle}>Analytics</h2>

        {/* ── Top stat cards ── */}
        <div style={S.statsRow}>
          <StatCard label="Net Balance"    value={`₹${balance.toLocaleString("en-IN")}`}          color="#c8a85a" sub="Total across all time" />
          <StatCard label="Total Income"   value={`₹${income.toLocaleString("en-IN")}`}            color="#3d9e5f" sub={`${list.filter(t=>t.amount>0).length} transactions`} />
          <StatCard label="Total Expense"  value={`₹${Math.abs(expense).toLocaleString("en-IN")}`} color="#e05252" sub={`${list.filter(t=>t.amount<0).length} transactions`} />
          <StatCard label="Savings Rate"   value={`${savingsRate}%`}                               color="#8b8cf8" sub="Of total income saved" />
        </div>

        {/* ── Charts row ── */}
        <div style={S.chartsRow}>
          {/* Donut */}
          <div style={S.card}>
            <p style={S.cardEye}>Breakdown</p>
            <h3 style={S.cardTitle}>Income vs Expense</h3>
            <Chart income={income} expense={expense} />
          </div>

          {/* Monthly bar */}
          <div style={{ ...S.card, flex: 1.6 }}>
            <p style={S.cardEye}>Timeline</p>
            <h3 style={S.cardTitle}>Monthly Balance</h3>
            <MonthlyChart data={monthlyData} />
          </div>
        </div>

        {/* ── Category breakdown + top months ── */}
        <div style={S.bottomRow}>

          {/* Category spending */}
          <div style={{ ...S.card, flex: 1 }}>
            <p style={S.cardEye}>Expense Breakdown</p>
            <h3 style={S.cardTitle}>By Category</h3>

            {catEntries.length === 0 ? (
              <div style={S.empty}><div style={S.emptyIcon}>🌱</div><p>No expenses yet.</p></div>
            ) : (
              <div style={S.catList}>
                {catEntries.map(([cat, spent]) => {
                  const meta    = CAT_META[cat] || CAT_META.General;
                  const pct     = ((spent / totalExp) * 100).toFixed(1);
                  return (
                    <div key={cat} style={S.catRow}>
                      <div style={{ ...S.catIcon, background: meta.color + "22" }}>{meta.icon}</div>
                      <div style={S.catInfo}>
                        <div style={S.catTopRow}>
                          <span style={S.catName}>{cat}</span>
                          <span style={S.catAmt}>₹{spent.toLocaleString("en-IN")}</span>
                        </div>
                        <div style={S.barBg}>
                          <div style={{ ...S.barFill, width: pct + "%", background: meta.color }} />
                        </div>
                        <span style={S.catPct}>{pct}% of expenses</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Insights panel */}
          <div style={{ ...S.card, flex: 0.7, display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <p style={S.cardEye}>Summary</p>
              <h3 style={S.cardTitle}>Quick Insights</h3>
            </div>

            <div style={S.insightCard}>
              <div style={S.insightIcon}>📊</div>
              <div>
                <p style={S.insightLabel}>Total Transactions</p>
                <p style={S.insightVal}>{txCount}</p>
              </div>
            </div>

            <div style={S.insightCard}>
              <div style={S.insightIcon}>📅</div>
              <div>
                <p style={S.insightLabel}>Avg Monthly Expense</p>
                <p style={S.insightVal}>₹{avgMonthly.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</p>
              </div>
            </div>

            {catEntries[0] && (
              <div style={S.insightCard}>
                <div style={S.insightIcon}>🏆</div>
                <div>
                  <p style={S.insightLabel}>Top Spending Category</p>
                  <p style={S.insightVal}>{catEntries[0][0]}</p>
                </div>
              </div>
            )}

            {monthRank[0] && (
              <div style={S.insightCard}>
                <div style={S.insightIcon}>📈</div>
                <div>
                  <p style={S.insightLabel}>Highest Activity Month</p>
                  <p style={S.insightVal}>{monthRank[0].label}</p>
                </div>
              </div>
            )}

            {income > 0 && (
              <div style={{
                ...S.insightCard,
                background: expense + income >= 0
                  ? "rgba(61,158,95,0.08)" : "rgba(224,82,82,0.08)",
                borderColor: expense + income >= 0 ? "#3d9e5f" : "#e05252",
              }}>
                <div style={S.insightIcon}>{expense + income >= 0 ? "✅" : "⚠️"}</div>
                <div>
                  <p style={S.insightLabel}>Financial Health</p>
                  <p style={{ ...S.insightVal, color: expense + income >= 0 ? "#3d9e5f" : "#e05252" }}>
                    {expense + income >= 0 ? "Positive" : "In Deficit"}
                  </p>
                </div>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}

const S = {
  root: { display: "flex", minHeight: "100vh", background: "#faf8f4", fontFamily: "'DM Sans', sans-serif" },
  main: { marginLeft: 240, flex: 1, padding: "40px 44px", maxWidth: "calc(100vw - 240px)" },

  eyebrow: { fontSize: 11, fontWeight: 700, color: "#c8a85a", textTransform: "uppercase", letterSpacing: "1.8px", margin: "0 0 6px" },
  pageTitle: { fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 700, color: "#1a1f16", margin: "0 0 28px" },

  statsRow: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginBottom: 28 },
  statCard: {
    background: "#fff", borderRadius: 18, padding: "20px 22px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
  },
  statLabel: { fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "1px", margin: "0 0 8px" },
  statValue: { fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 700, margin: 0 },
  statSub:   { fontSize: 11, color: "#b0a898", marginTop: 4 },

  chartsRow: { display: "flex", gap: 24, marginBottom: 24 },
  bottomRow:  { display: "flex", gap: 24 },

  card: { background: "#fff", borderRadius: 22, padding: "26px 28px", boxShadow: "0 4px 24px rgba(0,0,0,0.06)" },
  cardEye: { fontSize: 11, fontWeight: 700, color: "#c8a85a", textTransform: "uppercase", letterSpacing: "1.4px", margin: "0 0 4px" },
  cardTitle: { fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 700, color: "#1a1f16", margin: "0 0 20px" },

  catList: { display: "flex", flexDirection: "column", gap: 16 },
  catRow:  { display: "flex", alignItems: "flex-start", gap: 12 },
  catIcon: { width: 38, height: 38, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0, marginTop: 2 },
  catInfo: { flex: 1 },
  catTopRow: { display: "flex", justifyContent: "space-between", marginBottom: 6 },
  catName: { fontSize: 14, fontWeight: 500, color: "#1a1f16" },
  catAmt:  { fontSize: 14, fontWeight: 700, fontFamily: "'Playfair Display', serif", color: "#e05252" },
  barBg:   { height: 7, background: "#f0ece4", borderRadius: 8 },
  barFill: { height: "100%", borderRadius: 8, transition: "width 0.4s ease" },
  catPct:  { fontSize: 11, color: "#9ca3af", marginTop: 4, display: "block" },

  insightCard: {
    display: "flex", alignItems: "center", gap: 14,
    background: "#faf8f4", border: "1px solid #f0ece4",
    borderRadius: 14, padding: "14px 16px",
  },
  insightIcon:  { fontSize: 24, flexShrink: 0 },
  insightLabel: { fontSize: 11, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.7px", margin: "0 0 4px" },
  insightVal:   { fontSize: 18, fontWeight: 700, fontFamily: "'Playfair Display', serif", color: "#1a1f16", margin: 0 },

  empty: { textAlign: "center", padding: "40px 20px", color: "#9ca3af" },
  emptyIcon: { fontSize: 36, marginBottom: 10, opacity: 0.5 },
};
