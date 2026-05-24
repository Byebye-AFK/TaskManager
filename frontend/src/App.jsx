import React, { useState, useEffect, useRef } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

const API       = "http://localhost:8080/api";
const AUTH_URL   = "http://localhost:8080/login";       // POST → returns raw JWT string
const SIGNUP_URL = "http://localhost:8080/user"; // POST → register new user
const TOKEN_KEY    = "jwt_token";
const USERNAME_KEY = "username";
const GOOGLE_URL = "http://localhost:8080/oauth2/authorization/google"; // Spring OAuth2 redirect

// ── Role-based loading — fill in your actual endpoint paths ──
const URL_GET_USER_ID    = () => `${API}/user/getUserId?token=${getToken()}`;  // GET → returns userId, token as query param
const URL_IS_ADMIN       = (userId) => `${API}/user/role/${userId}`;  // GET   → returns boolean
const URL_TASKS_BY_OWNER = (userId) => `${API}/tasks/${userId}`; // GET → returns Task[]

// ── Auth helpers ──
const getToken      = ()  => localStorage.getItem(TOKEN_KEY);
const saveToken     = (t) => localStorage.setItem(TOKEN_KEY, t);
const clearToken    = ()  => localStorage.removeItem(TOKEN_KEY);
const isLoggedIn    = ()  => !!getToken();
const saveUsername  = (u) => localStorage.setItem(USERNAME_KEY, u);
const clearUsername = ()  => localStorage.removeItem(USERNAME_KEY);
const getUsername   = ()  => localStorage.getItem(USERNAME_KEY) || "";

