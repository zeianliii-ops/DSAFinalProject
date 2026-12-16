import { useEffect, useMemo, useState } from "react";
import {
  CarFront,
  LayoutDashboard,
  ParkingSquare,
  CalendarDays,
  CreditCard,
  Users,
  LogOut,
  Search,
  Plus,
  ArrowUpRight,
  MapPin,
  CheckCircle2,
  CircleAlert,
  Menu,
  ChevronRight,
  UserRound,
  ShieldCheck,
  ClipboardList,
  RefreshCw,
  Trash2,
  Pencil,
  Wallet,
  Sparkles,
  CircleHelp,
  Check,
  X,
  Archive,
  RotateCcw,
  History,
  Bell,
  Moon,
  Sun,
  Activity,
} from "lucide-react";
import "./App.css";

const API = "http://localhost:5000/api";
const today = new Date().toLocaleDateString("en-CA");

const money = (value) =>
  `₱${Number(value || 0).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const reference = (id) => `PE-${String(id).padStart(5, "0")}`;

async function request(path, user, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(user ? { "x-user-id": String(user.user_id) } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark">
        <CarFront size={23} strokeWidth={2.5} />
      </div>
      <div>
        <div className="brand-name">
          ParkEase<span>.</span>
        </div>
        <div className="brand-sub">PARKING, SIMPLIFIED</div>
      </div>
    </div>
  );
}

function Auth({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");

    try {
      if (mode === "register") {
        await request("/register", null, {
          method: "POST",
          body: JSON.stringify(form),
        });

        setForm({
          first_name: "",
          last_name: "",
          email: form.email,
          password: "",
        });
        setMode("login");
        setSuccess("Account created. Please sign in.");
      } else {
        const data = await request("/login", null, {
          method: "POST",
          body: JSON.stringify(form),
        });

        onLogin(data.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-art">
        <div className="auth-art-top">
          <Brand />
        </div>

        <div className="art-copy">
          <div className="eyebrow light">
            <Sparkles size={14} /> SMART PARKING EXPERIENCE
          </div>

          <h1>
            Your space.
            <br />
            <em>Your time.</em>
            <br />
            Your way.
          </h1>

          <p>
            Skip the circling. Secure your parking spot before you arrive and
            make every journey smoother.
          </p>

          <div className="art-points">
            <span>
              <CheckCircle2 size={17} /> Easy reservations
            </span>
            <span>
              <CheckCircle2 size={17} /> Real-time slot status
            </span>
            <span>
              <CheckCircle2 size={17} /> Simple check-in
            </span>
          </div>
        </div>

        <div className="parking-illustration">
          <div className="road-line"></div>
          <div className="parking-sign">P</div>
          <div className="mini-car">
            <CarFront size={42} />
          </div>
          <div className="glow-orb"></div>
        </div>

        <div className="auth-footer">
          © 2026 ParkEase · Parking made effortless
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-mobile-brand">
          <Brand />
        </div>

        <div className="auth-card">
          <div className="auth-welcome">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </div>

          <p className="muted">
            {mode === "login"
              ? "Enter your details to access your workspace."
              : "Join ParkEase and reserve your spot with ease."}
          </p>

          <div className="auth-tabs">
            <button
              className={mode === "login" ? "active" : ""}
              onClick={() => {
                setMode("login");
                setError("");
                setSuccess("");
              }}
            >
              Sign in
            </button>

            <button
              className={mode === "register" ? "active" : ""}
              onClick={() => {
                setMode("register");
                setError("");
                setSuccess("");
              }}
            >
              Create account
            </button>
          </div>

          <form onSubmit={submit} className="form-stack">
            {mode === "register" && (
              <div className="two-fields">
                <label>
                  First name
                  <input
                    name="first_name"
                    value={form.first_name}
                    onChange={change}
                    required
                    placeholder="Your first name"
                  />
                </label>

                <label>
                  Last name
                  <input
                    name="last_name"
                    value={form.last_name}
                    onChange={change}
                    required
                    placeholder="Your last name"
                  />
                </label>
              </div>
            )}

            <label>
              Email address
              <div className="input-icon">
                <UserRound size={17} />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={change}
                  required
                  placeholder="you@example.com"
                />
              </div>
            </label>

            <label>
              Password
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={change}
                required
                minLength={mode === "register" ? 8 : 1}
                placeholder="Enter your password"
              />
            </label>

            {success && (
              <div className="success-box">
                <CheckCircle2 size={16} />
                {success}
              </div>
            )}

            {error && (
              <div className="error-box">
                <CircleAlert size={16} />
                {error}
              </div>
            )}

            <button className="primary-btn full" disabled={busy}>
              {busy
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in to ParkEase"
                  : "Create account"}
              <ChevronRight size={18} />
            </button>
          </form>

          <div className="auth-note">
            <ShieldCheck size={15} />
            Your account information is protected.
          </div>
        </div>
      </div>
    </div>
  );
}

function Status({ value }) {
  const status = String(value || "Unknown").toLowerCase();

  return (
    <span className={`status status-${status}`}>
      <i></i>
      {value || "Unknown"}
    </span>
  );
}

function Empty({ icon: Icon = ClipboardList, title, text }) {
  return (
    <div className="empty-state">
      <div>
        <Icon size={24} />
      </div>
      <b>{title}</b>
      <p>{text}</p>
    </div>
  );
}

function StatCard({ label, value, note, icon: Icon, tone = "blue" }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className={`stat-icon ${tone}`}>
          <Icon size={19} />
        </div>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("parkease_user")) || null;
    } catch {
      return null;
    }
  });

  const [page, setPage] = useState("Overview");
  const [slots, setSlots] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [archivedReservations, setArchivedReservations] = useState([]);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [paymentHistoryArchive, setPaymentHistoryArchive] = useState([]);
  const [stats, setStats] = useState(null);
  const [activityLogs, setActivityLogs] = useState([]);
  const [revenueAnalytics, setRevenueAnalytics] = useState({
    period: "week",
    rows: [],
  });
  const [revenuePeriod, setRevenuePeriod] = useState("week");

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("parkease_theme") === "dark",
  );
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [apiHealth, setApiHealth] = useState({
    status: "checking",
    database: "checking",
    schema_ready: false,
    missing: [],
  });
  const [simulationPlaying, setSimulationPlaying] = useState(true);
  const [simulationSpeed, setSimulationSpeed] = useState("slow");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [reservationSearchInput, setReservationSearchInput] = useState("");
  const [reservationSearchTerm, setReservationSearchTerm] = useState("");

  const [reserveSlot, setReserveSlot] = useState(null);
  const [selectedMapSlotId, setSelectedMapSlotId] = useState(null);
  const [reserveForm, setReserveForm] = useState({
    reservation_date: today,
    reservation_time: "10:00",
    duration_hours: 1,
  });

  const [slotForm, setSlotForm] = useState({
    slot_number: "",
    location: "Ground Floor",
    slot_type: "Regular",
  });

  const [payReservation, setPayReservation] = useState(null);
  const [editReservation, setEditReservation] = useState(null);
  const [editForm, setEditForm] = useState({
    reservation_date: "",
    reservation_time: "",
    duration_hours: 1,
  });

  const role = user?.role || "user";
  const isAdmin = role === "admin";
  const isStaff = role === "admin" || role === "attendant";

  const nav = useMemo(() => {
    if (role === "admin") {
      return [
        ["Overview", LayoutDashboard],
        ["Parking slots", ParkingSquare],
        ["Reservations", CalendarDays],
        ["Archived reservations", Archive],
        ["Payment history archive", History],
        ["Users", Users],
        ["Payments", CreditCard],
      ];
    }

    if (role === "attendant") {
      return [
        ["Overview", LayoutDashboard],
        ["Parking slots", ParkingSquare],
        ["Reservations", CalendarDays],
      ];
    }

    return [
      ["Overview", LayoutDashboard],
      ["Find parking", ParkingSquare],
      ["My reservations", CalendarDays],
    ];
  }, [role]);

  function flash(message, isError = false) {
    setNotice(isError ? "" : message);
    setError(isError ? message : "");

    window.clearTimeout(flash.timer);
    flash.timer = window.setTimeout(() => {
      setNotice("");
      setError("");
    }, 4500);
  }

  async function loadAll() {
    if (!user) return;

    setLoading(true);

    const healthCheck = request("/health", null)
      .then((health) => setApiHealth(health))
      .catch(() =>
        setApiHealth({
          status: "offline",
          database: "disconnected",
          schema_ready: false,
          missing: [],
        }),
      );

    try {
      const [slotData, reservationData, dashboardData] = await Promise.all([
        request("/slots", user),
        request("/reservations", user),
        request("/dashboard", user),
      ]);

      setSlots(Array.isArray(slotData) ? slotData : []);
      setReservations(Array.isArray(reservationData) ? reservationData : []);
      setStats(dashboardData);

      if (isAdmin) {
        const [userData, paymentData, archivedData, historyData] =
          await Promise.all([
            request("/users", user),
            request("/payments", user),
            request("/reservations?archived=1", user),
            request("/payment-history-archive", user),
          ]);

        setUsers(Array.isArray(userData) ? userData : []);
        setPayments(Array.isArray(paymentData) ? paymentData : []);
        setArchivedReservations(
          Array.isArray(archivedData) ? archivedData : [],
        );
        setPaymentHistoryArchive(Array.isArray(historyData) ? historyData : []);
        const [activityData, revenueData] = await Promise.all([
          request("/activity-logs", user),
          request(`/revenue-analytics?period=${revenuePeriod}`, user),
        ]);
        setActivityLogs(Array.isArray(activityData) ? activityData : []);
        setRevenueAnalytics(revenueData || { period: revenuePeriod, rows: [] });
      } else if (role === "attendant") {
        const activityData = await request("/activity-logs", user);
        setActivityLogs(Array.isArray(activityData) ? activityData : []);
        setRevenueAnalytics({ period: "week", rows: [] });
      } else {
        setArchivedReservations([]);
        setPaymentHistoryArchive([]);
        if (role === "user") setActivityLogs([]);
        setRevenueAnalytics({ period: "week", rows: [] });
      }
      await healthCheck;
    } catch (err) {
      flash(err.message, true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!user) return undefined;

    loadAll();
    const refreshTimer = window.setInterval(() => {
      loadAll();
    }, 30000);

    return () => window.clearInterval(refreshTimer);
  }, [user]);

  useEffect(() => {
    localStorage.setItem("parkease_theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  function login(account) {
    localStorage.setItem("parkease_user", JSON.stringify(account));
    setUser(account);
    setPage("Overview");
  }

  function logout() {
    setShowLogoutModal(true);
  }

  function confirmLogout() {
    setShowLogoutModal(false);
    localStorage.removeItem("parkease_user");
    setUser(null);
    setPage("Overview");
    setReservations([]);
    setArchivedReservations([]);
    setSlots([]);
  }

  function navigate(nextPage) {
    if (
      nextPage === "Archived reservations" ||
      nextPage === "Payment history archive"
    ) {
      if (!isAdmin) return;
    }

    setPage(nextPage);
    setMobileOpen(false);
    setNotificationsOpen(false);
    setSearch("");
    setFilter("All");
    setReservationSearchInput("");
    setReservationSearchTerm("");
  }

  async function action(path, method, body, successMessage) {
    try {
      await request(path, user, {
        method,
        body: body ? JSON.stringify(body) : undefined,
      });

      flash(successMessage);
      await loadAll();
    } catch (err) {
      flash(err.message, true);
    }
  }

  async function createReservation(e) {
    e.preventDefault();

    if (!reserveSlot) return;

    try {
      const result = await request("/reservations", user, {
        method: "POST",
        body: JSON.stringify({
          ...reserveForm,
          slot_id: reserveSlot.slot_id,
        }),
      });

      setReserveSlot(null);
      setPayReservation(result.reservation_id);
      await loadAll();
    } catch (err) {
      flash(err.message, true);
    }
  }

  async function payNow(e) {
    e.preventDefault();

    try {
      await request("/payments", user, {
        method: "POST",
        body: JSON.stringify({
          reservation_id: payReservation,
          payment_method: e.target.payment_method.value,
        }),
      });

      setPayReservation(null);
      flash("Demo payment recorded successfully.");
      await loadAll();
    } catch (err) {
      flash(err.message, true);
    }
  }

  async function updateReservation(e) {
    e.preventDefault();

    if (!editReservation) return;

    try {
      await request(`/reservations/${editReservation.reservation_id}`, user, {
        method: "PUT",
        body: JSON.stringify(editForm),
      });

      setEditReservation(null);
      flash("Reservation updated successfully.");
      await loadAll();
    } catch (err) {
      flash(err.message, true);
    }
  }

  async function restoreReservation(reservation) {
    const ref = reference(reservation.reservation_id);

    if (!window.confirm(`Restore ${ref} to active reservations?`)) return;

    await action(
      `/reservations/${reservation.reservation_id}/restore`,
      "PATCH",
      null,
      "Reservation restored successfully.",
    );
  }

  async function permanentlyDeleteReservation(reservation) {
    const ref = reference(reservation.reservation_id);

    const confirmed = window.confirm(
      `Permanently delete ${ref}?\n\nThis removes the archived reservation. Its payment history will be preserved in the payment history archive. This action cannot be undone.`,
    );

    if (!confirmed) return;

    await action(
      `/reservations/${reservation.reservation_id}/permanent`,
      "DELETE",
      null,
      "Reservation permanently deleted. Payment history was preserved.",
    );
  }

  async function deleteActiveReservation(reservation) {
    const ref = reference(reservation.reservation_id);
    const paid = Boolean(reservation.has_payment);

    const message = paid
      ? `${ref} has a payment record. It will be archived instead of permanently deleted. Continue?`
      : `Permanently delete unpaid reservation ${ref}? This cannot be undone.`;

    if (!window.confirm(message)) return;

    await action(
      `/reservations/${reservation.reservation_id}`,
      "DELETE",
      null,
      paid
        ? "Paid reservation archived successfully."
        : "Reservation deleted successfully.",
    );
  }

  const filteredSlots = slots.filter((slot) => {
    const details =
      `${slot.slot_number} ${slot.location} ${slot.slot_type}`.toLowerCase();

    const matchesSearch = details.includes(search.toLowerCase());
    const matchesFilter = filter === "All" || slot.status === filter;

    return matchesSearch && matchesFilter;
  });

  function filterReservationList(list) {
    const term = reservationSearchTerm.trim().toLowerCase();

    if (!term) return list;

    return list.filter((r) => {
      const details = [
        reference(r.reservation_id),
        r.reservation_id,
        r.slot_number,
        r.first_name,
        r.last_name,
        r.email,
        r.status,
        r.reservation_date,
        r.reservation_time,
        r.payment_status,
        r.payment_method,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return details.includes(term);
    });
  }

  const filteredReservations = filterReservationList(reservations);
  const filteredArchivedReservations =
    filterReservationList(archivedReservations);

  const filteredUsers = users.filter((u) =>
    `${u.first_name} ${u.last_name} ${u.email}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const filteredPayments = payments.filter((p) =>
    `${p.payment_id} ${p.first_name} ${p.last_name} ${p.slot_number} ${p.payment_method} ${p.payment_status}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const greeting =
    new Date().getHours() < 12
      ? "Good morning"
      : new Date().getHours() < 18
        ? "Good afternoon"
        : "Good evening";

  if (!user) return <Auth onLogin={login} />;

  return (
    <div className={`app-shell ${darkMode ? "dark-mode" : ""}`}>
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="side-brand">
          <Brand />
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav>
          {nav.map(([name, Icon]) => (
            <button
              key={name}
              className={`nav-item ${page === name ? "selected" : ""}`}
              onClick={() => navigate(name)}
            >
              <Icon size={19} />
              <span>{name}</span>
              {page === name && (
                <ChevronRight size={16} className="nav-arrow" />
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <CircleHelp size={18} />
            </div>
            <b>Need a hand?</b>
            <p>ParkEase support is here to help you.</p>
            <span>
              Help center <ArrowUpRight size={13} />
            </span>
          </div>

          <div className="profile-mini">
            <div className="avatar">
              {user.first_name?.[0]}
              {user.last_name?.[0]}
            </div>

            <div className="profile-info">
              <b>
                {user.first_name} {user.last_name}
              </b>
              <small>{role}</small>
            </div>

            <button title="Sign out" onClick={logout}>
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="mobile-scrim"
          onClick={() => setMobileOpen(false)}
        ></div>
      )}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)}>
            <Menu />
          </button>

          <div className="breadcrumb">
            Workspace <ChevronRight size={14} /> <b>{page}</b>
          </div>

          <div className="top-actions">
            <div className="top-date">
              <CalendarDays size={15} />
              {new Date().toLocaleDateString("en-PH", {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </div>

            <div
              className={`connection-pill ${apiHealth.status === "ok" ? "connected" : apiHealth.status === "warning" ? "warning" : apiHealth.status === "offline" ? "offline" : "checking"}`}
              title={
                apiHealth.missing?.length
                  ? `Missing database items: ${apiHealth.missing.join(", ")}`
                  : apiHealth.status === "ok"
                    ? "Backend and database are ready"
                    : "Checking backend and database"
              }
              role="status"
            >
              <span className="connection-indicator"></span>
              {apiHealth.status === "ok"
                ? "System online"
                : apiHealth.status === "warning"
                  ? "Database setup needed"
                  : apiHealth.status === "offline"
                    ? "System offline"
                    : "Checking system"}
            </div>

            <button
              className="icon-btn theme-toggle"
              onClick={() => setDarkMode((current) => !current)}
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              aria-label={
                darkMode ? "Switch to light mode" : "Switch to dark mode"
              }
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <div className="notification-wrap">
              <button
                className="icon-btn notification-trigger"
                onClick={() => setNotificationsOpen((open) => !open)}
                title="Notifications"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
              >
                <Bell size={17} />
                {reservations.some((item) => item.status === "Pending") && (
                  <i className="notification-dot"></i>
                )}
              </button>

              {notificationsOpen && (
                <div className="notification-panel">
                  <div className="notification-heading">
                    <div>
                      <b>Notifications</b>
                      <small>Recent reservation activity</small>
                    </div>
                    <button
                      className="notification-close"
                      onClick={() => setNotificationsOpen(false)}
                      aria-label="Close notifications"
                    >
                      <X size={15} />
                    </button>
                  </div>

                  {reservations.length === 0 ? (
                    <div className="notification-empty">
                      <Bell size={20} />
                      <span>You're all caught up.</span>
                    </div>
                  ) : (
                    reservations.slice(0, 4).map((item) => (
                      <button
                        className="notification-item"
                        key={item.reservation_id}
                        onClick={() => {
                          navigate(
                            role === "user"
                              ? "My reservations"
                              : "Reservations",
                          );
                          setNotificationsOpen(false);
                        }}
                      >
                        <span
                          className={`notification-icon ${String(item.status).toLowerCase()}`}
                        >
                          <CalendarDays size={15} />
                        </span>
                        <span className="notification-copy">
                          <b>
                            {reference(item.reservation_id)} ·{" "}
                            {item.slot_number}
                          </b>
                          <small>{item.status} reservation</small>
                        </span>
                        <ChevronRight size={15} />
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <button
              className="icon-btn"
              onClick={loadAll}
              title="Refresh"
              disabled={loading}
            >
              <RefreshCw size={17} className={loading ? "spin-icon" : ""} />
            </button>

            <div className="top-avatar">{user.first_name?.[0]}</div>
          </div>
        </header>

        <div className="content page-enter">
          {(notice || error) && (
            <div className={`toast ${error ? "toast-error" : ""}`}>
              <span>{error || notice}</span>
              <button
                onClick={() => {
                  setNotice("");
                  setError("");
                }}
              >
                <X size={16} />
              </button>
            </div>
          )}

          <div className="page-heading">
            <div>
              <div className="eyebrow">{role.toUpperCase()} WORKSPACE</div>

              <h1>
                {page === "Overview"
                  ? `${greeting}, ${user.first_name}.`
                  : page}
              </h1>

              <p>
                {page === "Overview"
                  ? "Here's what's happening with your parking space today."
                  : page === "Find parking"
                    ? "Choose a spot that works for your schedule."
                    : page === "Parking slots"
                      ? "Manage and monitor every parking space."
                      : page === "Archived reservations"
                        ? "Review, restore, or permanently delete archived bookings."
                        : page === "Payment history archive"
                          ? "Review preserved transaction records."
                          : page === "Users"
                            ? "Manage ParkEase accounts and access roles."
                            : page === "Payments"
                              ? "Review recorded payments and transactions."
                              : "Keep track of bookings and reservation status."}
              </p>
            </div>

            <div className="heading-actions">
              <button className="soft-btn" onClick={loadAll}>
                <RefreshCw size={16} /> Refresh
              </button>

              {isAdmin && page === "Parking slots" && (
                <button
                  className="primary-btn"
                  onClick={() =>
                    document
                      .getElementById("add-slot")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  <Plus size={17} /> Add slot
                </button>
              )}
            </div>
          </div>

          {/* DASHBOARD */}
          {page === "Overview" && (
            <>
              <div className="welcome-banner">
                <div className="welcome-copy">
                  <div className="banner-tag">
                    <Sparkles size={13} /> PARK SMARTER
                  </div>

                  <h2>
                    A better parking day
                    <br />
                    starts right here.
                  </h2>

                  <p>
                    Find your space, plan your arrival, and leave the parking
                    stress behind.
                  </p>

                  {role === "user" && (
                    <button
                      className="banner-btn"
                      onClick={() => navigate("Find parking")}
                    >
                      Find a parking spot <ArrowUpRight size={16} />
                    </button>
                  )}
                </div>

                <div className="banner-art">
                  <div className="banner-circle circle-one"></div>
                  <div className="banner-circle circle-two"></div>
                  <div className="banner-p">
                    <span>P</span>
                    <small>PARKING</small>
                  </div>
                  <div className="banner-car">
                    <CarFront size={72} />
                  </div>
                  <div className="banner-road"></div>
                </div>
              </div>

              <div className="section-title-row">
                <div>
                  <h3>At a glance</h3>
                  <p>Your parking overview</p>
                </div>
                <span className="live-pill">
                  <i></i> Live overview
                </span>
              </div>

              <div className="stats-grid">
                <StatCard
                  label="Total parking slots"
                  value={stats?.slots?.total ?? "—"}
                  note="Across all parking areas"
                  icon={ParkingSquare}
                />

                <StatCard
                  label="Available spaces"
                  value={stats?.slots?.available ?? "—"}
                  note="Ready for reservation"
                  icon={CheckCircle2}
                  tone="green"
                />

                <StatCard
                  label="Active reservations"
                  value={
                    Number(stats?.reservations?.pending || 0) +
                    Number(stats?.reservations?.confirmed || 0)
                  }
                  note="Pending and confirmed"
                  icon={CalendarDays}
                  tone="purple"
                />

                <StatCard
                  label={isAdmin ? "Recorded revenue" : "Occupied spaces"}
                  value={
                    isAdmin
                      ? money(stats?.revenue)
                      : (stats?.slots?.occupied ?? "—")
                  }
                  note={
                    isAdmin ? "From recorded demo payments" : "Currently in use"
                  }
                  icon={isAdmin ? Wallet : CarFront}
                  tone="orange"
                />
              </div>

              <div className="panel occupancy-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Parking occupancy</h3>
                    <p>Live distribution of parking slot statuses</p>
                  </div>
                  <div className="panel-icon">
                    <Activity />
                  </div>
                </div>
                {(() => {
                  const total = Number(stats?.slots?.total || 0);
                  const available = Number(stats?.slots?.available || 0);
                  const reserved = Number(stats?.slots?.reserved || 0);
                  const occupied = Number(stats?.slots?.occupied || 0);
                  const maintenance = Math.max(
                    0,
                    total - available - reserved - occupied,
                  );
                  const percent = (value) =>
                    total ? `${(value / total) * 100}%` : "0%";
                  return (
                    <>
                      <div
                        className="occupancy-track"
                        aria-label="Parking occupancy breakdown"
                      >
                        <span
                          className="occupancy-available"
                          style={{ width: percent(available) }}
                        ></span>
                        <span
                          className="occupancy-reserved"
                          style={{ width: percent(reserved) }}
                        ></span>
                        <span
                          className="occupancy-occupied"
                          style={{ width: percent(occupied) }}
                        ></span>
                        <span
                          className="occupancy-maintenance"
                          style={{ width: percent(maintenance) }}
                        ></span>
                      </div>
                      <div className="occupancy-legend">
                        <span>
                          <i className="legend-available"></i>Available{" "}
                          <b>{available}</b>
                        </span>
                        <span>
                          <i className="legend-reserved"></i>Reserved{" "}
                          <b>{reserved}</b>
                        </span>
                        <span>
                          <i className="legend-occupied"></i>Occupied{" "}
                          <b>{occupied}</b>
                        </span>
                        <span>
                          <i className="legend-maintenance"></i>Maintenance{" "}
                          <b>{maintenance}</b>
                        </span>
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="dashboard-lower">
                <div className="panel recent-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Recent reservations</h3>
                      <p>Latest activity in your workspace</p>
                    </div>

                    <button
                      className="text-btn"
                      onClick={() =>
                        navigate(
                          role === "user" ? "My reservations" : "Reservations",
                        )
                      }
                    >
                      View all <ArrowUpRight size={14} />
                    </button>
                  </div>

                  {reservations.length === 0 ? (
                    <Empty
                      icon={CalendarDays}
                      title="No reservations yet"
                      text="New reservations will appear here."
                    />
                  ) : (
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Parking slot</th>
                            {role !== "user" && <th>Customer</th>}
                            <th>Date & time</th>
                            <th>Status</th>
                          </tr>
                        </thead>

                        <tbody>
                          {reservations.slice(0, 5).map((r) => (
                            <tr key={r.reservation_id}>
                              <td>
                                <b className="slot-code">{r.slot_number}</b>
                                <small>{r.location}</small>
                              </td>

                              {role !== "user" && (
                                <td>
                                  {r.first_name} {r.last_name}
                                </td>
                              )}

                              <td>
                                {new Date(
                                  r.reservation_date,
                                ).toLocaleDateString("en-PH")}
                                <small>
                                  {String(r.reservation_time).slice(0, 5)}
                                </small>
                              </td>

                              <td>
                                <Status value={r.status} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="panel quick-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Quick actions</h3>
                      <p>Get things done faster</p>
                    </div>
                  </div>

                  {role === "user" ? (
                    <>
                      <button
                        className="quick-action"
                        onClick={() => navigate("Find parking")}
                      >
                        <div className="quick-icon">
                          <ParkingSquare />
                        </div>
                        <span>
                          <b>Find a parking slot</b>
                          <small>Browse available spaces</small>
                        </span>
                        <ChevronRight />
                      </button>

                      <button
                        className="quick-action"
                        onClick={() => navigate("My reservations")}
                      >
                        <div className="quick-icon violet">
                          <CalendarDays />
                        </div>
                        <span>
                          <b>My reservations</b>
                          <small>View your booking history</small>
                        </span>
                        <ChevronRight />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="quick-action"
                        onClick={() => navigate("Parking slots")}
                      >
                        <div className="quick-icon">
                          <ParkingSquare />
                        </div>
                        <span>
                          <b>Parking management</b>
                          <small>Check space availability</small>
                        </span>
                        <ChevronRight />
                      </button>

                      <button
                        className="quick-action"
                        onClick={() => navigate("Reservations")}
                      >
                        <div className="quick-icon violet">
                          <ClipboardList />
                        </div>
                        <span>
                          <b>Review reservations</b>
                          <small>Manage booking requests</small>
                        </span>
                        <ChevronRight />
                      </button>
                    </>
                  )}

                  <div className="tip-box">
                    <Sparkles size={16} />
                    <span>
                      <b>ParkEase tip</b>
                      <small>
                        Reserve ahead of time to make your arrival smoother.
                      </small>
                    </span>
                  </div>
                </div>
              </div>

              {isAdmin && (
                <div className="dashboard-insights-grid">
                  <section className="panel revenue-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Revenue analytics</h3>
                        <p>Paid transactions over time</p>
                      </div>
                      <select
                        className="analytics-period"
                        value={revenuePeriod}
                        onChange={async (e) => {
                          const nextPeriod = e.target.value;
                          setRevenuePeriod(nextPeriod);
                          try {
                            const data = await request(
                              `/revenue-analytics?period=${nextPeriod}`,
                              user,
                            );
                            setRevenueAnalytics(
                              data || { period: nextPeriod, rows: [] },
                            );
                          } catch (err) {
                            flash(err.message, true);
                          }
                        }}
                        aria-label="Revenue chart period"
                      >
                        <option value="week">Last 7 days</option>
                        <option value="month">Last 30 days</option>
                        <option value="year">Last 12 months</option>
                      </select>
                    </div>
                    {(() => {
                      const rows = revenueAnalytics?.rows || [];
                      const maxRevenue = Math.max(
                        1,
                        ...rows.map((item) => Number(item.revenue || 0)),
                      );
                      return rows.length ? (
                        <div
                          className={`revenue-chart revenue-${revenuePeriod}`}
                        >
                          {rows.map((item, index) => (
                            <div
                              className="revenue-column"
                              key={`${item.bucket}-${index}`}
                              title={`${item.label}: ${money(item.revenue)}`}
                            >
                              <div className="revenue-bar-track">
                                <div
                                  className="revenue-bar"
                                  style={{
                                    height: `${Math.max(4, (Number(item.revenue || 0) / maxRevenue) * 100)}%`,
                                  }}
                                ></div>
                              </div>
                              <b>{money(item.revenue)}</b>
                              <small>{item.label}</small>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <Empty
                          icon={Wallet}
                          title="No revenue data yet"
                          text="Paid transactions will appear in this chart."
                        />
                      );
                    })()}
                  </section>

                  <section className="panel activity-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Recent system activities</h3>
                        <p>Latest actions across your workspace</p>
                      </div>
                      <div className="panel-icon">
                        <Activity />
                      </div>
                    </div>
                    {activityLogs.length ? (
                      <div className="activity-list">
                        {activityLogs.slice(0, 6).map((item) => (
                          <div className="activity-row" key={item.log_id}>
                            <span className="activity-marker">
                              <Activity size={14} />
                            </span>
                            <div className="activity-copy">
                              <b>{item.action}</b>
                              <p>{item.description}</p>
                              <small>
                                {item.actor_name} · {item.actor_role} ·{" "}
                                {new Date(item.created_at).toLocaleString(
                                  "en-PH",
                                )}
                              </small>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <Empty
                        icon={Activity}
                        title="No activity recorded"
                        text="System actions will appear here as they happen."
                      />
                    )}
                  </section>
                </div>
              )}

              {role === "attendant" && (
                <section className="panel activity-panel attendant-activity-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Recent system activities</h3>
                      <p>Latest actions across your workspace</p>
                    </div>
                    <div className="panel-icon">
                      <Activity />
                    </div>
                  </div>
                  {activityLogs.length ? (
                    <div className="activity-list">
                      {activityLogs.slice(0, 6).map((item) => (
                        <div className="activity-row" key={item.log_id}>
                          <span className="activity-marker">
                            <Activity size={14} />
                          </span>
                          <div className="activity-copy">
                            <b>{item.action}</b>
                            <p>{item.description}</p>
                            <small>
                              {item.actor_name} · {item.actor_role} ·{" "}
                              {new Date(item.created_at).toLocaleString(
                                "en-PH",
                              )}
                            </small>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Empty
                      icon={Activity}
                      title="No activity recorded"
                      text="System actions will appear here as they happen."
                    />
                  )}
                </section>
              )}
            </>
          )}

          {/* PARKING SLOTS */}
          {(page === "Find parking" || page === "Parking slots") && (
            <>
              {isAdmin && (
                <div className="panel add-slot-panel" id="add-slot">
                  <div className="panel-heading">
                    <div>
                      <h3>Add a parking slot</h3>
                      <p>Expand your parking inventory</p>
                    </div>
                    <div className="panel-icon">
                      <Plus />
                    </div>
                  </div>

                  <form
                    className="slot-add-form"
                    onSubmit={async (e) => {
                      e.preventDefault();

                      try {
                        await request("/slots", user, {
                          method: "POST",
                          body: JSON.stringify(slotForm),
                        });

                        setSlotForm({
                          slot_number: "",
                          location: "Ground Floor",
                          slot_type: "Regular",
                        });

                        flash("New parking slot added.");
                        await loadAll();
                      } catch (err) {
                        flash(err.message, true);
                      }
                    }}
                  >
                    <label>
                      Slot number
                      <input
                        required
                        placeholder="e.g. C-01"
                        value={slotForm.slot_number}
                        onChange={(e) =>
                          setSlotForm({
                            ...slotForm,
                            slot_number: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Location
                      <select
                        value={slotForm.location}
                        onChange={(e) =>
                          setSlotForm({ ...slotForm, location: e.target.value })
                        }
                      >
                        <option>Ground Floor</option>
                        <option>Second Floor</option>
                        <option>Rooftop</option>
                      </select>
                    </label>

                    <label>
                      Slot type
                      <select
                        value={slotForm.slot_type}
                        onChange={(e) =>
                          setSlotForm({
                            ...slotForm,
                            slot_type: e.target.value,
                          })
                        }
                      >
                        <option>Regular</option>
                        <option>PWD</option>
                        <option>VIP</option>
                        <option>Motorcycle</option>
                      </select>
                    </label>

                    <button className="primary-btn" type="submit">
                      <Plus size={16} /> Add slot
                    </button>
                  </form>
                </div>
              )}

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>
                      {page === "Find parking"
                        ? "Choose your parking space"
                        : "Parking inventory"}
                    </h3>
                    <p>{filteredSlots.length} spaces shown</p>
                  </div>

                  <div className="availability-legend">
                    <span>
                      <i className="dot available"></i>Available
                    </span>
                    <span>
                      <i className="dot reserved"></i>Reserved
                    </span>
                    <span>
                      <i className="dot occupied"></i>Occupied
                    </span>
                    <span>
                      <i className="dot maintenance"></i>Maintenance
                    </span>
                  </div>
                </div>

                <section
                  className="motion-demo"
                  aria-label="Interactive parking animation preview"
                >
                  <div className="motion-demo-heading">
                    <div>
                      <span className="eyebrow">INTERACTIVE PREVIEW</span>
                      <h4>Parking flow simulation</h4>
                      <p>
                        Watch a vehicle move through the driveway. You can pause
                        it or change its speed.
                      </p>
                    </div>
                    <div className="motion-controls">
                      <label className="motion-speed-control">
                        <span>Speed</span>
                        <select
                          value={simulationSpeed}
                          onChange={(e) => setSimulationSpeed(e.target.value)}
                          aria-label="Animation speed"
                        >
                          <option value="slow">Slow motion</option>
                          <option value="normal">Normal</option>
                          <option value="fast">Fast</option>
                        </select>
                      </label>
                      <button
                        type="button"
                        className="motion-toggle"
                        onClick={() =>
                          setSimulationPlaying((playing) => !playing)
                        }
                        aria-pressed={simulationPlaying}
                      >
                        {simulationPlaying ? (
                          <>
                            <span className="motion-pause-icon">Ⅱ</span> Pause
                          </>
                        ) : (
                          <>
                            <span className="motion-play-icon">▶</span> Play
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <div
                    className={`motion-scene ${simulationPlaying ? "is-playing" : "is-paused"} speed-${simulationSpeed}`}
                  >
                    <div className="motion-building building-left">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                    <div className="motion-building building-right">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                    <div className="motion-entry-sign">
                      <b>P</b>
                      <small>ENTRY</small>
                    </div>
                    <div className="motion-road">
                      <div className="motion-road-line"></div>
                      <div className="motion-car">
                        <CarFront size={42} strokeWidth={2.3} />
                      </div>
                      <div className="motion-road-glow"></div>
                    </div>
                    <div className="motion-scene-caption">
                      <span>ENTRY GATE</span>
                      <span>DRIVEWAY</span>
                      <span>PARKING AREA</span>
                    </div>
                  </div>
                </section>

                <div className="toolbar">
                  <div className="search-box">
                    <Search size={17} />
                    <input
                      placeholder="Search slot, floor, or type..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>

                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option>All</option>
                    <option>Available</option>
                    <option>Reserved</option>
                    <option>Occupied</option>
                    <option>Maintenance</option>
                  </select>
                </div>

                {filteredSlots.length === 0 ? (
                  <Empty
                    icon={ParkingSquare}
                    title="No parking spaces found"
                    text="Try changing your search or filter."
                  />
                ) : (
                  <div className="parking-map">
                    {Object.entries(
                      filteredSlots.reduce((groups, slot) => {
                        const floor = slot.location || "Other Areas";
                        if (!groups[floor]) groups[floor] = [];
                        groups[floor].push(slot);
                        return groups;
                      }, {}),
                    ).map(([floor, floorSlots]) => (
                      <section className="parking-floor" key={floor}>
                        <div className="parking-floor-heading">
                          <div>
                            <div className="floor-label">
                              <MapPin size={15} /> PARKING AREA
                            </div>
                            <h4>{floor}</h4>
                          </div>
                          <div className="floor-availability">
                            <span className="available-count">
                              {
                                floorSlots.filter(
                                  (slot) => slot.status === "Available",
                                ).length
                              }
                            </span>
                            <span>available out of {floorSlots.length}</span>
                          </div>
                        </div>

                        <div className="parking-lane">
                          <span>DRIVEWAY</span>
                          <div className="lane-markings"></div>
                        </div>

                        <div
                          className="parking-layout"
                          aria-label={`${floor} interactive parking layout`}
                        >
                          <div className="parking-layout-topline">
                            <span>
                              <MapPin size={13} /> LIVE PARKING LAYOUT
                            </span>
                            <small>Select a space to view its status</small>
                          </div>

                          <div className="parking-layout-grid">
                            {floorSlots.map((slot, index) => {
                              const slotStatus = String(
                                slot.status || "Unknown",
                              ).toLowerCase();
                              const isSelected =
                                selectedMapSlotId === slot.slot_id;

                              return (
                                <button
                                  type="button"
                                  key={slot.slot_id}
                                  className={`parking-map-slot ${slotStatus} ${isSelected ? "selected" : ""}`}
                                  style={{
                                    animationDelay: `${Math.min(index * 35, 280)}ms`,
                                  }}
                                  onClick={() => {
                                    setSelectedMapSlotId(slot.slot_id);

                                    if (role === "user") {
                                      if (slot.status === "Available") {
                                        setReserveSlot(slot);
                                        setReserveForm({
                                          reservation_date: today,
                                          reservation_time: "10:00",
                                          duration_hours: 1,
                                        });
                                      } else {
                                        flash(
                                          `${slot.slot_number} is ${String(slot.status).toLowerCase()}. Please choose an available space.`,
                                          true,
                                        );
                                      }
                                    }
                                  }}
                                  aria-label={`${slot.slot_number}, ${slot.status}, ${slot.slot_type} parking space`}
                                  aria-pressed={isSelected}
                                  title={`${slot.slot_number} · ${slot.status}`}
                                >
                                  <span className="map-slot-number">
                                    {slot.slot_number}
                                  </span>
                                  <CarFront size={25} strokeWidth={2.1} />
                                  <span className="map-slot-status">
                                    {slot.status}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          <div className="parking-layout-driveway">
                            <span>DRIVEWAY</span>
                            <div className="driveway-dashes"></div>
                            <span>
                              <ArrowUpRight size={14} /> ENTRY / EXIT
                            </span>
                          </div>

                          {(() => {
                            const selectedSlot = floorSlots.find(
                              (slot) => slot.slot_id === selectedMapSlotId,
                            );
                            if (!selectedSlot) return null;

                            return (
                              <div className="map-selected-details">
                                <div className="map-selected-copy">
                                  <span className="map-selected-label">
                                    SELECTED PARKING SPACE
                                  </span>
                                  <b>{selectedSlot.slot_number}</b>
                                  <small>
                                    {selectedSlot.location} ·{" "}
                                    {selectedSlot.slot_type}
                                  </small>
                                </div>
                                <Status value={selectedSlot.status} />

                                {isStaff && (
                                  <div className="map-selected-actions">
                                    <label>
                                      Update status
                                      <select
                                        value={selectedSlot.status}
                                        onChange={(e) =>
                                          action(
                                            `/slots/${selectedSlot.slot_id}`,
                                            "PATCH",
                                            { status: e.target.value },
                                            "Parking status updated.",
                                          )
                                        }
                                      >
                                        <option>Available</option>
                                        <option>Reserved</option>
                                        <option>Occupied</option>
                                        <option>Maintenance</option>
                                      </select>
                                    </label>
                                    {isAdmin && (
                                      <button
                                        type="button"
                                        className="map-delete-slot"
                                        title={`Delete ${selectedSlot.slot_number}`}
                                        onClick={() => {
                                          if (
                                            window.confirm(
                                              `Delete ${selectedSlot.slot_number}?`,
                                            )
                                          ) {
                                            action(
                                              `/slots/${selectedSlot.slot_id}`,
                                              "DELETE",
                                              null,
                                              "Parking slot deleted.",
                                            );
                                            setSelectedMapSlotId(null);
                                          }
                                        }}
                                      >
                                        <Trash2 size={15} /> Delete
                                      </button>
                                    )}
                                  </div>
                                )}

                                {role === "user" && (
                                  <span className="map-user-hint">
                                    {selectedSlot.status === "Available"
                                      ? "This space is ready for reservation."
                                      : "This space cannot be reserved right now."}
                                  </span>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      </section>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ACTIVE RESERVATIONS */}
          {(page === "Reservations" || page === "My reservations") && (
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Reservation records</h3>
                  <p>{filteredReservations.length} reservation(s) found</p>
                </div>
                <div className="panel-icon">
                  <CalendarDays />
                </div>
              </div>

              <div className="toolbar reservation-toolbar">
                <div className="search-box">
                  <Search size={17} />
                  <input
                    placeholder="Search reference, customer, email, slot..."
                    value={reservationSearchInput}
                    onChange={(e) => setReservationSearchInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setReservationSearchTerm(reservationSearchInput);
                      }
                    }}
                  />
                </div>

                <button
                  type="button"
                  className="primary-btn reservation-search-button"
                  onClick={() =>
                    setReservationSearchTerm(reservationSearchInput)
                  }
                >
                  <Search size={16} /> Search
                </button>

                <button
                  type="button"
                  className="soft-btn reservation-clear-button"
                  onClick={() => {
                    setReservationSearchInput("");
                    setReservationSearchTerm("");
                  }}
                >
                  Clear
                </button>
              </div>

              {filteredReservations.length === 0 ? (
                <Empty
                  icon={CalendarDays}
                  title="No reservations found"
                  text="Try another search term or clear the search."
                />
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Reference</th>
                        <th>Customer</th>
                        <th>Parking slot</th>
                        <th>Schedule</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredReservations.map((r) => (
                        <tr key={r.reservation_id}>
                          <td>
                            <b className="ref-code">
                              {reference(r.reservation_id)}
                            </b>
                          </td>

                          <td>
                            {r.first_name} {r.last_name}
                            <small>{r.email}</small>
                          </td>

                          <td>
                            <b className="slot-code">{r.slot_number}</b>
                            <small>{r.location}</small>
                          </td>

                          <td>
                            {new Date(r.reservation_date).toLocaleDateString(
                              "en-PH",
                            )}
                            <small>
                              {String(r.reservation_time).slice(0, 5)} ·{" "}
                              {r.duration_hours} hr
                            </small>
                          </td>

                          <td>
                            <b>{money(r.amount)}</b>
                          </td>
                          <td>
                            <Status value={r.status} />
                          </td>

                          <td>
                            <div className="table-actions">
                              {isAdmin &&
                                ["Pending", "Confirmed"].includes(r.status) && (
                                  <button
                                    className="mini-action confirm"
                                    title="Edit reservation"
                                    onClick={() => {
                                      setEditReservation(r);
                                      setEditForm({
                                        reservation_date: String(
                                          r.reservation_date,
                                        ).slice(0, 10),
                                        reservation_time: String(
                                          r.reservation_time,
                                        ).slice(0, 5),
                                        duration_hours: Number(
                                          r.duration_hours,
                                        ),
                                      });
                                    }}
                                  >
                                    <Pencil size={13} /> Edit
                                  </button>
                                )}

                              {isAdmin && (
                                <button
                                  className="mini-action cancel"
                                  title={
                                    r.has_payment
                                      ? "Archive reservation"
                                      : "Delete reservation"
                                  }
                                  onClick={() => deleteActiveReservation(r)}
                                >
                                  {r.has_payment ? (
                                    <>
                                      <Archive size={13} /> Archive
                                    </>
                                  ) : (
                                    <>
                                      <Trash2 size={13} /> Delete
                                    </>
                                  )}
                                </button>
                              )}

                              {role === "user" && r.status === "Pending" && (
                                <button
                                  className="mini-action pay"
                                  onClick={() =>
                                    setPayReservation(r.reservation_id)
                                  }
                                >
                                  Pay
                                </button>
                              )}

                              {isStaff && r.status === "Pending" && (
                                <button
                                  className="mini-action confirm"
                                  onClick={() =>
                                    action(
                                      `/reservations/${r.reservation_id}/status`,
                                      "PATCH",
                                      { status: "Confirmed" },
                                      "Reservation confirmed.",
                                    )
                                  }
                                >
                                  Confirm
                                </button>
                              )}

                              {isStaff && r.status === "Confirmed" && (
                                <button
                                  className="mini-action confirm"
                                  onClick={() =>
                                    action(
                                      `/reservations/${r.reservation_id}/status`,
                                      "PATCH",
                                      { status: "Completed" },
                                      "Reservation completed.",
                                    )
                                  }
                                >
                                  Complete
                                </button>
                              )}

                              {["Pending", "Confirmed"].includes(r.status) && (
                                <button
                                  className="mini-action cancel"
                                  onClick={() => {
                                    if (
                                      window.confirm("Cancel this reservation?")
                                    ) {
                                      action(
                                        `/reservations/${r.reservation_id}/cancel`,
                                        "PATCH",
                                        null,
                                        "Reservation cancelled.",
                                      );
                                    }
                                  }}
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ARCHIVED RESERVATIONS - ADMIN ONLY */}
          {page === "Archived reservations" && isAdmin && (
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Archived reservations</h3>
                  <p>
                    {filteredArchivedReservations.length} archived
                    reservation(s)
                  </p>
                </div>
                <div className="panel-icon">
                  <Archive />
                </div>
              </div>

              <div className="archive-notice">
                <Archive size={17} />
                <span>
                  Archived paid reservations are hidden from active records.
                  Restoring a reservation returns it to the active list.
                </span>
              </div>

              <div className="toolbar reservation-toolbar">
                <div className="search-box">
                  <Search size={17} />
                  <input
                    placeholder="Search archived reference, customer, email, slot..."
                    value={reservationSearchInput}
                    onChange={(e) => setReservationSearchInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setReservationSearchTerm(reservationSearchInput);
                      }
                    }}
                  />
                </div>

                <button
                  type="button"
                  className="primary-btn reservation-search-button"
                  onClick={() =>
                    setReservationSearchTerm(reservationSearchInput)
                  }
                >
                  <Search size={16} /> Search
                </button>

                <button
                  type="button"
                  className="soft-btn reservation-clear-button"
                  onClick={() => {
                    setReservationSearchInput("");
                    setReservationSearchTerm("");
                  }}
                >
                  Clear
                </button>
              </div>

              {filteredArchivedReservations.length === 0 ? (
                <Empty
                  icon={Archive}
                  title="No archived reservations"
                  text="Paid reservations that are archived will appear here."
                />
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Reference</th>
                        <th>Customer</th>
                        <th>Parking slot</th>
                        <th>Schedule</th>
                        <th>Amount</th>
                        <th>Payment</th>
                        <th>Archived date</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredArchivedReservations.map((r) => (
                        <tr key={r.reservation_id}>
                          <td>
                            <b className="ref-code">
                              {reference(r.reservation_id)}
                            </b>
                          </td>

                          <td>
                            {r.first_name} {r.last_name}
                            <small>{r.email}</small>
                          </td>

                          <td>
                            <b className="slot-code">{r.slot_number}</b>
                            <small>{r.location}</small>
                          </td>

                          <td>
                            {new Date(r.reservation_date).toLocaleDateString(
                              "en-PH",
                            )}
                            <small>
                              {String(r.reservation_time).slice(0, 5)}
                            </small>
                          </td>

                          <td>
                            <b>{money(r.amount)}</b>
                          </td>

                          <td>
                            <Status value={r.payment_status || "Paid"} />
                            <small>
                              {r.payment_method || "Payment recorded"}
                            </small>
                          </td>

                          <td>
                            {r.archived_at
                              ? new Date(r.archived_at).toLocaleDateString(
                                  "en-PH",
                                )
                              : "—"}
                          </td>

                          <td>
                            <div className="table-actions archive-actions">
                              <button
                                className="mini-action confirm"
                                onClick={() => restoreReservation(r)}
                              >
                                <RotateCcw size={13} /> Restore
                              </button>

                              <button
                                className="mini-action cancel"
                                onClick={() => permanentlyDeleteReservation(r)}
                              >
                                <Trash2 size={13} /> Delete forever
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* PRESERVED PAYMENT HISTORY */}
          {page === "Payment history archive" && isAdmin && (
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Preserved payment history</h3>
                  <p>{paymentHistoryArchive.length} preserved transaction(s)</p>
                </div>
                <div className="panel-icon">
                  <History />
                </div>
              </div>

              <div className="archive-notice">
                <ShieldCheck size={17} />
                <span>
                  These records are retained when an archived reservation is
                  permanently deleted. They are kept for transaction history.
                </span>
              </div>

              {paymentHistoryArchive.length === 0 ? (
                <Empty
                  icon={History}
                  title="No preserved payment records"
                  text="Preserved payment history will appear here."
                />
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Payment ID</th>
                        <th>Original reservation</th>
                        <th>Customer</th>
                        <th>Slot</th>
                        <th>Method</th>
                        <th>Payment date</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {paymentHistoryArchive.map((p) => (
                        <tr key={p.archive_id || p.payment_id}>
                          <td>#PAY-{p.payment_id}</td>
                          <td>
                            {p.reservation_id
                              ? reference(p.reservation_id)
                              : "Archived"}
                          </td>
                          <td>
                            {p.first_name || ""} {p.last_name || ""}
                            <small>{p.email}</small>
                          </td>
                          <td>{p.slot_number || "—"}</td>
                          <td>{p.payment_method || p.method || "—"}</td>
                          <td>
                            {p.paid_at || p.created_at
                              ? new Date(
                                  p.paid_at || p.created_at,
                                ).toLocaleDateString("en-PH")
                              : "—"}
                          </td>
                          <td>
                            <b>{money(p.amount)}</b>
                          </td>
                          <td>
                            <Status
                              value={p.payment_status || p.status || "Paid"}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* USERS */}
          {page === "Users" && isAdmin && (
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Registered users</h3>
                  <p>Manage accounts and access levels</p>
                </div>
                <div className="panel-icon">
                  <Users />
                </div>
              </div>

              <div className="toolbar">
                <div className="search-box">
                  <Search size={17} />
                  <input
                    placeholder="Search users..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              {filteredUsers.length === 0 ? (
                <Empty
                  icon={Users}
                  title="No users found"
                  text="Try another search term."
                />
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Joined</th>
                        <th>Change role</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredUsers.map((u) => (
                        <tr key={u.user_id}>
                          <td>
                            <b>
                              {u.first_name} {u.last_name}
                            </b>
                          </td>
                          <td>{u.email}</td>
                          <td>
                            <span className="role-pill">{u.role}</span>
                          </td>
                          <td>
                            {new Date(u.created_at).toLocaleDateString("en-PH")}
                          </td>
                          <td>
                            <select
                              value={u.role}
                              disabled={u.user_id === user.user_id}
                              onChange={(e) =>
                                action(
                                  `/users/${u.user_id}/role`,
                                  "PATCH",
                                  { role: e.target.value },
                                  "User role updated.",
                                )
                              }
                            >
                              <option value="user">User</option>
                              <option value="attendant">Attendant</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* PAYMENTS */}
          {page === "Payments" && isAdmin && (
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Payment records</h3>
                  <p>Recorded demo transactions</p>
                </div>
                <div className="panel-icon">
                  <Wallet />
                </div>
              </div>

              <div className="stats-grid compact-stats">
                <StatCard
                  label="Total transactions"
                  value={payments.length}
                  note="Recorded payments"
                  icon={CreditCard}
                />

                <StatCard
                  label="Total collected"
                  value={money(
                    payments.reduce((total, payment) => {
                      return total + Number(payment.amount || 0);
                    }, 0),
                  )}
                  note="Demo payment records"
                  icon={Wallet}
                  tone="green"
                />
              </div>

              <div className="toolbar">
                <div className="search-box">
                  <Search size={17} />
                  <input
                    placeholder="Search payment, customer, slot, method..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              {filteredPayments.length === 0 ? (
                <Empty
                  icon={CreditCard}
                  title="No payments found"
                  text="Recorded payments will appear here."
                />
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Payment ID</th>
                        <th>Customer</th>
                        <th>Slot</th>
                        <th>Method</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredPayments.map((p) => (
                        <tr key={p.payment_id}>
                          <td>#PAY-{p.payment_id}</td>
                          <td>
                            {p.first_name} {p.last_name}
                          </td>
                          <td>
                            <b className="slot-code">{p.slot_number}</b>
                          </td>
                          <td>{p.payment_method}</td>
                          <td>
                            {new Date(p.created_at).toLocaleDateString("en-PH")}
                          </td>
                          <td>
                            <b>{money(p.amount)}</b>
                          </td>
                          <td>
                            <Status value={p.payment_status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          <footer className="app-footer">
            <span>© 2026 ParkEase. Parking made simple.</span>
            <span>
              <i className="footer-dot"></i>
              Designed for a smoother arrival
            </span>
          </footer>
        </div>
      </main>

      {/* RESERVATION MODAL */}
      {reserveSlot && (
        <div className="modal-backdrop" onClick={() => setReserveSlot(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <span className="eyebrow">NEW RESERVATION</span>
                <h2>Reserve {reserveSlot.slot_number}</h2>
                <p>
                  {reserveSlot.location} · {reserveSlot.slot_type}
                </p>
              </div>

              <button className="icon-btn" onClick={() => setReserveSlot(null)}>
                <X />
              </button>
            </div>

            <form onSubmit={createReservation} className="form-stack">
              <label>
                Reservation date
                <input
                  type="date"
                  min={today}
                  required
                  value={reserveForm.reservation_date}
                  onChange={(e) =>
                    setReserveForm({
                      ...reserveForm,
                      reservation_date: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Arrival time
                <input
                  type="time"
                  required
                  value={reserveForm.reservation_time}
                  onChange={(e) =>
                    setReserveForm({
                      ...reserveForm,
                      reservation_time: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Duration
                <select
                  value={reserveForm.duration_hours}
                  onChange={(e) =>
                    setReserveForm({
                      ...reserveForm,
                      duration_hours: Number(e.target.value),
                    })
                  }
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                    <option key={n} value={n}>
                      {n} hour{n > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </label>

              <div className="price-summary">
                <span>Estimated total</span>
                <b>{money(reserveForm.duration_hours * 50)}</b>
              </div>

              <p className="fine-print">
                Rate: ₱50 per hour. You will be asked to record a demo payment
                after creating the reservation.
              </p>

              <button className="primary-btn full" type="submit">
                Continue to reservation <ChevronRight size={17} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT RESERVATION MODAL */}
      {editReservation && (
        <div
          className="modal-backdrop"
          onClick={() => setEditReservation(null)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <span className="eyebrow">EDIT RESERVATION</span>
                <h2>{reference(editReservation.reservation_id)}</h2>
                <p>Update the reservation schedule.</p>
              </div>

              <button
                className="icon-btn"
                onClick={() => setEditReservation(null)}
              >
                <X />
              </button>
            </div>

            <form onSubmit={updateReservation} className="form-stack">
              <label>
                Reservation date
                <input
                  type="date"
                  min={today}
                  required
                  value={editForm.reservation_date}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      reservation_date: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Reservation time
                <input
                  type="time"
                  required
                  value={editForm.reservation_time}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      reservation_time: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Duration
                <select
                  required
                  disabled={Boolean(editReservation.has_payment)}
                  value={editForm.duration_hours}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      duration_hours: Number(e.target.value),
                    })
                  }
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                    <option key={n} value={n}>
                      {n} hour{n > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </label>

              <div className="price-summary">
                <span>
                  {editReservation.has_payment
                    ? "Paid amount"
                    : "Updated total"}
                </span>
                <b>
                  {money(
                    editReservation.has_payment
                      ? editReservation.amount
                      : Number(editForm.duration_hours || 0) * 50,
                  )}
                </b>
              </div>

              <p className="fine-print">
                {editReservation.has_payment
                  ? "This reservation has a payment record. Its paid amount and duration are locked. You may update its date and time."
                  : "Rate: ₱50 per hour. The updated amount will be recalculated."}
              </p>

              <button className="primary-btn full" type="submit">
                <Check size={17} /> Update reservation
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SIGN OUT CONFIRMATION MODAL */}
      {showLogoutModal && (
        <div
          className="modal-backdrop logout-backdrop"
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            className="modal small-modal logout-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="logout-icon-wrap">
              <LogOut size={23} />
            </div>
            <div className="logout-copy">
              <span className="eyebrow">SIGN OUT</span>
              <h2 id="logout-modal-title">Are you sure?</h2>
              <p>Do you really want to sign out of your ParkEase account?</p>
            </div>
            <div className="logout-actions">
              <button
                type="button"
                className="logout-cancel"
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="logout-confirm"
                onClick={confirmLogout}
              >
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT MODAL */}
      {payReservation && (
        <div className="modal-backdrop" onClick={() => setPayReservation(null)}>
          <div
            className="modal small-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <div>
                <span className="eyebrow">DEMO CHECKOUT</span>
                <h2>Complete payment</h2>
                <p>Choose a payment method to record this transaction.</p>
              </div>

              <button
                className="icon-btn"
                onClick={() => setPayReservation(null)}
              >
                <X />
              </button>
            </div>

            <form onSubmit={payNow} className="form-stack">
              <label>
                Payment method
                <select name="payment_method" required>
                  <option>Cash</option>
                  <option>GCash</option>
                  <option>Card</option>
                </select>
              </label>

              <div className="demo-warning">
                <CircleAlert size={17} />
                This is a school-project demo only. No real payment will be
                charged.
              </div>

              <button className="primary-btn full" type="submit">
                Confirm demo payment <Check size={17} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
