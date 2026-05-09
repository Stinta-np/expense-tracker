import { useDispatch } from "react-redux";
import { logout } from "../features/auth/authSlice";
import { useNavigate } from "react-router-dom";

export default function Sidebar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return (
    <aside style={S.sidebar}>
      <h2 style={S.logo}>💰 Ledger</h2>

      <div style={S.menu}>
        <p onClick={() => navigate("/dashboard")}>Dashboard</p>
        <p onClick={() => navigate("/transactions")}>Transactions</p>
        <p onClick={() => navigate("/analytics")}>Analytics</p>
        <p onClick={() => navigate("/budgets")}>Budgets</p>
      </div>

      <button
        style={S.logout}
        onClick={() => {
          dispatch(logout());
          navigate("/");
        }}
      >
        Logout
      </button>
    </aside>
  );
}

const S = {
  sidebar: {
    width: 220,
    height: "100vh",
    background: "#1a1f16",
    color: "#fff",
    padding: 20,
    position: "fixed"
  },
  logo: {
    marginBottom: 30
  },
  menu: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    cursor: "pointer"
  },
  logout: {
    marginTop: 30,
    padding: 10,
    background: "red",
    color: "#fff",
    border: "none",
    cursor: "pointer"
  }
};