// ── authFetch: injects JWT, calls onUnauthorized on 401/403 ──
function makeAuthFetch(onUnauthorized) {
  return async function authFetch(url, options = {}) {
    const token = getToken();
    const headers = {
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    console.log("🔑 Sending request to:", url, "| Token present:", !!token);
    const res = await fetch(url, { ...options, headers });
    console.log("📡 Response status:", res.status, "for", url);
    if (res.status === 401 || res.status === 403) {
      clearToken();
      onUnauthorized();
      throw new Error("Unauthorized");
    }
    return res;
  };
}

// ── ProtectedRoute: redirects to /login if no token ──
function ProtectedRoute({ children }) {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  return children;
}

const PRIORITY_STYLES = {
  HIGH:   { badge: { background: "#FCEBEB", color: "#A32D2D" }, label: "High" },
  MEDIUM: { badge: { background: "#FAEEDA", color: "#854F0B" }, label: "Medium" },
  LOW:    { badge: { background: "#EAF3DE", color: "#3B6D11" }, label: "Low" },
};

const COLUMNS = [
  { key: "PENDING",     label: "To do",       colBg: "#eef3fc", dotColor: "#378ADD", cntBg: "#B5D4F4", cntColor: "#0C447C" },
  { key: "IN_PROGRESS", label: "In progress", colBg: "#fef8ee", dotColor: "#EF9F27", cntBg: "#FAC775", cntColor: "#854F0B" },
  { key: "COMPLETED",   label: "Done",        colBg: "#eefaf4", dotColor: "#639922", cntBg: "#C0DD97", cntColor: "#27500A" },
];

const EMPTY_FORM = { name: "", description: "", priority: "MEDIUM", status: "PENDING", dueDate: "" };

const STAT_CARDS = [
  { bg: "#EEEDFE", color: "#534AB7", lblColor: "#7F77DD" },
  { bg: "#E6F1FB", color: "#185FA5", lblColor: "#378ADD" },
  { bg: "#FAEEDA", color: "#854F0B", lblColor: "#BA7517" },
  { bg: "#EAF3DE", color: "#3B6D11", lblColor: "#639922" },
];

// ── Styles ──
const s = {
  body:        { fontFamily: "'Segoe UI', system-ui, sans-serif", background: "#f8f7ff", minHeight: "100vh", color: "#1a1a2e" },
  navbar:      { background: "#fff", borderBottom: "1px solid #e4e2f5", padding: "0 2rem", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 },
  brand:       { display: "flex", alignItems: "center", gap: 10, fontSize: 18, fontWeight: 600, color: "#1a1a2e", flexShrink: 0 },
  brandDot:    { width: 10, height: 10, borderRadius: "50%", background: "#7F77DD" },
  addBtn:      { background: "#7F77DD", color: "#fff", border: "none", borderRadius: 10, padding: "8px 18px", fontSize: 14, fontWeight: 500, cursor: "pointer", flexShrink: 0 },
  logoutBtn:   { background: "transparent", color: "#9999b3", border: "1px solid #e4e2f5", borderRadius: 10, padding: "6px 14px", fontSize: 13, fontWeight: 500, cursor: "pointer" },
  main:        { padding: "1.75rem 2rem", maxWidth: 1100, margin: "0 auto" },
  statsRow:    { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: "1.5rem" },
  board:       { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, alignItems: "start" },
  col:         (bg) => ({ borderRadius: 14, padding: 14, background: bg }),
  colHeader:   { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  colTitle:    { display: "flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 600 },
  colDot:      (color) => ({ width: 8, height: 8, borderRadius: "50%", background: color }),
  colCount:    (bg, color) => ({ fontSize: 11, fontWeight: 600, padding: "2px 9px", borderRadius: 99, background: bg, color }),
  card:        (done) => ({ background: "#fff", borderRadius: 10, padding: "12px 14px", marginBottom: 10, borderLeft: "3px solid transparent", opacity: done ? 0.6 : 1, cursor: "default", transition: "border-color 0.15s" }),
  cardTop:     { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 6 },
  cardTitle:   (done) => ({ fontSize: 13, fontWeight: 600, flex: 1, lineHeight: 1.4, textDecoration: done ? "line-through" : "none", color: "#1a1a2e" }),
  cardActions: { display: "flex", gap: 2, flexShrink: 0 },
  iconBtn:     { background: "transparent", border: "none", cursor: "pointer", fontSize: 13, padding: "3px 6px", borderRadius: 6, color: "#6b6b8a", lineHeight: 1 },
  cardDesc:    { fontSize: 12, color: "#6b6b8a", marginTop: 5, lineHeight: 1.5 },
  cardFoot:    { display: "flex", alignItems: "center", gap: 6, marginTop: 10, flexWrap: "wrap" },
  badge:       (bg, color) => ({ fontSize: 10, padding: "2px 8px", borderRadius: 99, fontWeight: 600, background: bg, color }),
  due:         { fontSize: 10, color: "#9999b3", marginLeft: "auto" },
  colEmpty:    { textAlign: "center", padding: "2rem 0.5rem", fontSize: 12, color: "#9999b3" },
  overlay:     { position: "fixed", inset: 0, background: "rgba(20,15,50,0.45)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" },
  modal:       { background: "#fff", borderRadius: 14, border: "1px solid #e4e2f5", padding: "1.75rem", width: "100%", maxWidth: 440 },
  modalTitle:  { fontSize: 18, fontWeight: 600, color: "#1a1a2e", marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: 8 },
  titleBar:    { display: "inline-block", width: 4, height: 20, background: "#7F77DD", borderRadius: 99 },
  fieldLabel:  { display: "block", fontSize: 11, fontWeight: 600, color: "#6b6b8a", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.04em" },
  input:       (err) => ({ width: "100%", padding: "8px 12px", borderRadius: 10, border: "1px solid " + (err ? "#E24B4A" : "#e4e2f5"), background: "#f8f7ff", color: "#1a1a2e", fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }),
  fieldRow:    { display: "flex", gap: 10 },
  modalActs:   { display: "flex", gap: 8, justifyContent: "flex-end", marginTop: "1.25rem" },
  cancelBtn:   { background: "transparent", border: "1px solid #e4e2f5", color: "#6b6b8a", borderRadius: 10, padding: "8px 16px", fontSize: 13, cursor: "pointer" },
  saveBtn:     (d) => ({ background: d ? "#AFA9EC" : "#7F77DD", color: "#fff", border: "none", borderRadius: 10, padding: "8px 20px", fontSize: 13, fontWeight: 600, cursor: d ? "not-allowed" : "pointer" }),
  filterBar:   { display: "flex", alignItems: "center", gap: 8, marginBottom: "1.25rem" },
  filterBtn:   (active) => ({ background: active ? "#7F77DD" : "#fff", color: active ? "#fff" : "#6b6b8a", border: "1px solid " + (active ? "#7F77DD" : "#e4e2f5"), borderRadius: 99, padding: "5px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, transition: "all 0.15s" }),
  loading:     { textAlign: "center", padding: "3rem", color: "#9999b3", fontSize: 14 },
  errorBanner: { background: "#FCEBEB", border: "1px solid #f5c6c6", color: "#A32D2D", borderRadius: 10, padding: "10px 14px", marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 },
  searchWrap:  { position: "relative", flex: 1, maxWidth: 360 },
  searchBox:   (f) => ({ display: "flex", alignItems: "center", background: f ? "#fff" : "#f8f7ff", border: "1.5px solid " + (f ? "#7F77DD" : "#e4e2f5"), borderRadius: 10, padding: "0 6px 0 12px", height: 36, transition: "border-color 0.15s, background 0.15s", boxShadow: f ? "0 0 0 3px rgba(127,119,221,0.12)" : "none" }),
  searchInput: { flex: 1, border: "none", background: "transparent", outline: "none", fontSize: 13, color: "#1a1a2e", fontFamily: "inherit" },
  searchIconBtn: (a) => ({ background: a ? "#7F77DD" : "transparent", border: "none", borderRadius: 7, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: a ? "#fff" : "#9999b3", fontSize: 14, transition: "all 0.15s", flexShrink: 0 }),
  clearBtn:    { background: "transparent", border: "none", cursor: "pointer", color: "#9999b3", fontSize: 12, padding: "0 4px", lineHeight: 1, display: "flex", alignItems: "center" },
  dropdown:    { position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, background: "#fff", border: "1.5px solid #e4e2f5", borderRadius: 10, boxShadow: "0 8px 24px rgba(20,15,50,0.12)", zIndex: 200, overflow: "hidden", maxHeight: 260, overflowY: "auto" },
  dropdownItem:     (h) => ({ padding: "9px 14px", cursor: "pointer", background: h ? "#f5f4ff" : "transparent", borderBottom: "1px solid #f0eef8", transition: "background 0.1s" }),
  dropdownItemName: { fontSize: 13, fontWeight: 600, color: "#1a1a2e", marginBottom: 2 },
  dropdownItemDesc: { fontSize: 11, color: "#9999b3", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  dropdownEmpty:    { padding: "12px 14px", fontSize: 12, color: "#9999b3", textAlign: "center" },
  dropdownHeader:   { padding: "7px 14px 5px", fontSize: 10, fontWeight: 700, color: "#b0aed4", textTransform: "uppercase", letterSpacing: "0.06em", borderBottom: "1px solid #f0eef8" },
  searchBanner:      { display: "flex", alignItems: "center", gap: 8, background: "#f5f4ff", border: "1px solid #e4e2f5", borderRadius: 10, padding: "8px 14px", marginBottom: 14, fontSize: 12, color: "#534AB7", fontWeight: 500 },
  searchBannerClear: { marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "#7F77DD", fontSize: 12, fontWeight: 600, padding: 0 },

  // Login page
  loginPage:     { minHeight: "100vh", background: "#f8f7ff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', system-ui, sans-serif", padding: "1rem" },
  loginCard:     { background: "#fff", borderRadius: 20, border: "1px solid #e4e2f5", boxShadow: "0 12px 48px rgba(127,119,221,0.12)", padding: "2.5rem 2.75rem", width: "100%", maxWidth: 400 },
  loginBrand:    { display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 17, fontWeight: 700, color: "#7F77DD", marginBottom: "2rem" },
  loginBrandDot: { width: 9, height: 9, borderRadius: "50%", background: "#7F77DD" },
  loginIconWrap: { width: 60, height: 60, borderRadius: "50%", background: "#EEEDFE", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.1rem", fontSize: 26 },
  loginTitle:    { fontSize: 21, fontWeight: 700, color: "#1a1a2e", textAlign: "center", marginBottom: 5 },
  loginSubtitle: { fontSize: 13, color: "#9999b3", textAlign: "center", marginBottom: "1.75rem", lineHeight: 1.6 },
  loginError:    { background: "#FCEBEB", border: "1px solid #f5c6c6", color: "#A32D2D", borderRadius: 9, padding: "9px 13px", fontSize: 12, fontWeight: 500, marginBottom: 14, display: "flex", gap: 6, alignItems: "center" },
  loginInput:    { width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e4e2f5", background: "#f8f7ff", color: "#1a1a2e", fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box" },
  pwWrap:        { position: "relative", display: "flex", alignItems: "center" },
  pwToggle:      { position: "absolute", right: 10, background: "transparent", border: "none", cursor: "pointer", fontSize: 15, padding: "3px 4px", lineHeight: 1, color: "#9999b3" },
  loginBtn:      (loading) => ({ width: "100%", padding: "11px 0", background: loading ? "#AFA9EC" : "#7F77DD", color: "#fff", border: "none", borderRadius: 11, fontSize: 15, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", transition: "background 0.15s" }),
  loginFooter:   { textAlign: "center", fontSize: 12, color: "#c5c3e0", marginTop: "1.25rem" },
  divider:       { display: "flex", alignItems: "center", gap: 10, margin: "18px 0", color: "#c5c3e0", fontSize: 12 },
  dividerLine:   { flex: 1, height: 1, background: "#e4e2f5" },
  googleBtn:     { width: "100%", padding: "11px 0", background: "#fff", color: "#3c3c3c", border: "1.5px solid #e4e2f5", borderRadius: 11, fontSize: 14, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, transition: "box-shadow 0.15s" },
};

// ══════════════════════════════════════════════════════════
//  LOGIN PAGE  — route: /login
// ══════════════════════════════════════════════════════════
function LoginPage() {
  const navigate = useNavigate();

  // All hooks must be declared before any early return (React rules)
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);
  const [showPw,   setShowPw]   = useState(false);

  // Already logged in? Skip straight to app
  if (isLoggedIn()) return <Navigate to="/" replace />;

  async function handleLogin() {
    if (!username.trim() || !password.trim()) {
      setError("Please enter both username and password.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(AUTH_URL, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ name: username.trim(), password }),
      });

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          setError("Incorrect username or password.");
        } else {
          setError("Login failed (HTTP " + res.status + "). Check your backend logs.");
        }
        return;
      }

      const token = (await res.text()).trim();
      if (!token) {
        setError("Backend returned an empty token. Check your /login endpoint.");
        return;
      }
      console.log("✅ Token saved:", token.substring(0, 30) + "...");
      saveToken(token);
      saveUsername(username.trim());
      navigate("/", { replace: true });
    } catch (err) {
      // fetch() only throws on network failure or CORS block
      setError("Cannot reach backend at " + AUTH_URL + ". Is Spring Boot running? (" + err.message + ")");
    } finally {
      setLoading(false);
    }
  }

  const onKey = (e) => { if (e.key === "Enter") handleLogin(); };

  return (
      <div style={s.loginPage}>
        <div style={s.loginCard}>
          <div style={s.loginBrand}><span style={s.loginBrandDot} />Task Manager</div>

          <div style={s.loginIconWrap}>🔒</div>
          <div style={s.loginTitle}>Welcome back</div>
          <div style={s.loginSubtitle}>Sign in to manage your tasks</div>

          {error && <div style={s.loginError}><span>⚠️</span>{error}</div>}

          <div style={{ marginBottom: 13, textAlign: "left" }}>
            <label style={s.fieldLabel}>Username</label>
            <input style={s.loginInput} type="text" placeholder="Enter your username" value={username} autoFocus
                   onChange={e => { setUsername(e.target.value); setError(null); }} onKeyDown={onKey} />
          </div>

          <div style={{ marginBottom: 22, textAlign: "left" }}>
            <label style={s.fieldLabel}>Password</label>
            <div style={s.pwWrap}>
              <input style={{ ...s.loginInput, paddingRight: 42 }} type={showPw ? "text" : "password"}
                     placeholder="Enter your password" value={password}
                     onChange={e => { setPassword(e.target.value); setError(null); }} onKeyDown={onKey} />
              <button style={s.pwToggle} onClick={() => setShowPw(v => !v)} tabIndex={-1}>
                {showPw ? "🙈" : "👁"}
              </button>
            </div>
          </div>

          <button style={s.loginBtn(loading)} onClick={handleLogin} disabled={loading}>
            {loading ? "Signing in…" : "Sign in →"}
          </button>

          <div style={s.divider}>
            <span style={s.dividerLine} />
            or
            <span style={s.dividerLine} />
          </div>

          <button
              style={s.googleBtn}
              onClick={() => { window.location.href = GOOGLE_URL; }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.10)"}
              onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}
          >
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            Continue with Google
          </button>

          <div style={s.loginFooter}>Session secured with JWT</div>
          <div style={{ textAlign: "center", marginTop: 14, fontSize: 13, color: "#9999b3" }}>
            Don't have an account?{" "}
            <span
                style={{ color: "#7F77DD", fontWeight: 600, cursor: "pointer" }}
                onClick={() => navigate("/signup")}
            >
            Sign up
          </span>
          </div>
        </div>
      </div>
  );
}

// ══════════════════════════════════════════════════════════
//  SHARED COMPONENTS
// ══════════════════════════════════════════════════════════
function Highlight({ text, query }) {
  if (!query || !text) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (<>{text.slice(0, idx)}<mark style={{ background: "#e8e6ff", color: "#534AB7", borderRadius: 3, padding: "0 1px" }}>{text.slice(idx, idx + query.length)}</mark>{text.slice(idx + query.length)}</>);
}

function SearchBar({ tasks, onSearch, onClear, activeQuery }) {
  const [inputVal, setInputVal]         = useState(activeQuery || "");
  const [focused, setFocused]           = useState(false);
  const [hoveredIdx, setHoveredIdx]     = useState(-1);
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef(null);
  const wrapRef  = useRef(null);

  useEffect(() => { if (!activeQuery) setInputVal(""); }, [activeQuery]);
  useEffect(() => {
    const h = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) { setShowDropdown(false); setFocused(false); } };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const suggestions = inputVal.trim()
      ? tasks.filter(t => { const q = inputVal.toLowerCase(); return t.name?.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q); }).slice(0, 6)
      : [];

  const triggerSearch = () => { const q = inputVal.trim(); setShowDropdown(false); if (q) onSearch(q); else onClear(); };

  const onKeyDown = (e) => {
    if (!showDropdown) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setHoveredIdx(i => Math.min(i + 1, suggestions.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHoveredIdx(i => Math.max(i - 1, -1)); }
    else if (e.key === "Enter") { e.preventDefault(); if (hoveredIdx >= 0 && suggestions[hoveredIdx]) { setInputVal(suggestions[hoveredIdx].name); setShowDropdown(false); onSearch(suggestions[hoveredIdx].name); } else triggerSearch(); }
    else if (e.key === "Escape") { setShowDropdown(false); setFocused(false); inputRef.current?.blur(); }
  };

  return (
      <div style={s.searchWrap} ref={wrapRef}>
        <div style={s.searchBox(focused)}>
          <input ref={inputRef} style={s.searchInput} placeholder="Search tasks…" value={inputVal}
                 onChange={e => { setInputVal(e.target.value); setShowDropdown(true); setHoveredIdx(-1); }}
                 onFocus={() => { setFocused(true); if (inputVal.trim()) setShowDropdown(true); }}
                 onKeyDown={onKeyDown} />
          {inputVal && <button style={s.clearBtn} tabIndex={-1} onClick={() => { setInputVal(""); setShowDropdown(false); onClear(); inputRef.current?.focus(); }}>✕</button>}
          <button style={s.searchIconBtn(!!activeQuery)} onClick={triggerSearch}>🔍</button>
        </div>
        {showDropdown && focused && inputVal.trim() && (
            <div style={s.dropdown}>
              {suggestions.length === 0
                  ? <div style={s.dropdownEmpty}>No matching tasks</div>
                  : <><div style={s.dropdownHeader}>Suggestions</div>
                    {suggestions.map((t, i) => (
                        <div key={t.id} style={s.dropdownItem(hoveredIdx === i)}
                             onMouseEnter={() => setHoveredIdx(i)} onMouseLeave={() => setHoveredIdx(-1)}
                             onMouseDown={e => { e.preventDefault(); setInputVal(t.name); setShowDropdown(false); onSearch(t.name); }}>
                          <div style={s.dropdownItemName}><Highlight text={t.name} query={inputVal} /></div>
                          {t.description && <div style={s.dropdownItemDesc}><Highlight text={t.description} query={inputVal} /></div>}
                        </div>
                    ))}</>
              }
            </div>
        )}
      </div>
  );
}

function TaskCard({ task, onEdit, onDelete, searchQuery }) {
  const [hovered, setHovered] = useState(false);
  const done = task.status === "COMPLETED";
  const due  = task.dueDate ? task.dueDate.split("-").reverse().join("/") : "";
  const pri  = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.MEDIUM;
  return (
      <div style={{ ...s.card(done), borderLeftColor: hovered ? "#7F77DD" : "transparent", boxShadow: hovered ? "0 2px 8px rgba(127,119,221,0.12)" : "none" }}
           onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        <div style={s.cardTop}>
          <div style={s.cardTitle(done)}><Highlight text={task.name} query={searchQuery} /></div>
          <div style={s.cardActions}>
            <button style={s.iconBtn} onClick={() => onEdit(task)}>✎</button>
            <button style={{ ...s.iconBtn, color: "#A32D2D" }} onClick={() => onDelete(task.id)}>✕</button>
          </div>
        </div>
        {task.description && <div style={s.cardDesc}><Highlight text={task.description} query={searchQuery} /></div>}
        <div style={s.cardFoot}>
          <span style={s.badge(pri.badge.background, pri.badge.color)}>{pri.label}</span>
          {due && <span style={s.due}>{due}</span>}
        </div>
      </div>
  );
}

function Column({ col, tasks, onEdit, onDelete, searchQuery }) {
  return (
      <div style={s.col(col.colBg)}>
        <div style={s.colHeader}>
          <div style={s.colTitle}><span style={s.colDot(col.dotColor)} />{col.label}</div>
          <span style={s.colCount(col.cntBg, col.cntColor)}>{tasks.length}</span>
        </div>
        {tasks.length === 0
            ? <div style={s.colEmpty}>No tasks here yet</div>
            : tasks.map(t => <TaskCard key={t.id} task={t} onEdit={onEdit} onDelete={onDelete} searchQuery={searchQuery} />)
        }
      </div>
  );
}

function TaskModal({ initial, onSave, onClose }) {
  const [form, setForm]     = useState(initial ? { name: initial.name || "", description: initial.description || "", priority: initial.priority || "MEDIUM", status: initial.status || "PENDING", dueDate: initial.dueDate || "" } : EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [nameErr, setNameErr] = useState(false);
  const set = (k) => (e) => { setForm(f => ({ ...f, [k]: e.target.value })); if (k === "name") setNameErr(false); };
  const handleSave = async () => { if (!form.name.trim()) { setNameErr(true); return; } setSaving(true); await onSave(form); setSaving(false); };
  return (
      <div style={s.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
        <div style={s.modal}>
          <div style={s.modalTitle}><span style={s.titleBar} />{initial ? "Edit task" : "New task"}</div>
          <div style={{ marginBottom: 12 }}>
            <label style={s.fieldLabel}>Name *</label>
            <input style={s.input(nameErr)} value={form.name} onChange={set("name")} placeholder="What needs to be done?" />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={s.fieldLabel}>Description</label>
            <textarea style={{ ...s.input(false), minHeight: 70, resize: "vertical" }} value={form.description} onChange={set("description")} placeholder="Add details (optional)..." />
          </div>
          <div style={{ ...s.fieldRow, marginBottom: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={s.fieldLabel}>Priority</label>
              <select style={s.input(false)} value={form.priority} onChange={set("priority")}>
                <option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="LOW">Low</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={s.fieldLabel}>Status</label>
              <select style={s.input(false)} value={form.status} onChange={set("status")}>
                <option value="PENDING">To do</option><option value="IN_PROGRESS">In progress</option><option value="COMPLETED">Done</option>
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={s.fieldLabel}>Due date</label>
            <input type="date" style={s.input(false)} value={form.dueDate} onChange={set("dueDate")} />
          </div>
          <div style={s.modalActs}>
            <button style={s.cancelBtn} onClick={onClose}>Cancel</button>
            <button style={s.saveBtn(saving)} onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save task"}</button>
          </div>
        </div>
      </div>
  );
}

// ══════════════════════════════════════════════════════════
//  TASK BOARD  — route: /  (protected)
// ══════════════════════════════════════════════════════════
function TaskBoard() {
  const navigate = useNavigate();
  const authFetch = makeAuthFetch(() => { clearToken(); navigate("/login", { replace: true }); });

  const [tasks, setTasks]               = useState([]);
  const [userId, setUserId]             = useState(null);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [modalTask, setModalTask]       = useState(null);
  const [isOpen, setIsOpen]             = useState(false);
  const [filterOverdue, setFilterOverdue]   = useState(false);
  const [overdueLoading, setOverdueLoading] = useState(false);
  const [searchQuery, setSearchQuery]       = useState("");
  const [searchResults, setSearchResults]   = useState(null);
  const [searchLoading, setSearchLoading]   = useState(false);
  const [sortLoading, setSortLoading]       = useState(false);
  const [sortDate, setSortDate]             = useState("");
  const [sortActive, setSortActive]         = useState(false);
  const username = getUsername();

  useEffect(() => { loadTasks(); }, []);

  async function loadTasks() {
    try {
      setLoading(true);

      // ── Step 1: get the logged-in user's ID ──────────────────────────
      // JWT is attached automatically by authFetch via Authorization header
      const userIdRes = await authFetch(URL_GET_USER_ID());
      if (!userIdRes.ok) throw new Error("Could not fetch user ID: " + userIdRes.status);
      const userId = await userIdRes.json(); // expects a plain number
      setUserId(Number(userId));

      // ── Step 2: check if this user is an admin ───────────────────────
      const adminRes = await authFetch(URL_IS_ADMIN(userId));
      if (!adminRes.ok) throw new Error("Could not check admin role: " + adminRes.status);
      const isAdmin = await adminRes.json(); // expects true or false

      // ── Step 3: load tasks based on role ────────────────────────────
      let tasksRes;
      if (isAdmin) {
        // Admin → all tasks
        tasksRes = await authFetch(API + "/");
      } else {
        // Regular user → only their own tasks (filtered by ownerId)
        tasksRes = await authFetch(URL_TASKS_BY_OWNER(userId));
      }

      if (!tasksRes.ok) throw new Error("Could not load tasks: " + tasksRes.status);
      setTasks(await tasksRes.json());

    } catch (err) {
      if (err.message !== "Unauthorized") setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function createTask(data) {
    const res = await authFetch(API + "/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, ownerId: userId }) });
    if (!res.ok) throw new Error("Create failed: " + res.status);
    const created = await res.json();
    setTasks(prev => [created, ...prev]);
    setIsOpen(false);
  }

  async function updateTask(data) {
    const res = await authFetch(API + "/products", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, id: modalTask.id }) });
    if (!res.ok) throw new Error("Update failed: " + res.status);
    const updated = await res.json();
    setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
    setIsOpen(false);
  }

  async function deleteTask(id) {
    if (!window.confirm("Delete this task?")) return;
    try {
      const res = await authFetch(API + "/products/" + id, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed: " + res.status);
      setTasks(prev => prev.filter(t => t.id !== id));
      if (searchResults) setSearchResults(prev => prev.filter(t => t.id !== id));
    } catch (err) { if (err.message !== "Unauthorized") setError("Could not delete task: " + err.message); }
  }

  async function handleSearch(query) {
    setSearchQuery(query); setSearchLoading(true);
    try {
      const res = await authFetch(API + "/search?q=" + encodeURIComponent(query));
      if (!res.ok) throw new Error("Search failed: " + res.status);
      setSearchResults(await res.json());
    } catch (err) { if (err.message !== "Unauthorized") { setError("Search failed: " + err.message); setSearchResults([]); } }
    finally { setSearchLoading(false); }
  }

  async function handleOverdueToggle() {
    if (filterOverdue) { setFilterOverdue(false); setSearchResults(null); return; }
    setFilterOverdue(true); setOverdueLoading(true);
    try {
      const res = await authFetch(API + "/overdue");
      if (!res.ok) throw new Error("Overdue fetch failed: " + res.status);
      setSearchResults(await res.json());
    } catch (err) { if (err.message !== "Unauthorized") { setError("Could not fetch overdue tasks: " + err.message); setFilterOverdue(false); } }
    finally { setOverdueLoading(false); }
  }

  async function handleSortByDate(date) {
    if (!date) return;
    // If sort is already active, toggle it off → reload all tasks
    if (sortActive) {
      setSortActive(false);
      loadTasks();
      return;
    }
    setSortLoading(true);
    try {
      const res = await authFetch(`${API}/tasks?date=${date}&userId=${userId}`);
      if (!res.ok) throw new Error("Sort fetch failed: " + res.status);
      setTasks(await res.json());
      setSortActive(true);
    } catch (err) {
      if (err.message !== "Unauthorized") setError("Could not sort tasks by date: " + err.message);
    } finally {
      setSortLoading(false);
    }
  }

  async function handleSave(data) {
    try { if (modalTask) await updateTask(data); else await createTask(data); }
    catch (err) { if (err.message !== "Unauthorized") setError("Could not save task: " + err.message); }
  }

  function handleLogout() { clearToken(); clearUsername(); navigate("/login", { replace: true }); }

  const displayTasks = searchResults !== null ? searchResults : tasks;
  const pending   = displayTasks.filter(t => t.status === "PENDING");
  const prog      = displayTasks.filter(t => t.status === "IN_PROGRESS");
  const completed = displayTasks.filter(t => t.status === "COMPLETED");
  const colTasks  = { PENDING: pending, IN_PROGRESS: prog, COMPLETED: completed };
  const statData  = [
    { label: "Total tasks", num: tasks.length,     ...STAT_CARDS[0] },
    { label: "To do",       num: pending.length,   ...STAT_CARDS[1] },
    { label: "In progress", num: prog.length,      ...STAT_CARDS[2] },
    { label: "Done",        num: completed.length, ...STAT_CARDS[3] },
  ];

  return (
      <div style={s.body}>
        <nav style={s.navbar}>
          <div style={s.brand}>
            <span style={s.brandDot} />Task Manager
            {username && <span style={{ fontSize: 13, fontWeight: 500, color: "#9999b3", marginLeft: 4 }}>· {username}</span>}
          </div>
          <SearchBar tasks={tasks} onSearch={handleSearch} onClear={() => { setSearchQuery(""); setSearchResults(null); }} activeQuery={searchQuery} />
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
            <button style={s.addBtn} onClick={() => { setModalTask(null); setIsOpen(true); }}>+ New task</button>
            <button style={s.logoutBtn} onClick={handleLogout}>↩ Logout</button>
          </div>
        </nav>

        <div style={s.main}>
          {error && <div style={s.errorBanner}>{error}<button onClick={() => setError(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#A32D2D", fontWeight: 600 }}>✕</button></div>}

          {loading ? <div style={s.loading}>Loading tasks…</div> : (
              <>
                <div style={s.filterBar}>
                  <span style={{ fontSize: 12, color: "#9999b3", fontWeight: 500 }}>Filter:</span>
                  <button style={s.filterBtn(filterOverdue)} onClick={handleOverdueToggle} disabled={overdueLoading}>
                    <span>⏰</span>
                    {overdueLoading ? "Loading…" : "Overdue"}
                    {filterOverdue && !overdueLoading && <span style={{ marginLeft: 4, opacity: 0.8 }}>✕</span>}
                  </button>
                  {filterOverdue && !overdueLoading && (
                      <span style={{ fontSize: 11, color: "#A32D2D", background: "#FCEBEB", borderRadius: 99, padding: "3px 10px", fontWeight: 500 }}>
                  {displayTasks.length} overdue task{displayTasks.length !== 1 ? "s" : ""}
                </span>
                  )}
                  <span style={{ fontSize: 12, color: "#9999b3", fontWeight: 500, marginLeft: 6 }}>Sort:</span>
                  <input
                      type="date"
                      value={sortDate}
                      onChange={e => setSortDate(e.target.value)}
                      style={{ padding: "4px 10px", borderRadius: 10, border: "1px solid #e4e2f5", background: "#fff", fontSize: 12, color: "#1a1a2e", fontFamily: "inherit", outline: "none", cursor: "pointer" }}
                  />
                  <button
                      style={s.filterBtn(sortActive)}
                      onClick={() => handleSortByDate(sortDate)}
                      disabled={(!sortDate && !sortActive) || sortLoading}
                  >
                    <span>📅</span>
                    {sortLoading ? "Loading…" : sortActive ? "Clear sort ✕" : "Sort by date"}
                  </button>
                </div>

                {searchQuery && (
                    <div style={s.searchBanner}>
                      <span>🔍</span>
                      {searchLoading
                          ? <span>Searching for <strong>"{searchQuery}"</strong>…</span>
                          : <span>Results for <strong>"{searchQuery}"</strong>{searchResults !== null && <> — <strong>{displayTasks.length}</strong> task{displayTasks.length !== 1 ? "s" : ""} found</>}</span>
                      }
                      <button style={s.searchBannerClear} onClick={() => { setSearchQuery(""); setSearchResults(null); }}>✕ Clear search</button>
                    </div>
                )}

                <div style={s.statsRow}>
                  {statData.map(({ label, num, bg, color, lblColor }) => (
                      <div key={label} style={{ borderRadius: 10, padding: "14px 18px", textAlign: "center", background: bg, color }}>
                        <div style={{ fontSize: 24, fontWeight: 600 }}>{num}</div>
                        <div style={{ fontSize: 12, fontWeight: 500, marginTop: 2, color: lblColor }}>{label}</div>
                      </div>
                  ))}
                </div>

                {searchLoading ? <div style={s.loading}>Searching…</div> : (
                    <div style={s.board}>
                      {COLUMNS.map(col => (
                          <Column key={col.key} col={col} tasks={colTasks[col.key]}
                                  onEdit={t => { setModalTask(t); setIsOpen(true); }}
                                  onDelete={deleteTask} searchQuery={searchQuery} />
                      ))}
                    </div>
                )}
              </>
          )}
        </div>

        {isOpen && <TaskModal initial={modalTask || undefined} onSave={handleSave} onClose={() => setIsOpen(false)} />}
      </div>
  );
}


// ══════════════════════════════════════════════════════════
//  SIGNUP PAGE  — route: /signup
// ══════════════════════════════════════════════════════════
function SignupPage() {
  const navigate = useNavigate();

  const [name,     setName]     = useState("");
  const [password, setPassword] = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [role,     setRole]     = useState("USER");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);
  const [showPw,   setShowPw]   = useState(false);

  if (isLoggedIn()) return <Navigate to="/" replace />;

  async function handleSignup() {
    if (!name.trim() || !password.trim() || !confirm.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(SIGNUP_URL, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ name: name.trim(), password:password, role }),
        // ↑ PLACEHOLDER: adjust fields to match your backend DTO
      });

      if (!res.ok) {
        if (res.status === 409) {
          setError("Username already exists. Try a different one.");
        } else {
          setError("Signup failed (HTTP " + res.status + "). Check your backend logs.");
        }
        return;
      }

      // Signup successful → redirect to login
      navigate("/login", { state: { signedUp: true }, replace: true });
    } catch (err) {
      setError("Cannot reach backend at " + SIGNUP_URL + ". Is Spring Boot running? (" + err.message + ")");
    } finally {
      setLoading(false);
    }
  }

  const onKey = (e) => { if (e.key === "Enter") handleSignup(); };

  return (
      <div style={s.loginPage}>
        <div style={s.loginCard}>
          <div style={s.loginBrand}><span style={s.loginBrandDot} />Task Manager</div>

          <div style={s.loginIconWrap}>✏️</div>
          <div style={s.loginTitle}>Create account</div>
          <div style={s.loginSubtitle}>Sign up to start managing your tasks</div>

          {error && <div style={s.loginError}><span>⚠️</span>{error}</div>}

          <div style={{ marginBottom: 13, textAlign: "left" }}>
            <label style={s.fieldLabel}>Username</label>
            <input style={s.loginInput} type="text" placeholder="Choose a username" value={name} autoFocus
                   onChange={e => { setName(e.target.value); setError(null); }} onKeyDown={onKey} />
          </div>

          <div style={{ marginBottom: 13, textAlign: "left" }}>
            <label style={s.fieldLabel}>Password</label>
            <div style={s.pwWrap}>
              <input style={{ ...s.loginInput, paddingRight: 42 }}
                     type={showPw ? "text" : "password"} placeholder="Choose a password"
                     value={password} onChange={e => { setPassword(e.target.value); setError(null); }} onKeyDown={onKey} />
              <button style={s.pwToggle} onClick={() => setShowPw(v => !v)} tabIndex={-1}>
                {showPw ? "🙈" : "👁"}
              </button>
            </div>
          </div>

          <div style={{ marginBottom: 13, textAlign: "left" }}>
            <label style={s.fieldLabel}>Role</label>
            <select style={s.loginInput} value={role} onChange={e => setRole(e.target.value)}>
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          <div style={{ marginBottom: 22, textAlign: "left" }}>
            <label style={s.fieldLabel}>Confirm Password</label>
            <div style={s.pwWrap}>
              <input style={{ ...s.loginInput, paddingRight: 42,
                border: confirm && confirm !== password ? "1px solid #E24B4A" : "1px solid #e4e2f5" }}
                     type={showPw ? "text" : "password"} placeholder="Repeat your password"
                     value={confirm} onChange={e => { setConfirm(e.target.value); setError(null); }} onKeyDown={onKey} />
            </div>
          </div>

          <button style={s.loginBtn(loading)} onClick={handleSignup} disabled={loading}>
            {loading ? "Creating account…" : "Create account →"}
          </button>

          <div style={{ textAlign: "center", marginTop: 14, fontSize: 13, color: "#9999b3" }}>
            Already have an account?{" "}
            <span
                style={{ color: "#7F77DD", fontWeight: 600, cursor: "pointer" }}
                onClick={() => navigate("/login")}
            >
            Sign in
          </span>
          </div>
        </div>
      </div>
  );
}


// ══════════════════════════════════════════════════════════
//  OAUTH2 CALLBACK — route: /oauth2/callback
//  Backend redirects here after Google login with ?token=...
// ══════════════════════════════════════════════════════════
function OAuth2CallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token  = params.get("token");
    if (token) {
      saveToken(token);
      navigate("/", { replace: true });
    } else {
      // No token in URL — something went wrong on backend
      navigate("/login", { replace: true });
    }
  }, []);

  return <div style={s.loading}>Signing you in with Google…</div>;
}

// ══════════════════════════════════════════════════════════
//  ROOT — router
// ══════════════════════════════════════════════════════════
export default function App() {
  return (
      <Routes>
        <Route path="/login"           element={<LoginPage />} />
        <Route path="/oauth2/callback" element={<OAuth2CallbackPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/" element={<ProtectedRoute><TaskBoard /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
  );
}