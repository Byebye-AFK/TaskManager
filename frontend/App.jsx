import React, { useState, useEffect, useRef } from "react";

const API = "http://localhost:8080/api";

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

// ── Styles ──
const s = {
  body:        { fontFamily: "'Segoe UI', system-ui, sans-serif", background: "#f8f7ff", minHeight: "100vh", color: "#1a1a2e" },
  navbar:      { background: "#fff", borderBottom: "1px solid #e4e2f5", padding: "0 2rem", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 },
  brand:       { display: "flex", alignItems: "center", gap: 10, fontSize: 18, fontWeight: 600, color: "#1a1a2e", flexShrink: 0 },
  brandDot:    { width: 10, height: 10, borderRadius: "50%", background: "#7F77DD" },
  addBtn:      { background: "#7F77DD", color: "#fff", border: "none", borderRadius: 10, padding: "8px 18px", fontSize: 14, fontWeight: 500, cursor: "pointer", flexShrink: 0 },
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
  input:       (err) => ({ width: "100%", padding: "8px 12px", borderRadius: 10, border: `1px solid ${err ? "#E24B4A" : "#e4e2f5"}`, background: "#f8f7ff", color: "#1a1a2e", fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }),
  fieldRow:    { display: "flex", gap: 10 },
  modalActs:   { display: "flex", gap: 8, justifyContent: "flex-end", marginTop: "1.25rem" },
  cancelBtn:   { background: "transparent", border: "1px solid #e4e2f5", color: "#6b6b8a", borderRadius: 10, padding: "8px 16px", fontSize: 13, cursor: "pointer" },
  saveBtn:     (disabled) => ({ background: disabled ? "#AFA9EC" : "#7F77DD", color: "#fff", border: "none", borderRadius: 10, padding: "8px 20px", fontSize: 13, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer" }),
  filterBar:   { display: "flex", alignItems: "center", gap: 8, marginBottom: "1.25rem" },
  filterBtn:   (active) => ({
    background: active ? "#7F77DD" : "#fff",
    color: active ? "#fff" : "#6b6b8a",
    border: `1px solid ${active ? "#7F77DD" : "#e4e2f5"}`,
    borderRadius: 99,
    padding: "5px 14px",
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 5,
    transition: "all 0.15s",
  }),
  loading:     { textAlign: "center", padding: "3rem", color: "#9999b3", fontSize: 14 },
  errorBanner: { background: "#FCEBEB", border: "1px solid #f5c6c6", color: "#A32D2D", borderRadius: 10, padding: "10px 14px", marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 },

  // ── Search styles ──
  searchWrap:  { position: "relative", flex: 1, maxWidth: 360 },
  searchBox:   (focused) => ({
    display: "flex",
    alignItems: "center",
    background: focused ? "#fff" : "#f8f7ff",
    border: `1.5px solid ${focused ? "#7F77DD" : "#e4e2f5"}`,
    borderRadius: 10,
    padding: "0 6px 0 12px",
    height: 36,
    transition: "border-color 0.15s, background 0.15s",
    boxShadow: focused ? "0 0 0 3px rgba(127,119,221,0.12)" : "none",
  }),
  searchInput: {
    flex: 1,
    border: "none",
    background: "transparent",
    outline: "none",
    fontSize: 13,
    color: "#1a1a2e",
    fontFamily: "inherit",
  },
  searchIconBtn: (active) => ({
    background: active ? "#7F77DD" : "transparent",
    border: "none",
    borderRadius: 7,
    width: 28,
    height: 28,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    color: active ? "#fff" : "#9999b3",
    fontSize: 14,
    transition: "all 0.15s",
    flexShrink: 0,
  }),
  clearBtn: {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    color: "#9999b3",
    fontSize: 12,
    padding: "0 4px",
    lineHeight: 1,
    display: "flex",
    alignItems: "center",
  },
  dropdown: {
    position: "absolute",
    top: "calc(100% + 6px)",
    left: 0,
    right: 0,
    background: "#fff",
    border: "1.5px solid #e4e2f5",
    borderRadius: 10,
    boxShadow: "0 8px 24px rgba(20,15,50,0.12)",
    zIndex: 200,
    overflow: "hidden",
    maxHeight: 260,
    overflowY: "auto",
  },
  dropdownItem: (hovered) => ({
    padding: "9px 14px",
    cursor: "pointer",
    background: hovered ? "#f5f4ff" : "transparent",
    borderBottom: "1px solid #f0eef8",
    transition: "background 0.1s",
  }),
  dropdownItemName: { fontSize: 13, fontWeight: 600, color: "#1a1a2e", marginBottom: 2 },
  dropdownItemDesc: { fontSize: 11, color: "#9999b3", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  dropdownEmpty:    { padding: "12px 14px", fontSize: 12, color: "#9999b3", textAlign: "center" },
  dropdownHeader:   { padding: "7px 14px 5px", fontSize: 10, fontWeight: 700, color: "#b0aed4", textTransform: "uppercase", letterSpacing: "0.06em", borderBottom: "1px solid #f0eef8" },
  searchBanner: {
    display: "flex", alignItems: "center", gap: 8,
    background: "#f5f4ff", border: "1px solid #e4e2f5",
    borderRadius: 10, padding: "8px 14px", marginBottom: 14,
    fontSize: 12, color: "#534AB7", fontWeight: 500,
  },
  searchBannerClear: {
    marginLeft: "auto", background: "none", border: "none",
    cursor: "pointer", color: "#7F77DD", fontSize: 12, fontWeight: 600, padding: 0,
  },
};

// ── Highlight matching text ──
function Highlight({ text, query }) {
  if (!query || !text) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark style={{ background: "#e8e6ff", color: "#534AB7", borderRadius: 3, padding: "0 1px" }}>
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

// ── SearchBar ──
function SearchBar({ tasks, onSearch, onClear, activeQuery }) {
  const [inputVal, setInputVal]       = useState(activeQuery || "");
  const [focused, setFocused]         = useState(false);
  const [hoveredIdx, setHoveredIdx]   = useState(-1);
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef(null);
  const wrapRef  = useRef(null);

  // Sync if external clear happens
  useEffect(() => {
    if (!activeQuery) setInputVal("");
  }, [activeQuery]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setShowDropdown(false);
        setFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Live suggestions: match name OR description, deduplicated, max 6
  const suggestions = inputVal.trim().length > 0
    ? tasks.filter(t => {
        const q = inputVal.toLowerCase();
        return (
          (t.name && t.name.toLowerCase().includes(q)) ||
          (t.description && t.description.toLowerCase().includes(q))
        );
      }).slice(0, 6)
    : [];

  const handleInput = (e) => {
    setInputVal(e.target.value);
    setShowDropdown(true);
    setHoveredIdx(-1);
  };

  const handleFocus = () => {
    setFocused(true);
    if (inputVal.trim()) setShowDropdown(true);
  };

  const handleKeyDown = (e) => {
    if (!showDropdown) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHoveredIdx(i => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHoveredIdx(i => Math.max(i - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (hoveredIdx >= 0 && suggestions[hoveredIdx]) {
        // Pick suggestion — set input to the task name and search
        const picked = suggestions[hoveredIdx].name;
        setInputVal(picked);
        setShowDropdown(false);
        onSearch(picked);
      } else {
        triggerSearch();
      }
    } else if (e.key === "Escape") {
      setShowDropdown(false);
      setFocused(false);
      inputRef.current?.blur();
    }
  };

  const triggerSearch = () => {
    const q = inputVal.trim();
    setShowDropdown(false);
    if (q) onSearch(q);
    else onClear();
  };

  const pickSuggestion = (task) => {
    setInputVal(task.name);
    setShowDropdown(false);
    onSearch(task.name);
  };

  const handleClear = () => {
    setInputVal("");
    setShowDropdown(false);
    onClear();
    inputRef.current?.focus();
  };

  return (
    <div style={s.searchWrap} ref={wrapRef}>
      <div style={s.searchBox(focused)}>
        <input
          ref={inputRef}
          style={s.searchInput}
          placeholder="Search tasks…"
          value={inputVal}
          onChange={handleInput}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
        />
        {inputVal && (
          <button style={s.clearBtn} onClick={handleClear} tabIndex={-1} title="Clear">✕</button>
        )}
        <button
          style={s.searchIconBtn(!!activeQuery)}
          onClick={triggerSearch}
          title="Search"
        >
          🔍
        </button>
      </div>

      {/* ── Dropdown suggestions ── */}
      {showDropdown && focused && inputVal.trim() && (
        <div style={s.dropdown}>
          {suggestions.length === 0 ? (
            <div style={s.dropdownEmpty}>No matching tasks</div>
          ) : (
            <>
              <div style={s.dropdownHeader}>Suggestions</div>
              {suggestions.map((task, i) => (
                <div
                  key={task.id}
                  style={s.dropdownItem(hoveredIdx === i)}
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(-1)}
                  onMouseDown={(e) => { e.preventDefault(); pickSuggestion(task); }}
                >
                  <div style={s.dropdownItemName}>
                    <Highlight text={task.name} query={inputVal} />
                  </div>
                  {task.description && (
                    <div style={s.dropdownItemDesc}>
                      <Highlight text={task.description} query={inputVal} />
                    </div>
                  )}
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ── TaskCard ──
function TaskCard({ task, onEdit, onDelete, searchQuery }) {
  const [hovered, setHovered] = useState(false);
  const done = task.status === "COMPLETED";
  const due = task.dueDate ? task.dueDate.split("-").reverse().join("/") : "";
  const pri = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.MEDIUM;

  return (
    <div
      style={{ ...s.card(done), borderLeftColor: hovered ? "#7F77DD" : "transparent", boxShadow: hovered ? "0 2px 8px rgba(127,119,221,0.12)" : "none" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={s.cardTop}>
        <div style={s.cardTitle(done)}>
          <Highlight text={task.name} query={searchQuery} />
        </div>
        <div style={s.cardActions}>
          <button style={s.iconBtn} onClick={() => onEdit(task)} title="Edit">✎</button>
          <button style={{ ...s.iconBtn, color: "#A32D2D" }} onClick={() => onDelete(task.id)} title="Delete">✕</button>
        </div>
      </div>
      {task.description && (
        <div style={s.cardDesc}>
          <Highlight text={task.description} query={searchQuery} />
        </div>
      )}
      <div style={s.cardFoot}>
        <span style={s.badge(pri.badge.background, pri.badge.color)}>{pri.label}</span>
        {due && <span style={s.due}>{due}</span>}
      </div>
    </div>
  );
}

// ── Column ──
function Column({ col, tasks, onEdit, onDelete, searchQuery }) {
  return (
    <div style={s.col(col.colBg)}>
      <div style={s.colHeader}>
        <div style={s.colTitle}>
          <span style={s.colDot(col.dotColor)} />
          {col.label}
        </div>
        <span style={s.colCount(col.cntBg, col.cntColor)}>{tasks.length}</span>
      </div>
      {tasks.length === 0
        ? <div style={s.colEmpty}>No tasks here yet</div>
        : tasks.map(t => (
            <TaskCard
              key={t.id}
              task={t}
              onEdit={onEdit}
              onDelete={onDelete}
              searchQuery={searchQuery}
            />
          ))
      }
    </div>
  );
}

// ── TaskModal ──
function TaskModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState(
    initial
      ? {
          name: initial.name || "",
          description: initial.description || "",
          priority: initial.priority || "MEDIUM",
          status: initial.status || "PENDING",
          dueDate: initial.dueDate || "",
        }
      : EMPTY_FORM
  );
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState(false);

  const set = (key) => (e) => {
    setForm(f => ({ ...f, [key]: e.target.value }));
    if (key === "name") setNameError(false);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { setNameError(true); return; }
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div style={s.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={s.modal}>
        <div style={s.modalTitle}>
          <span style={s.titleBar} />
          {initial ? "Edit task" : "New task"}
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={s.fieldLabel}>Name *</label>
          <input style={s.input(nameError)} value={form.name} onChange={set("name")} placeholder="What needs to be done?" />
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={s.fieldLabel}>Description</label>
          <textarea style={{ ...s.input(false), minHeight: 70, resize: "vertical" }} value={form.description} onChange={set("description")} placeholder="Add details (optional)..." />
        </div>

        <div style={{ ...s.fieldRow, marginBottom: 12 }}>
          <div style={{ flex: 1 }}>
            <label style={s.fieldLabel}>Priority</label>
            <select style={s.input(false)} value={form.priority} onChange={set("priority")}>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="LOW">Low</option>
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={s.fieldLabel}>Status</label>
            <select style={s.input(false)} value={form.status} onChange={set("status")}>
              <option value="PENDING">To do</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="COMPLETED">Done</option>
            </select>
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={s.fieldLabel}>Due date</label>
          <input type="date" style={s.input(false)} value={form.dueDate} onChange={set("dueDate")} />
        </div>

        <div style={s.modalActs}>
          <button style={s.cancelBtn} onClick={onClose}>Cancel</button>
          <button style={s.saveBtn(saving)} onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : "Save task"}
          </button>
        </div>
      </div>
    </div>
  );
}

const STAT_CARDS = [
  { cls: "all",  bg: "#EEEDFE", color: "#534AB7", lblColor: "#7F77DD" },
  { cls: "todo", bg: "#E6F1FB", color: "#185FA5", lblColor: "#378ADD" },
  { cls: "prog", bg: "#FAEEDA", color: "#854F0B", lblColor: "#BA7517" },
  { cls: "done", bg: "#EAF3DE", color: "#3B6D11", lblColor: "#639922" },
];

// ── App ──
export default function App() {
  const [tasks, setTasks]              = useState([]);
  const [loading, setLoading]          = useState(true);
  const [error, setError]              = useState(null);
  const [modalTask, setModalTask]      = useState(null);
  const [isOpen, setIsOpen]            = useState(false);
  const [filterOverdue, setFilterOverdue] = useState(false);
  const [overdueLoading, setOverdueLoading] = useState(false);

  // ── Search state ──
  const [searchQuery, setSearchQuery]      = useState("");   // active committed search
  const [searchResults, setSearchResults]  = useState(null); // null = not searching, [] = results from backend
  const [searchLoading, setSearchLoading]  = useState(false);

  useEffect(() => { loadTasks(); }, []);

  async function loadTasks() {
    try {
      setLoading(true);
      const res = await fetch(`${API}/`);
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      setTasks(await res.json());
    } catch (err) {
      setError("Could not connect to backend: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function createTask(data) {
    const res = await fetch(`${API}/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`Create failed: ${res.status}`);
    const created = await res.json();
    setTasks(prev => [created, ...prev]);
    setIsOpen(false);
  }

  async function updateTask(data) {
    const res = await fetch(`${API}/products`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, id: modalTask.id }),
    });
    if (!res.ok) throw new Error(`Update failed: ${res.status}`);
    const updated = await res.json();
    setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
    setIsOpen(false);
  }

  async function deleteTask(id) {
    if (!window.confirm("Delete this task?")) return;
    try {
      const res = await fetch(`${API}/products/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Delete failed: ${res.status}`);
      setTasks(prev => prev.filter(t => t.id !== id));
      // If we were showing search results, remove from there too
      if (searchResults) setSearchResults(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      setError("Could not delete task: " + err.message);
    }
  }

  // ── Search: calls backend, backend handles logic ──
  async function handleSearch(query) {
    setSearchQuery(query);
    setSearchLoading(true);
    try {
      const res = await fetch(`${API}/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error(`Search failed: ${res.status}`);
      const results = await res.json();
      setSearchResults(results);
    } catch (err) {
      setError("Search failed: " + err.message);
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  }

  function handleClearSearch() {
    setSearchQuery("");
    setSearchResults(null);
  }

  // ── Overdue: backend decides, frontend only displays ──
  async function handleOverdueToggle() {
    if (filterOverdue) {
      // turning off — go back to all tasks
      setFilterOverdue(false);
      setSearchResults(null);
      return;
    }
    setFilterOverdue(true);
    setOverdueLoading(true);
    try {
      const res = await fetch(`${API}/overdue`);
      if (!res.ok) throw new Error(`Overdue fetch failed: ${res.status}`);
      const results = await res.json();
      setSearchResults(results);
    } catch (err) {
      setError("Could not fetch overdue tasks: " + err.message);
      setFilterOverdue(false);
    } finally {
      setOverdueLoading(false);
    }
  }

  function openNew()      { setModalTask(null); setIsOpen(true); }
  function openEdit(task) { setModalTask(task); setIsOpen(true); }
  function closeModal()   { setIsOpen(false); }

  async function handleSave(data) {
    try {
      if (modalTask) await updateTask(data);
      else await createTask(data);
    } catch (err) {
      setError("Could not save task: " + err.message);
    }
  }

  // Source of truth: backend always decides what to show
  const displayTasks = searchResults !== null ? searchResults : tasks;

  const pending   = displayTasks.filter(t => t.status === "PENDING");
  const prog      = displayTasks.filter(t => t.status === "IN_PROGRESS");
  const completed = displayTasks.filter(t => t.status === "COMPLETED");

  const statData = [
    { label: "Total tasks", num: tasks.length,     ...STAT_CARDS[0] },
    { label: "To do",       num: pending.length,   ...STAT_CARDS[1] },
    { label: "In progress", num: prog.length,      ...STAT_CARDS[2] },
    { label: "Done",        num: completed.length, ...STAT_CARDS[3] },
  ];

  const colTasks = { PENDING: pending, IN_PROGRESS: prog, COMPLETED: completed };

  return (
    <div style={s.body}>
      <nav style={s.navbar}>
        <div style={s.brand}>
          <span style={s.brandDot} />
          Task Manager
        </div>

        {/* ── Search bar in navbar ── */}
        <SearchBar
          tasks={tasks}
          onSearch={handleSearch}
          onClear={handleClearSearch}
          activeQuery={searchQuery}
        />

        <button style={s.addBtn} onClick={openNew}>+ New task</button>
      </nav>

      <div style={s.main}>
        {error && (
          <div style={s.errorBanner}>
            {error}
            <button onClick={() => setError(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#A32D2D", fontWeight: 600 }}>✕</button>
          </div>
        )}

        {loading ? (
          <div style={s.loading}>Loading tasks…</div>
        ) : (
          <>
            <div style={s.filterBar}>
              <span style={{ fontSize: 12, color: "#9999b3", fontWeight: 500 }}>Filter:</span>
              <button
                style={s.filterBtn(filterOverdue)}
                onClick={handleOverdueToggle}
                disabled={overdueLoading}
              >
                <span>⏰</span>
                {overdueLoading ? "Loading…" : "Overdue"}
                {filterOverdue && !overdueLoading && (
                  <span style={{ marginLeft: 4, opacity: 0.8 }}>✕</span>
                )}
              </button>
              {filterOverdue && !overdueLoading && (
                <span style={{ fontSize: 11, color: "#A32D2D", background: "#FCEBEB", borderRadius: 99, padding: "3px 10px", fontWeight: 500 }}>
                  {displayTasks.length} overdue task{displayTasks.length !== 1 ? "s" : ""}
                </span>
              )}
            </div>

            {/* ── Active search banner ── */}
            {searchQuery && (
              <div style={s.searchBanner}>
                <span>🔍</span>
                {searchLoading
                  ? <span>Searching for <strong>"{searchQuery}"</strong>…</span>
                  : <span>
                      Results for <strong>"{searchQuery}"</strong>
                      {searchResults !== null && (
                        <> — <strong>{displayTasks.length}</strong> task{displayTasks.length !== 1 ? "s" : ""} found</>
                      )}
                    </span>
                }
                <button style={s.searchBannerClear} onClick={handleClearSearch}>
                  ✕ Clear search
                </button>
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

            {searchLoading ? (
              <div style={s.loading}>Searching…</div>
            ) : (
              <div style={s.board}>
                {COLUMNS.map(col => (
                  <Column
                    key={col.key}
                    col={col}
                    tasks={colTasks[col.key]}
                    onEdit={openEdit}
                    onDelete={deleteTask}
                    searchQuery={searchQuery}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {isOpen && (
        <TaskModal
          initial={modalTask || undefined}
          onSave={handleSave}
          onClose={closeModal}
        />
      )}
    </div>
  );
}