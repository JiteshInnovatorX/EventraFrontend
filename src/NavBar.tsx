import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

type NavBarProps = {
    page?: "main" | "signup" | "login" | "citizen" | "vendor" | "admin" | "events";
};

function NavBar({ page = "main" }: NavBarProps) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    function getDashboardRoute() {
        if (!user) return "/";
        if (user.utype === "admin") return "/admin";
        if (user.utype === "citizen") return "/citizen";
        if (user.utype === "vendor") {
            return user.vendorStatus === "Approved" ? "/vendor-dashboard" : "/vendor-reg";
        }
        return "/";
    }

    function handleLogout() {
        logout();
        setMobileOpen(false);
        navigate("/login");
    }

    return (
        <nav className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-violet-100 shadow-xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
                {/* Brand Logo */}
                <Link
                    to="/"
                    className="flex items-center gap-2.5 text-slate-900 no-underline group"
                >
                    <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center font-extrabold text-lg shadow-sm group-hover:scale-105 transition-transform">
                        E
                    </span>
                    <div className="flex flex-col leading-none">
                        <span className="text-xl font-extrabold tracking-tight text-slate-900">
                            Eventra
                        </span>
                        <span className="text-[10px] font-semibold tracking-wider uppercase text-violet-600">
                            Events &amp; Vendors
                        </span>
                    </div>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-2">
                    {page !== "main" && (
                        <Link
                            to="/"
                            className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-violet-700 hover:bg-violet-50 transition-colors"
                        >
                            Home
                        </Link>
                    )}

                    <Link
                        to="/events"
                        className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                            page === "events"
                                ? "text-violet-700 bg-violet-50 font-semibold"
                                : "text-slate-600 hover:text-violet-700 hover:bg-violet-50"
                        }`}
                    >
                        Find Vendors
                    </Link>

                    {!user ? (
                        <>
                            {page !== "signup" && (
                                <Link
                                    to="/signup"
                                    className="px-4 py-2 rounded-lg text-sm font-semibold text-violet-700 hover:bg-violet-50 transition-colors"
                                >
                                    Signup
                                </Link>
                            )}
                            {page !== "login" && (
                                <Link
                                    to="/login"
                                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold shadow-sm hover:shadow-md hover:brightness-105 transition-all"
                                >
                                    Login
                                </Link>
                            )}
                        </>
                    ) : (
                        <div className="flex items-center gap-3 ml-2 pl-3 border-l border-slate-200">
                            <Link
                                to={getDashboardRoute()}
                                className="px-3.5 py-2 rounded-lg text-sm font-semibold text-violet-700 bg-violet-50 hover:bg-violet-100 transition-colors"
                            >
                                {user.utype === "admin"
                                    ? "Admin Panel"
                                    : user.utype === "vendor"
                                    ? user.vendorStatus === "Approved"
                                        ? "Vendor Dashboard"
                                        : "Vendor Application"
                                    : "Citizen Dashboard"}
                            </Link>
                            <div className="hidden lg:flex flex-col text-right">
                                <span className="text-xs font-semibold text-slate-800">
                                    {user.name || user.emailid}
                                </span>
                                <span className="text-[11px] uppercase tracking-wide text-violet-600 font-semibold">
                                    {user.utype}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="px-3.5 py-2 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
                            >
                                Logout
                            </button>
                        </div>
                    )}
                </div>

                {/* Mobile Hamburger */}
                <button
                    type="button"
                    aria-label="Toggle menu"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-violet-50 cursor-pointer"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {mobileOpen ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        )}
                    </svg>
                </button>
            </div>

            {/* Mobile Menu */}
            {mobileOpen && (
                <div className="md:hidden border-t border-violet-100 bg-white px-4 py-3 space-y-2">
                    <Link
                        to="/"
                        onClick={() => setMobileOpen(false)}
                        className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-violet-50"
                    >
                        Home
                    </Link>
                    <Link
                        to="/events"
                        onClick={() => setMobileOpen(false)}
                        className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-violet-50"
                    >
                        Find Vendors
                    </Link>
                    {!user ? (
                        <>
                            <Link
                                to="/signup"
                                onClick={() => setMobileOpen(false)}
                                className="block px-3 py-2 rounded-lg text-sm font-semibold text-violet-700 hover:bg-violet-50"
                            >
                                Signup
                            </Link>
                            <Link
                                to="/login"
                                onClick={() => setMobileOpen(false)}
                                className="block px-3 py-2 rounded-lg text-sm font-semibold bg-violet-600 text-white text-center"
                            >
                                Login
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link
                                to={getDashboardRoute()}
                                onClick={() => setMobileOpen(false)}
                                className="block px-3 py-2 rounded-lg text-sm font-semibold text-violet-700 bg-violet-50"
                            >
                                My Dashboard ({user.utype})
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                                Logout
                            </button>
                        </>
                    )}
                </div>
            )}
        </nav>
    );
}

export default NavBar;
