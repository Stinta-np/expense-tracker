import { useSelector, useDispatch } from "react-redux";
import { deleteTransaction, updateTransaction } from "../features/transactions/transactionSlice";
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import { CAT_META, CATEGORIES } from "../styles";

const MONTHS_LABELS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function Transactions() {
  const { list } = useSelector((s) => s.transactions);
  const dispatch  = useDispatch();

  const [search, setSearch]   = useState("");
  const [filter, setFilter]   = useState("All");
  const [typeF, setTypeF]     = useState("All");   // income / expense / All
  const [month, setMonth]     = useState("All");
  const [sortBy, setSortBy]   = useState("newest"); // newest / oldest / highest / lowest
  const [editId, setEditId]   = useState(null);
  const [editText, setEditText]       = useState("");
  const [editAmount, setEditAmount]   = useState("");
  const [editCat, setEditCat]         = useState("General");
  const [toast, setToast]     = useState(null);

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(null), 2400); }

  function openEdit(t) {
    setEditId(t.id); setEditText(t.text);
    setEditAmount(t.amount); setEditCat(t.category);
  }
  function closeEdit() { setEditId(null); }
  function saveEdit() {
    dispatch(updateTransaction({
      id: editId, text: editText,
      amount: Number(editAmount), category: editCat,
      date: new Date().toISOString(),
    }));
    closeEdit(); showToast("Transaction updated ✓");
  }

  // ── filter + sort ──
  let filtered = list
    .filter((t) => filter === "All" ? true : t.category === filter)
    .filter((t) => typeF === "All" ? true : typeF === "income" ? t.amount > 0 : t.amount < 0)
    .filter((t) => month === "All" ? true : new Date(t.date || Date.now()).getMonth().toString() === month)
    .filter((t) => t.text.toLowerCase().includes(search.toLowerCase()) ||
                   t.category.toLowerCase().includes(search.toLowerCase()));

  if (sortBy === "newest")  filtered = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));
  if (sortBy === "oldest")  filtered = [...filtered].sort((a, b) => new Date(a.date) - new Date(b.date));
  if (sortBy === "highest") filtered = [...filtered].sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
  if (sortBy === "lowest")  filtered = [...filtered].sort((a, b) => Math.abs(a.amount) - Math.abs(b.amount));

  const totalIncome  = filtered.filter((t) => t.amount > 0).reduce((a, t) => a + t.amount, 0);
  const totalExpense = filtered.filter((t) => t.amount < 0).reduce((a, t) => a + Math.abs(t.amount), 0);

  return (
    <div style={S.root}>
      <Sidebar />

      <main style={S.main}>
        {/* Header */}
        <p style={S.eyebrow}>History</p>
        <h2 style={S.pageTitle}>Transactions</h2>

        {/* Summary pills */}
        <div style={S.pillRow}>
          <div style={{ ...S.pill, borderColor: "#3d9e5f" }}>
            <span style={S.pillLabel}>Filtered Income</span>
            <span style={{ ...S.pillVal, color: "#3d9e5f" }}>+₹{totalIncome.toLocaleString("en-IN")}</span>
          </div>
          <div style={{ ...S.pill, borderColor: "#e05252" }}>
            <span style={S.pillLabel}>Filtered Expense</span>
            <span style={{ ...S.pillVal, color: "#e05252" }}>−₹{totalExpense.toLocaleString("en-IN")}</span>
          </div>
          <div style={{ ...S.pill, borderColor: "#c8a85a" }}>
            <span style={S.pillLabel}>Showing</span>
            <span style={{ ...S.pillVal, color: "#c8a85a" }}>{filtered.length} of {list.length}</span>
          </div>
        </div>

        {/* Filters bar */}
        <div style={S.card}>
          <div style={S.filtersGrid}>
            <div>
              <label style={S.label}>Search</label>
              <input style={S.input} placeholder="🔍  Description or category…"
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div>
              <label style={S.label}>Category</label>
              <select style={S.input} value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={S.label}>Type</label>
              <select style={S.input} value={typeF} onChange={(e) => setTypeF(e.target.value)}>
                <option value="All">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div>
              <label style={S.label}>Month</label>
              <select style={S.input} value={month} onChange={(e) => setMonth(e.target.value)}>
                <option value="All">All Months</option>
                {MONTHS_LABELS.map((m, i) => <option key={i} value={String(i)}>{m}</option>)}
              </select>
            </div>
            <div>
              <label style={S.label}>Sort By</label>
              <select style={S.input} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Amount</option>
                <option value="lowest">Lowest Amount</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div style={S.card}>
          {/* Table header */}
          <div style={S.tableHead}>
            <span style={{ ...S.th, flex: 2 }}>Description</span>
            <span style={{ ...S.th, flex: 1 }}>Category</span>
            <span style={{ ...S.th, flex: 1 }}>Date</span>
            <span style={{ ...S.th, flex: 1, textAlign: "right" }}>Amount</span>
            <span style={{ ...S.th, width: 80, textAlign: "right" }}>Actions</span>
          </div>

          {/* Rows */}
          {list.length === 0 ? (
            <div style={S.empty}>
              <div style={S.emptyIcon}>🌱</div>
              <p>No transactions yet. Add one from the Dashboard.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div style={S.empty}>
              <div style={S.emptyIcon}>🔍</div>
              <p>No transactions match your filters.</p>
            </div>
          ) : (
            filtered.map((t) => {
              const meta  = CAT_META[t.category] || CAT_META.General;
              const isInc = t.amount > 0;
              return (
                <div key={t.id} style={S.tableRow}>
                  {/* Description */}
                  <div style={{ ...S.td, flex: 2, display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ ...S.catIcon, background: meta.color + "22" }}>{meta.icon}</div>
                    <span style={S.txName}>{t.text || "—"}</span>
                  </div>
                  {/* Category */}
                  <div style={{ ...S.td, flex: 1 }}>
                    <span style={{ ...S.catBadge, background: meta.color + "18", color: meta.color }}>
                      {t.category}
                    </span>
                  </div>
                  {/* Date */}
                  <div style={{ ...S.td, flex: 1, color: "#9ca3af", fontSize: 13 }}>
                    {new Date(t.date || Date.now()).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}
                  </div>
                  {/* Amount */}
                  <div style={{ ...S.td, flex: 1, textAlign: "right" }}>
                    <span style={{ fontFamily:"'Playfair Display',serif", fontSize: 16, fontWeight: 700, color: isInc ? "#3d9e5f" : "#e05252" }}>
                      {isInc ? "+" : "−"}₹{Math.abs(t.amount).toLocaleString("en-IN")}
                    </span>
                  </div>
                  {/* Actions */}
                  <div style={{ ...S.td, width: 80, justifyContent: "flex-end", display: "flex", gap: 4 }}>
                    <button style={S.editBtn} onClick={() => openEdit(t)} title="Edit">✎</button>
                    <button style={S.delBtn} onClick={() => { dispatch(deleteTransaction(t.id)); showToast("Deleted ✓"); }} title="Delete">✕</button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      {/* Edit Modal */}
      {editId && (
        <div style={S.overlay} onClick={closeEdit}>
          <div style={S.modal} onClick={(e) => e.stopPropagation()}>
            <p style={S.eyebrow}>Editing</p>
            <h3 style={S.modalTitle}>Edit Transaction</h3>
            <div style={S.modalFields}>
              <div>
                <label style={S.label}>Description</label>
                <input style={S.input} value={editText} onChange={(e) => setEditText(e.target.value)} />
              </div>
              <div>
                <label style={S.label}>Category</label>
                <select style={S.input} value={editCat} onChange={(e) => setEditCat(e.target.value)}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={S.label}>Amount</label>
                <input style={S.input} type="number" value={editAmount} onChange={(e) => setEditAmount(e.target.value)} />
              </div>
            </div>
            <div style={S.modalActions}>
              <button style={S.cancelBtn} onClick={closeEdit}>Cancel</button>
              <button style={S.submitBtn} onClick={saveEdit}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div style={S.toast}><div style={S.toastDot} />{toast}</div>
      )}
    </div>
  );
}

const S = {
  root: { display: "flex", minHeight: "100vh", background: "#faf8f4", fontFamily: "'DM Sans', sans-serif" },
  main: { marginLeft: 240, flex: 1, padding: "40px 44px", maxWidth: "calc(100vw - 240px)" },
  eyebrow: { fontSize: 11, fontWeight: 700, color: "#c8a85a", textTransform: "uppercase", letterSpacing: "1.8px", margin: "0 0 6px" },
  pageTitle: { fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 700, color: "#1a1f16", margin: "0 0 28px" },

  pillRow: { display: "flex", gap: 14, marginBottom: 24 },
  pill: {
    background: "#fff", border: "1.5px solid", borderRadius: 14,
    padding: "14px 20px", display: "flex", flexDirection: "column", gap: 4,
    boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
  },
  pillLabel: { fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.8px" },
  pillVal:   { fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700 },

  card: { background: "#fff", borderRadius: 22, padding: "24px 28px", boxShadow: "0 4px 24px rgba(0,0,0,0.06)", marginBottom: 24 },
  filtersGrid: { display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 14 },
  label: { fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.9px", display: "block", marginBottom: 6 },
  input: {
    border: "1.5px solid #e8e3da", borderRadius: 12, padding: "11px 14px",
    fontSize: 13, fontFamily: "'DM Sans', sans-serif", color: "#1a1f16",
    background: "#faf8f4", outline: "none", width: "100%", boxSizing: "border-box",
  },

  tableHead: {
    display: "flex", alignItems: "center", padding: "0 8px 14px",
    borderBottom: "2px solid #f0ece4",
  },
  th: { fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.8px" },

  tableRow: {
    display: "flex", alignItems: "center", padding: "13px 8px",
    borderBottom: "1px solid #f4f1eb", transition: "background 0.15s",
  },
  td: { display: "flex", alignItems: "center" },

  catIcon: { width: 36, height: 36, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 },
  txName:  { fontSize: 14, fontWeight: 500, color: "#1a1f16" },
  catBadge: { fontSize: 11, fontWeight: 700, borderRadius: 20, padding: "4px 10px" },

  editBtn: { width: 30, height: 30, borderRadius: 8, border: "none", background: "#f4f1eb", cursor: "pointer", color: "#6b7280", fontSize: 13 },
  delBtn:  { width: 30, height: 30, borderRadius: 8, border: "none", background: "rgba(224,82,82,0.1)", cursor: "pointer", color: "#e05252", fontSize: 13 },

  empty: { textAlign: "center", padding: "52px 20px", color: "#9ca3af" },
  emptyIcon: { fontSize: 40, marginBottom: 12, opacity: 0.5 },

  overlay: {
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
    backdropFilter: "blur(4px)", display: "flex",
    alignItems: "center", justifyContent: "center", zIndex: 100,
  },
  modal: {
    background: "#fff", borderRadius: 24, padding: "36px",
    width: 440, boxShadow: "0 32px 80px rgba(0,0,0,0.18)",
  },
  modalTitle: { fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: "#1a1f16", margin: "0 0 24px" },
  modalFields: { display: "flex", flexDirection: "column", gap: 16 },
  modalActions: { display: "flex", gap: 10, marginTop: 24 },
  submitBtn: {
    flex: 1, background: "#1a1f16", color: "#f5f0e8", border: "none",
    borderRadius: 12, padding: "13px", fontFamily: "'DM Sans', sans-serif",
    fontSize: 14, fontWeight: 700, cursor: "pointer",
  },
  cancelBtn: {
    background: "#faf8f4", color: "#6b7280", border: "1.5px solid #e8e3da",
    borderRadius: 12, padding: "13px 18px", fontFamily: "'DM Sans', sans-serif",
    fontSize: 14, fontWeight: 600, cursor: "pointer",
  },
  toast: {
    position: "fixed", bottom: 28, right: 28,
    background: "#1a1f16", color: "#f5f0e8",
    padding: "12px 20px", borderRadius: 14, fontSize: 14, fontWeight: 500,
    zIndex: 999, display: "flex", alignItems: "center", gap: 10,
    boxShadow: "0 8px 30px rgba(0,0,0,0.2)",
  },
  toastDot: { width: 8, height: 8, borderRadius: "50%", background: "#c8a85a", flexShrink: 0 },
};
