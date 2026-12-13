
import { useEffect, useState } from "react";
import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  LayoutDashboard,
  UserRound,
  BriefcaseBusiness,
  CalendarDays,
  History,
  Users,
  ShieldCheck,
  Wrench,
  ClipboardList,
  Menu,
  X,
  LogOut,
  Store,
  Star,
  Search,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { getAssetUrl } from "../services/api";

const linksByRole = {
  provider: [
    ["/provider", "Dashboard", LayoutDashboard, true],
    ["/provider/profile", "My Profile", UserRound],
    ["/provider/profile/edit", "Edit Profile", UserRound],
    ["/account/edit-profile", "Edit Account Profile", UserRound],
    ["/provider/services", "My Services", BriefcaseBusiness],
    ["/provider/requests", "Booking Requests", CalendarDays],
    ["/provider/history", "Booking History", History],
  ],

  admin: [
    ["/admin", "Dashboard", LayoutDashboard, true],
    ["/admin/users", "Manage Users", Users],
    ["/admin/providers", "Manage Providers", ShieldCheck],
    ["/admin/services", "Manage Services", Wrench],
    ["/admin/bookings", "Manage Bookings", ClipboardList],
    ["/admin/profile", "Admin Profile", UserRound],
    ["/account/edit-profile", "Edit Account Profile", UserRound],
  ],

  customer: [
    ["/customer/dashboard", "Dashboard", LayoutDashboard, true],
    ["/services", "Services", Store, true],
    ["/search", "Search Services", Search, true],
    ["/providers", "Providers", Users, true],
    ["/my-bookings", "My Bookings", CalendarDays, true],
    ["/profile", "My Profile", UserRound, true],
    ["/account/edit-profile", "Edit Account Profile", UserRound],
    ["/reviews", "Reviews", Star, true],
  ],
};

const titles = {
  "/provider": "Provider Dashboard",
  "/provider/profile": "Provider Profile",
  "/provider/profile/edit": "Edit Provider Profile",
  "/provider/services": "My Services",
  "/provider/requests": "Booking Requests",
  "/provider/history": "Booking History",

  "/admin": "Admin Dashboard",
  "/admin/users": "Manage Users",
  "/admin/providers": "Manage Providers",
  "/admin/services": "Manage Services",
  "/admin/bookings": "Manage Bookings",
  "/admin/profile": "Admin Profile",

  "/customer": "Browse Services",
  "/customer/bookings": "Customer Bookings",
  "/customer/dashboard": "Customer Dashboard",
  "/services": "Services",
  "/search": "Search Services",
  "/providers": "Service Providers",
  "/booking": "Book a Service",
  "/my-bookings": "My Bookings",
  "/profile": "My Profile",
  "/account/edit-profile": "Edit Account Profile",
  "/reviews": "Reviews",
};

export default function Layout() {
  const [open, setOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const role = user?.role || "customer";
  const links = linksByRole[role] || [];

  let title = titles[location.pathname] || "Dashboard";

  if (location.pathname.startsWith("/providers/")) {
    title = "Provider Details";
  }

  if (location.pathname.startsWith("/booking/")) {
    title = "Booking Details";
  }

  if (location.pathname.startsWith("/customer/services/")) {
    title = "Service Providers";
  }

  useEffect(() => {
    document.title = `${title} | ServiVerse`;
  }, [title]);

  const initials = (user?.name || "User")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const profilePath =
    role === "provider"
      ? "/provider/profile"
      : role === "admin"
        ? "/admin/profile"
        : "/profile";

  const openProfile = () => {
    navigate(profilePath);
  };

  const signOut = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-shell">
      {open && (
        <button
          className="mobile-scrim"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <NavLink
            to="/"
            className="brand-logo-link"
            aria-label="ServiVerse home"
          >
            <img
              src={`${import.meta.env.BASE_URL}serviverse-logo.svg`}
              alt="ServiVerse"
              className="brand-logo"
            />
          </NavLink>

          <button
            className="icon-btn sidebar-close"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>

        <div className="workspace-label">{role} workspace</div>

        <nav className="side-nav">
          {links.map(([to, label, Icon, end]) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div
            className="help-card clickable-help-card"
            role="link"
            tabIndex={0}
            onClick={() => navigate("/contact")}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                navigate("/contact");
              }
            }}
            title="Go to Contact Us"
          >
            <div className="help-icon">?</div>
            <strong>Need help?</strong>
            <p>
              Contact your project administrator for support.
            </p>
          </div>

          <div className="user-mini">
            <button
              type="button"
              className="profile-avatar-link"
              onClick={openProfile}
              aria-label="Open profile"
              title="My Profile"
            >
              <div className="avatar">
                {user?.profileImage ? (
                  <img
                    src={getAssetUrl(user.profileImage)}
                    alt="Profile"
                    className="layout-profile-photo"
                  />
                ) : (
                  initials
                )}
              </div>
            </button>

            <button
              type="button"
              className="user-mini-copy profile-name-link"
              onClick={openProfile}
              title="Open profile"
            >
              <strong>{user?.name}</strong>
              <span>{user?.role}</span>
            </button>

            <button
              className="icon-btn"
              title="Log out"
              onClick={signOut}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-btn menu-toggle"
              onClick={() => setOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <div>
              <div className="breadcrumb">
                Workspace <span>/</span> {role}
              </div>
              <h1>{title}</h1>
            </div>
          </div>

          <div className="topbar-actions">
            <span className="account-role">{role}</span>

            <button
              type="button"
              className="top-user profile-top-link"
              onClick={openProfile}
              title="Open My Profile"
              aria-label="Open My Profile"
            >
              <div className="avatar small">
                {user?.profileImage ? (
                  <img
                    src={getAssetUrl(user.profileImage)}
                    alt="Profile"
                    className="layout-profile-photo"
                  />
                ) : (
                  initials
                )}
              </div>
              <span className="top-user-name">{user?.name}</span>
            </button>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>

        <footer className="footer">
          © 2026 ServiVerse · Services. Simplified.
          <span>{role} workspace</span>
        </footer>
      </main>
    </div>
  );
}
