/* ===========================================================
   GO BUS — SHARED SCRIPT
   Handles: fake auth/session, header state, toast, bookings store
   =========================================================== */

const GoBus = (() => {
  const SESSION_KEY = "gobus_session";
  const BOOKINGS_KEY = "gobus_bookings";

  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)); }
    catch (e) { return null; }
  }

  function setSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  const PENDING_KEY = "gobus_pending";

  function setPendingBooking(data) {
    localStorage.setItem(PENDING_KEY, JSON.stringify(data));
  }

  function getPendingBooking() {
    try { return JSON.parse(localStorage.getItem(PENDING_KEY)); }
    catch (e) { return null; }
  }

  function clearPendingBooking() {
    localStorage.removeItem(PENDING_KEY);
  }

  function formatINR(n) {
    return "₹" + Math.round(n).toLocaleString("en-IN");
  }

  function getBookings() {
    try { return JSON.parse(localStorage.getItem(BOOKINGS_KEY)) || defaultBookings(); }
    catch (e) { return defaultBookings(); }
  }

  function saveBooking(booking) {
    const all = getBookings();
    all.unshift(booking);
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(all));
  }

  function defaultBookings() {
    return [
      {
        id: "GB-8849201",
        from: "Bengaluru", fromSub: "Majestic Bus Terminus",
        to: "Hyderabad", toSub: "MGBS Station",
        date: "24", month: "Oct, 2024",
        status: "confirmed",
        seat: "L12 (Window)", busType: "AC Sleeper 2+1",
        meta: "Reporting Time", metaValue: "22:30 PM"
      },
      {
        id: "GB-7710239",
        from: "Mumbai", fromSub: "Borivali West",
        to: "Pune", toSub: "Wakad Highway",
        date: "12", month: "Oct, 2024",
        status: "completed",
        seat: "A1, A2", busType: "Semi-Sleeper AC",
        meta: "Travelled On", metaValue: "06:15 AM"
      },
      {
        id: "GB-6603381",
        from: "Chennai", fromSub: "Koyambedu",
        to: "Kochi", toSub: "Vytilla Hub",
        date: "02", month: "Oct, 2024",
        status: "cancelled",
        seat: "—", busType: "—",
        meta: "Refund", metaValue: "Processed on Oct 5",
        amount: "1,200"
      }
    ];
  }

  function initials(name) {
    return name.split(" ").filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("");
  }

  // Populate header auth state on any page with [data-auth-slot]
  function renderHeaderAuth() {
    const slot = document.querySelector("[data-auth-slot]");
    if (!slot) return;
    const session = getSession();
    if (session) {
      slot.innerHTML = `<a href="my-account.html" class="avatar-chip" title="${session.name}">${initials(session.name)}</a>`;
    } else {
      const isLanding = slot.getAttribute("data-auth-slot") === "landing";
      slot.innerHTML = isLanding
        ? `<a href="login.html" class="btn btn-primary">Login</a>`
        : `<a href="login.html" class="link-signin">Sign In</a>
           <a href="login.html" class="btn btn-primary">Sign Up</a>`;
    }
  }

  function toast(message) {
    let el = document.querySelector(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = message;
    requestAnimationFrame(() => el.classList.add("show"));
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function requireAuthRedirect() {
    // used on account/bookings pages to gently guide unauthenticated users
    if (!getSession()) {
      toast("Sign in to view this page");
      setTimeout(() => (window.location.href = "login.html"), 900);
      return false;
    }
    return true;
  }

  return {
    getSession, setSession, clearSession,
    getBookings, saveBooking, defaultBookings,
    setPendingBooking, getPendingBooking, clearPendingBooking, formatINR,
    initials, renderHeaderAuth, toast, requireAuthRedirect
  };
})();

document.addEventListener("DOMContentLoaded", () => {
  GoBus.renderHeaderAuth();
});
