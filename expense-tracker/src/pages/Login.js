import { useState } from "react";
import { useDispatch } from "react-redux";
import { login } from "../features/auth/authSlice";
import { useNavigate } from "react-router-dom";

function Login() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [focused, setFocused] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    dispatch(login(name));
    navigate("/dashboard");
  };

  return (
    <div style={styles.root}>
      {/* Decorative blobs */}
      <div style={styles.blob1} />
      <div style={styles.blob2} />

      <div style={styles.card}>
        {/* Left panel */}
        <div style={styles.left}>
          <div style={styles.logoMark}>₹</div>
          <h1 style={styles.brand}>ledger.</h1>
          <p style={styles.tagline}>
            Beautiful personal finance.<br />Every rupee, accounted for.
          </p>
          <div style={styles.dots}>
            {[...Array(9)].map((_, i) => (
              <div key={i} style={styles.dot} />
            ))}
          </div>
        </div>

        {/* Right panel */}
        <div style={styles.right}>
          <div style={styles.formWrap}>
            <p style={styles.welcome}>Welcome back</p>
            <h2 style={styles.title}>Sign in to continue</h2>

            <form onSubmit={handleLogin} style={styles.form}>
              <div style={styles.fieldWrap}>
                <label style={styles.label}>Your name</label>
                <input
                  style={{
                    ...styles.input,
                    ...(focused ? styles.inputFocused : {}),
                  }}
                  
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                />
                <label style={styles.label}>Password</label>
                <input
                  type="password"
                  style={styles.input}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                style={{
                  ...styles.btn,
                  ...(name.trim() ? {} : styles.btnDisabled),
                }}
              >
                <span>Enter Dashboard</span>
                <span style={styles.btnArrow}>→</span>
              </button>
            </form>

            <p style={styles.hint}>No password needed — just your name.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "#faf8f4",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'DM Sans', sans-serif",
    position: "relative",
    overflow: "hidden",
  },
  blob1: {
    position: "absolute",
    width: 500,
    height: 500,
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(212,165,90,0.15) 0%, transparent 70%)",
    top: -150,
    left: -150,
    pointerEvents: "none",
  },
  blob2: {
    position: "absolute",
    width: 400,
    height: 400,
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(90,130,80,0.1) 0%, transparent 70%)",
    bottom: -100,
    right: -100,
    pointerEvents: "none",
  },
  card: {
    display: "flex",
    width: 820,
    minHeight: 480,
    borderRadius: 28,
    overflow: "hidden",
    boxShadow: "0 32px 80px rgba(0,0,0,0.12)",
    position: "relative",
    zIndex: 1,
  },
  left: {
    width: 300,
    background: "linear-gradient(145deg, #1a1f16 0%, #2c3526 100%)",
    padding: "52px 40px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    position: "relative",
    overflow: "hidden",
  },
  logoMark: {
    width: 48,
    height: 48,
    borderRadius: 14,
    background: "#c8a85a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 22,
    fontWeight: 700,
    color: "#1a1f16",
    marginBottom: 20,
  },
  brand: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 42,
    fontWeight: 700,
    color: "#f5f0e8",
    margin: 0,
    letterSpacing: "-1px",
  },
  tagline: {
    color: "rgba(245,240,232,0.55)",
    fontSize: 14,
    lineHeight: 1.7,
    marginTop: 16,
    flex: 1,
  },
  dots: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 8,
    width: 60,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: "rgba(200,168,90,0.4)",
  },
  right: {
    flex: 1,
    background: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "52px 48px",
  },
  formWrap: { width: "100%" },
  welcome: {
    fontSize: 12,
    fontWeight: 600,
    color: "#c8a85a",
    textTransform: "uppercase",
    letterSpacing: "1.5px",
    margin: "0 0 8px",
  },
  title: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 30,
    fontWeight: 700,
    color: "#1a1f16",
    margin: "0 0 36px",
  },
  form: { display: "flex", flexDirection: "column", gap: 16 },
  fieldWrap: { display: "flex", flexDirection: "column", gap: 8 },
  label: {
    fontSize: 12,
    fontWeight: 600,
    color: "#6b7280",
    textTransform: "uppercase",
    letterSpacing: "0.8px",
  },
  input: {
    border: "1.5px solid #e5e0d8",
    borderRadius: 12,
    padding: "14px 18px",
    fontSize: 15,
    fontFamily: "'DM Sans', sans-serif",
    color: "#1a1f16",
    background: "#faf8f4",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
  },
  inputFocused: {
    borderColor: "#c8a85a",
    boxShadow: "0 0 0 3px rgba(200,168,90,0.15)",
    background: "#fff",
  },
  btn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "#1a1f16",
    color: "#f5f0e8",
    border: "none",
    borderRadius: 12,
    padding: "15px 20px",
    fontSize: 15,
    fontWeight: 600,
    fontFamily: "'DM Sans', sans-serif",
    cursor: "pointer",
    marginTop: 8,
    transition: "background 0.2s, transform 0.15s",
  },
  btnDisabled: {
    background: "#9ca3af",
    cursor: "not-allowed",
  },
  btnArrow: { fontSize: 18 },
  hint: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 20,
    textAlign: "center",
  },
};

export default Login;
