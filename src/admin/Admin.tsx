import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

type AdminTab =
    | "overview"
    | "citizens"
    | "vendors"
    | "events"
    | "payments"
    | "analytics";

interface OverviewStats {
    totalCitizens: number;
    totalVendors: number;
    totalEvents: number;
    pendingVendorApprovals: number;
    pendingEventApprovals: number;
    totalTransactions: number;
    totalRevenue: number;
}

interface CitizenItem {
    _id: string;
    emailid: string;
    name: string;
    isEmailVerified: boolean;
    isActive: boolean;
    dos?: string;
    acardno?: string;
    dob?: string;
    gender?: string;
    address?: string;
    city?: string;
    contact?: string;
    hasKycProfile?: boolean;
}

interface VendorItem {
    _id: string;
    emailid: string;
    name: string;
    contact: string;
    business: string;
    area?: string;
    address?: string;
    city?: string;
    estd?: string;
    description?: string;
    selectedCategories?: string[];
    website?: string;
    insta?: string;
    shoppicurl?: string;
    certpicurl?: string;
    status: "Pending" | "Approved" | "Rejected";
    rejectionReason?: string;
    isActive: boolean;
    isEmailVerified: boolean;
    createdAt?: string;
}

interface EventItem {
    _id: string;
    title: string;
    description?: string;
    category: string;
    date: string;
    location: string;
    city?: string;
    image?: string;
    price?: number;
    vendorEmail?: string;
    vendorName?: string;
    status: "Pending" | "Approved" | "Rejected";
    rejectionReason?: string;
    createdAt?: string;
}

interface PaymentItem {
    _id: string;
    transactionId?: string;
    amount?: number;
    userEmail?: string;
    emailid?: string;
    eventTitle?: string;
    event?: string;
    paymentDate?: string;
    createdAt?: string;
    status?: string;
}

interface AnalyticsData {
    monthlyRegistrations: Array<{ month: string; citizens: number; vendors: number; total: number }>;
    monthlyEvents: Array<{ month: string; total: number; approved: number; pending: number; rejected: number }>;
    monthlyPayments: Array<{ month: string; count: number; amount: number }>;
    eventStatusBreakdown: { Approved: number; Pending: number; Rejected: number };
    vendorBreakdown?: { Approved: number; Pending: number; Rejected: number };
    recentActivity?: Array<{ name?: string; emailid: string; utype: string; dos?: string; isEmailVerified?: boolean }>;
}

const EVENT_CATEGORIES = [
    "Music and Entertainment",
    "Sports",
    "Technology",
    "Education",
    "Business",
    "Cultural Events",
];

function Admin() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState<AdminTab>("overview");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

    // Overview data
    const [stats, setStats] = useState<OverviewStats>({
        totalCitizens: 0,
        totalVendors: 0,
        totalEvents: 0,
        pendingVendorApprovals: 0,
        pendingEventApprovals: 0,
        totalTransactions: 0,
        totalRevenue: 0,
    });
    const [recentRegistrations, setRecentRegistrations] = useState<any[]>([]);
    const [recentEvents, setRecentEvents] = useState<EventItem[]>([]);
    const [pendingVendors, setPendingVendors] = useState<VendorItem[]>([]);
    const [pendingEvents, setPendingEvents] = useState<EventItem[]>([]);
    const [recentTransactions, setRecentTransactions] = useState<PaymentItem[]>([]);

    // Tab lists
    const [citizens, setCitizens] = useState<CitizenItem[]>([]);
    const [citizenSearch, setCitizenSearch] = useState("");
    const [citizenFilter, setCitizenFilter] = useState("all");
    const [selectedCitizen, setSelectedCitizen] = useState<CitizenItem | null>(null);

    const [vendors, setVendors] = useState<VendorItem[]>([]);
    const [vendorSearch, setVendorSearch] = useState("");
    const [vendorStatusFilter, setVendorStatusFilter] = useState("All");
    const [selectedVendor, setSelectedVendor] = useState<VendorItem | null>(null);

    const [events, setEvents] = useState<EventItem[]>([]);
    const [eventSearch, setEventSearch] = useState("");
    const [eventStatusFilter, setEventStatusFilter] = useState("All");
    const [eventTimeframe, setEventTimeframe] = useState("all");
    const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

    const [payments, setPayments] = useState<PaymentItem[]>([]);
    const [paymentSearch, setPaymentSearch] = useState("");
    const [paymentStatusFilter, setPaymentStatusFilter] = useState("All");

    const [analytics, setAnalytics] = useState<AnalyticsData>({
        monthlyRegistrations: [],
        monthlyEvents: [],
        monthlyPayments: [],
        eventStatusBreakdown: { Approved: 0, Pending: 0, Rejected: 0 },
    });

    // Reject modal & Create Event modal
    const [rejectTarget, setRejectTarget] = useState<{ type: "vendor" | "event"; id: string; label: string } | null>(null);
    const [rejectReason, setRejectReason] = useState("");
    const [createEventModal, setCreateEventModal] = useState(false);
    const [newEventForm, setNewEventForm] = useState({
        title: "",
        category: "Music and Entertainment",
        date: "",
        location: "",
        city: "",
        price: "0",
        description: "",
        image: "",
    });

    function showNotice(type: "success" | "error", text: string) {
        setToast({ type, text });
        setTimeout(() => setToast(null), 4000);
    }

    async function loadOverview() {
        setLoading(true);
        try {
            const resp = await api.get("/admin/overview");
            if (resp.data?.status) {
                setStats(resp.data.stats);
                setRecentRegistrations(resp.data.recentRegistrations || []);
                setRecentEvents(resp.data.recentEvents || []);
                setPendingVendors(resp.data.pendingVendorApprovals || []);
                setPendingEvents(resp.data.pendingEventApprovals || []);
                setRecentTransactions(resp.data.recentTransactions || []);
                if (resp.data.analytics) {
                    setAnalytics(resp.data.analytics);
                }
            }
        } catch (err: any) {
            showNotice("error", err?.response?.data?.msg || "Failed to load overview");
        } finally {
            setLoading(false);
        }
    }

    async function loadCitizens() {
        setLoading(true);
        try {
            const resp = await api.get("/admin/citizens", {
                params: { search: citizenSearch, status: citizenFilter },
            });
            if (resp.data?.status) setCitizens(resp.data.citizens || []);
        } catch (err: any) {
            showNotice("error", err?.response?.data?.msg || "Failed to load citizens");
        } finally {
            setLoading(false);
        }
    }

    async function loadVendors() {
        setLoading(true);
        try {
            const resp = await api.get("/admin/vendors", {
                params: { status: vendorStatusFilter, search: vendorSearch },
            });
            if (resp.data?.status) setVendors(resp.data.vendors || []);
        } catch (err: any) {
            showNotice("error", err?.response?.data?.msg || "Failed to load vendors");
        } finally {
            setLoading(false);
        }
    }

    async function loadEvents() {
        setLoading(true);
        try {
            const resp = await api.get("/admin/events", {
                params: { status: eventStatusFilter, timeframe: eventTimeframe, search: eventSearch },
            });
            if (resp.data?.status) setEvents(resp.data.events || []);
        } catch (err: any) {
            showNotice("error", err?.response?.data?.msg || "Failed to load events");
        } finally {
            setLoading(false);
        }
    }

    async function loadPayments() {
        setLoading(true);
        try {
            const resp = await api.get("/admin/payments", {
                params: { status: paymentStatusFilter, search: paymentSearch },
            });
            if (resp.data?.status) setPayments(resp.data.payments || []);
        } catch (err: any) {
            showNotice("error", err?.response?.data?.msg || "Failed to load payments");
        } finally {
            setLoading(false);
        }
    }

    async function loadAnalytics() {
        setLoading(true);
        try {
            const resp = await api.get("/admin/analytics");
            if (resp.data?.status) {
                setAnalytics(resp.data);
            }
        } catch (err: any) {
            showNotice("error", err?.response?.data?.msg || "Failed to load analytics");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (activeTab === "overview") loadOverview();
        if (activeTab === "citizens") loadCitizens();
        if (activeTab === "vendors") loadVendors();
        if (activeTab === "events") loadEvents();
        if (activeTab === "payments") loadPayments();
        if (activeTab === "analytics") loadAnalytics();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab]);

    async function handleToggleCitizen(c: CitizenItem) {
        const nextActive = !c.isActive;
        if (!window.confirm(`${nextActive ? "Activate" : "Deactivate"} citizen account ${c.emailid}?`)) return;
        try {
            const resp = await api.patch(`/admin/citizens/${c._id}/status`, { isActive: nextActive });
            showNotice("success", resp.data?.msg || "Citizen status updated");
            loadCitizens();
        } catch (err: any) {
            showNotice("error", err?.response?.data?.msg || "Action failed");
        }
    }

    async function handleApproveVendor(id: string) {
        try {
            const resp = await api.patch(`/admin/vendors/${id}/approve`);
            showNotice("success", resp.data?.msg || "Vendor approved");
            setSelectedVendor(null);
            if (activeTab === "overview") loadOverview();
            else loadVendors();
        } catch (err: any) {
            showNotice("error", err?.response?.data?.msg || "Approval failed");
        }
    }

    async function handleToggleVendorActive(v: VendorItem) {
        const nextActive = !v.isActive;
        if (!window.confirm(`${nextActive ? "Activate" : "Deactivate"} vendor ${v.business || v.name}?`)) return;
        try {
            const resp = await api.patch(`/admin/vendors/${v._id}/status`, { isActive: nextActive });
            showNotice("success", resp.data?.msg || "Vendor status updated");
            loadVendors();
        } catch (err: any) {
            showNotice("error", err?.response?.data?.msg || "Action failed");
        }
    }

    async function handleApproveEvent(id: string) {
        try {
            const resp = await api.patch(`/admin/events/${id}/approve`);
            showNotice("success", resp.data?.msg || "Event approved");
            setSelectedEvent(null);
            if (activeTab === "overview") loadOverview();
            else loadEvents();
        } catch (err: any) {
            showNotice("error", err?.response?.data?.msg || "Approval failed");
        }
    }

    async function handleDeleteEvent(ev: EventItem) {
        if (!window.confirm(`Permanently remove event "${ev.title}"?`)) return;
        try {
            const resp = await api.delete(`/admin/events/${ev._id}`);
            showNotice("success", resp.data?.msg || "Event deleted");
            loadEvents();
        } catch (err: any) {
            showNotice("error", err?.response?.data?.msg || "Delete failed");
        }
    }

    async function handleSubmitReject(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!rejectTarget || !rejectReason.trim()) return;
        try {
            const endpoint =
                rejectTarget.type === "vendor"
                    ? `/admin/vendors/${rejectTarget.id}/reject`
                    : `/admin/events/${rejectTarget.id}/reject`;
            const resp = await api.patch(endpoint, { reason: rejectReason.trim() });
            showNotice("success", resp.data?.msg || "Rejected successfully");
            setRejectTarget(null);
            setRejectReason("");
            setSelectedVendor(null);
            setSelectedEvent(null);
            if (activeTab === "overview") loadOverview();
            else if (rejectTarget.type === "vendor") loadVendors();
            else loadEvents();
        } catch (err: any) {
            showNotice("error", err?.response?.data?.msg || "Rejection failed");
        }
    }

    async function handleCreateAdminEvent(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        try {
            const resp = await api.post("/admin/events", {
                ...newEventForm,
                price: Number(newEventForm.price || 0),
            });
            showNotice("success", resp.data?.msg || "Event created");
            setCreateEventModal(false);
            setNewEventForm({
                title: "",
                category: "Music and Entertainment",
                date: "",
                location: "",
                city: "",
                price: "0",
                description: "",
                image: "",
            });
            loadEvents();
        } catch (err: any) {
            showNotice("error", err?.response?.data?.msg || "Failed to create event");
        }
    }

    function handleLogout() {
        logout();
        navigate("/login");
    }

    const navItems: Array<{ id: AdminTab; label: string }> = [
        { id: "overview", label: "Dashboard" },
        { id: "citizens", label: "Manage Citizens" },
        { id: "vendors", label: "Manage Vendors" },
        { id: "events", label: "Manage Events" },
        { id: "payments", label: "Manage Payments" },
        { id: "analytics", label: "Reports & Analytics" },
    ];

    const maxRegBar = Math.max(
        1,
        ...analytics.monthlyRegistrations.map((m) => Math.max(m.citizens, m.vendors))
    );

    return (
        <div className="min-h-screen bg-slate-100 flex">
            {/* Sidebar */}
            <aside
                className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#1a1333] text-white flex flex-col justify-between transition-transform duration-200 ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
                }`}
            >
                <div>
                    <div className="h-18 px-6 flex items-center justify-between border-b border-white/10">
                        <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center font-extrabold">
                                E
                            </span>
                            <div>
                                <span className="font-extrabold text-base tracking-tight block leading-none">
                                    Eventra
                                </span>
                                <span className="text-[10px] uppercase tracking-wider text-violet-300 font-semibold">
                                    Admin Console
                                </span>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden text-slate-300 hover:text-white cursor-pointer"
                        >
                            ✕
                        </button>
                    </div>

                    <nav className="p-4 space-y-1.5">
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                    setActiveTab(item.id);
                                    setSidebarOpen(false);
                                }}
                                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer flex items-center justify-between ${
                                    activeTab === item.id
                                        ? "bg-violet-600 text-white shadow-md"
                                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                                }`}
                            >
                                <span>{item.label}</span>
                                {item.id === "vendors" && stats.pendingVendorApprovals > 0 && (
                                    <span className="px-2 py-0.5 rounded-full text-[11px] bg-amber-400 text-slate-900 font-bold">
                                        {stats.pendingVendorApprovals}
                                    </span>
                                )}
                                {item.id === "events" && stats.pendingEventApprovals > 0 && (
                                    <span className="px-2 py-0.5 rounded-full text-[11px] bg-amber-400 text-slate-900 font-bold">
                                        {stats.pendingEventApprovals}
                                    </span>
                                )}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="p-4 border-t border-white/10 space-y-3">
                    <div className="px-3 py-2 rounded-xl bg-white/5 text-xs">
                        <p className="font-bold text-white truncate">{user?.name || "Admin"}</p>
                        <p className="text-violet-300 truncate">{user?.emailid}</p>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full px-4 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-sm font-semibold transition-colors cursor-pointer"
                    >
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-18 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 cursor-pointer"
                            aria-label="Open sidebar"
                        >
                            ☰
                        </button>
                        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                            {navItems.find((i) => i.id === activeTab)?.label}
                        </h1>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                        View Public Site →
                    </button>
                </header>

                {toast && (
                    <div className="mx-4 sm:mx-8 mt-4">
                        <div
                            className={`rounded-xl px-4 py-3 text-sm font-semibold border ${
                                toast.type === "success"
                                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                    : "bg-rose-50 border-rose-200 text-rose-800"
                            }`}
                        >
                            {toast.text}
                        </div>
                    </div>
                )}

                <main className="p-4 sm:p-8 flex-1 space-y-6">
                    {/* ================= OVERVIEW ================= */}
                    {activeTab === "overview" && (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                                {[
                                    { label: "Total Registered Citizens", value: stats.totalCitizens, color: "text-violet-700", bg: "bg-violet-50" },
                                    { label: "Total Registered Vendors", value: stats.totalVendors, color: "text-indigo-700", bg: "bg-indigo-50" },
                                    { label: "Total Events", value: stats.totalEvents, color: "text-blue-700", bg: "bg-blue-50" },
                                    { label: "Pending Vendor Approvals", value: stats.pendingVendorApprovals, color: "text-amber-700", bg: "bg-amber-50" },
                                    { label: "Pending Event Approvals", value: stats.pendingEventApprovals, color: "text-orange-700", bg: "bg-orange-50" },
                                    { label: "Total Transactions", value: stats.totalTransactions, color: "text-emerald-700", bg: "bg-emerald-50" },
                                ].map((card) => (
                                    <div key={card.label} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
                                        <div>
                                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{card.label}</p>
                                            <p className={`text-3xl font-extrabold mt-1.5 ${card.color}`}>
                                                {card.value}
                                            </p>
                                        </div>
                                        <span className={`w-12 h-12 rounded-2xl ${card.bg}`} />
                                    </div>
                                ))}
                            </div>

                            {/* Pending Approvals & Chart */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* Pending Vendors */}
                                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                                    <div className="flex items-center justify-between mb-4">
                                        <h2 className="text-base font-extrabold text-slate-900">Pending Vendor Approvals</h2>
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab("vendors")}
                                            className="text-xs font-bold text-violet-700 hover:underline cursor-pointer"
                                        >
                                            Manage All →
                                        </button>
                                    </div>
                                    {pendingVendors.length === 0 ? (
                                        <p className="text-sm text-slate-500 py-6 text-center bg-slate-50 rounded-xl">
                                            No pending vendor approvals right now.
                                        </p>
                                    ) : (
                                        <div className="space-y-3">
                                            {pendingVendors.map((v) => (
                                                <div key={v._id} className="p-3.5 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                                                    <div>
                                                        <p className="font-bold text-sm text-slate-900">{v.business || v.name}</p>
                                                        <p className="text-xs text-slate-500">{v.emailid} • {v.city || "N/A"}</p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleApproveVendor(v._id)}
                                                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setRejectTarget({ type: "vendor", id: v._id, label: v.business || v.name })}
                                                            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Pending Events */}
                                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                                    <div className="flex items-center justify-between mb-4">
                                        <h2 className="text-base font-extrabold text-slate-900">Pending Event Approvals</h2>
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab("events")}
                                            className="text-xs font-bold text-violet-700 hover:underline cursor-pointer"
                                        >
                                            Manage All →
                                        </button>
                                    </div>
                                    {pendingEvents.length === 0 ? (
                                        <p className="text-sm text-slate-500 py-6 text-center bg-slate-50 rounded-xl">
                                            No pending event approvals right now.
                                        </p>
                                    ) : (
                                        <div className="space-y-3">
                                            {pendingEvents.map((ev) => (
                                                <div key={ev._id} className="p-3.5 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                                                    <div>
                                                        <p className="font-bold text-sm text-slate-900">{ev.title}</p>
                                                        <p className="text-xs text-slate-500">{ev.category} • {ev.location}</p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleApproveEvent(ev._id)}
                                                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setRejectTarget({ type: "event", id: ev._id, label: ev.title })}
                                                            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Recent Registrations, Events, Transactions */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                                    <h3 className="text-sm font-extrabold text-slate-900 mb-3">Recent Registrations</h3>
                                    {recentRegistrations.length === 0 ? (
                                        <p className="text-xs text-slate-500">No registrations yet.</p>
                                    ) : (
                                        <div className="space-y-2.5">
                                            {recentRegistrations.map((r, i) => (
                                                <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0">
                                                    <div className="truncate pr-2">
                                                        <p className="font-bold text-slate-800 truncate">{r.name || r.emailid}</p>
                                                        <p className="text-slate-500 truncate">{r.emailid}</p>
                                                    </div>
                                                    <span className="px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 font-bold uppercase text-[10px]">
                                                        {r.utype}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                                    <h3 className="text-sm font-extrabold text-slate-900 mb-3">Recent Events</h3>
                                    {recentEvents.length === 0 ? (
                                        <p className="text-xs text-slate-500">No events created yet.</p>
                                    ) : (
                                        <div className="space-y-2.5">
                                            {recentEvents.map((ev) => (
                                                <div key={ev._id} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0">
                                                    <div className="truncate pr-2">
                                                        <p className="font-bold text-slate-800 truncate">{ev.title}</p>
                                                        <p className="text-slate-500 truncate">{ev.category}</p>
                                                    </div>
                                                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                                                        {ev.status}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                                    <h3 className="text-sm font-extrabold text-slate-900 mb-3">Recent Transactions</h3>
                                    {recentTransactions.length === 0 ? (
                                        <p className="text-xs text-slate-500">No transaction records in database.</p>
                                    ) : (
                                        <div className="space-y-2.5">
                                            {recentTransactions.map((p, idx) => (
                                                <div key={p._id || idx} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0">
                                                    <div className="truncate pr-2">
                                                        <p className="font-bold text-slate-800 truncate">{p.transactionId || p._id}</p>
                                                        <p className="text-slate-500 truncate">{p.userEmail || p.emailid}</p>
                                                    </div>
                                                    <span className="font-bold text-emerald-700">₹{p.amount || 0}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}

                    {/* ================= CITIZENS ================= */}
                    {activeTab === "citizens" && (
                        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
                            <div className="flex flex-col sm:flex-row gap-3 justify-between">
                                <div className="flex flex-1 gap-2">
                                    <input
                                        type="text"
                                        placeholder="Search citizens by name, email, city, phone..."
                                        value={citizenSearch}
                                        onChange={(e) => setCitizenSearch(e.target.value)}
                                        className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={loadCitizens}
                                        className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-bold cursor-pointer"
                                    >
                                        Search
                                    </button>
                                </div>
                                <select
                                    value={citizenFilter}
                                    onChange={(e) => setCitizenFilter(e.target.value)}
                                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
                                >
                                    <option value="all">All Status</option>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                        <tr>
                                            <th className="p-3">Citizen</th>
                                            <th className="p-3">City / Contact</th>
                                            <th className="p-3">Email Verified</th>
                                            <th className="p-3">Account</th>
                                            <th className="p-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {citizens.map((c) => (
                                            <tr key={c._id}>
                                                <td className="p-3">
                                                    <p className="font-bold text-slate-900">{c.name || "—"}</p>
                                                    <p className="text-xs text-slate-500">{c.emailid}</p>
                                                </td>
                                                <td className="p-3 text-xs text-slate-600">
                                                    {c.city || "—"} • {c.contact || "—"}
                                                </td>
                                                <td className="p-3">
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${c.isEmailVerified ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                                                        {c.isEmailVerified ? "Verified" : "Unverified"}
                                                    </span>
                                                </td>
                                                <td className="p-3">
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${c.isActive ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                                                        {c.isActive ? "Active" : "Inactive"}
                                                    </span>
                                                </td>
                                                <td className="p-3 text-right space-x-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedCitizen(c)}
                                                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                                                    >
                                                        Details
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggleCitizen(c)}
                                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold text-white cursor-pointer ${c.isActive ? "bg-rose-600 hover:bg-rose-700" : "bg-emerald-600 hover:bg-emerald-700"}`}
                                                    >
                                                        {c.isActive ? "Deactivate" : "Activate"}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {citizens.length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="p-8 text-center text-slate-500">
                                                    No citizen accounts found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* ================= VENDORS ================= */}
                    {activeTab === "vendors" && (
                        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
                            <div className="flex flex-wrap gap-2 justify-between items-center">
                                <div className="flex flex-wrap gap-2">
                                    {["All", "Pending", "Approved", "Rejected"].map((st) => (
                                        <button
                                            key={st}
                                            type="button"
                                            onClick={() => setVendorStatusFilter(st)}
                                            className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                                                vendorStatusFilter === st
                                                    ? "bg-violet-600 text-white border-violet-600"
                                                    : "bg-white text-slate-700 border-slate-200"
                                            }`}
                                        >
                                            {st}
                                        </button>
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="Search vendor..."
                                        value={vendorSearch}
                                        onChange={(e) => setVendorSearch(e.target.value)}
                                        className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={loadVendors}
                                        className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-bold cursor-pointer"
                                    >
                                        Filter
                                    </button>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                        <tr>
                                            <th className="p-3">Business &amp; Owner</th>
                                            <th className="p-3">City / Categories</th>
                                            <th className="p-3">Email</th>
                                            <th className="p-3">Approval Status</th>
                                            <th className="p-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {vendors.map((v) => (
                                            <tr key={v._id}>
                                                <td className="p-3">
                                                    <p className="font-bold text-slate-900">{v.business || "—"}</p>
                                                    <p className="text-xs text-slate-500">{v.name} • {v.emailid}</p>
                                                </td>
                                                <td className="p-3 text-xs text-slate-600">
                                                    <p className="font-semibold">{v.city || "—"}</p>
                                                    <p>{(v.selectedCategories || []).join(", ") || "—"}</p>
                                                </td>
                                                <td className="p-3">
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${v.isEmailVerified ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                                                        {v.isEmailVerified ? "Verified" : "Pending"}
                                                    </span>
                                                </td>
                                                <td className="p-3">
                                                    <span
                                                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                                            v.status === "Approved"
                                                                ? "bg-emerald-100 text-emerald-700"
                                                                : v.status === "Rejected"
                                                                ? "bg-rose-100 text-rose-700"
                                                                : "bg-amber-100 text-amber-700"
                                                        }`}
                                                    >
                                                        {v.status}
                                                    </span>
                                                    {!v.isActive && (
                                                        <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                                                            Inactive
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedVendor(v)}
                                                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                                                    >
                                                        Review
                                                    </button>
                                                    {v.status !== "Approved" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleApproveVendor(v._id)}
                                                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                                                        >
                                                            Approve
                                                        </button>
                                                    )}
                                                    {v.status !== "Rejected" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setRejectTarget({ type: "vendor", id: v._id, label: v.business || v.name })}
                                                            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
                                                        >
                                                            Reject
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggleVendorActive(v)}
                                                        className="px-3 py-1.5 rounded-lg bg-slate-700 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
                                                    >
                                                        {v.isActive ? "Deactivate" : "Activate"}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {vendors.length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="p-8 text-center text-slate-500">
                                                    No vendors match the selected filter.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* ================= EVENTS ================= */}
                    {activeTab === "events" && (
                        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
                            <div className="flex flex-wrap gap-3 justify-between items-center">
                                <div className="flex flex-wrap gap-2">
                                    {["All", "Pending", "Approved", "Rejected"].map((st) => (
                                        <button
                                            key={st}
                                            type="button"
                                            onClick={() => setEventStatusFilter(st)}
                                            className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                                                eventStatusFilter === st
                                                    ? "bg-violet-600 text-white border-violet-600"
                                                    : "bg-white text-slate-700 border-slate-200"
                                            }`}
                                        >
                                            {st}
                                        </button>
                                    ))}
                                    <select
                                        value={eventTimeframe}
                                        onChange={(e) => setEventTimeframe(e.target.value)}
                                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
                                    >
                                        <option value="all">All Dates</option>
                                        <option value="upcoming">Upcoming</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </div>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="Search event..."
                                        value={eventSearch}
                                        onChange={(e) => setEventSearch(e.target.value)}
                                        className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={loadEvents}
                                        className="px-4 py-2 rounded-xl bg-slate-800 text-white text-sm font-bold cursor-pointer"
                                    >
                                        Apply
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setCreateEventModal(true)}
                                        className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-bold cursor-pointer"
                                    >
                                        + New Event
                                    </button>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                        <tr>
                                            <th className="p-3">Event</th>
                                            <th className="p-3">Date &amp; Location</th>
                                            <th className="p-3">Organizer</th>
                                            <th className="p-3">Status</th>
                                            <th className="p-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {events.map((ev) => (
                                            <tr key={ev._id}>
                                                <td className="p-3">
                                                    <p className="font-bold text-slate-900">{ev.title}</p>
                                                    <p className="text-xs text-violet-700 font-semibold">{ev.category}</p>
                                                </td>
                                                <td className="p-3 text-xs text-slate-600">
                                                    <p>{ev.date ? new Date(ev.date).toLocaleDateString() : "TBA"}</p>
                                                    <p>{ev.location}{ev.city ? `, ${ev.city}` : ""}</p>
                                                </td>
                                                <td className="p-3 text-xs text-slate-600">
                                                    <p className="font-semibold">{ev.vendorName || "Admin"}</p>
                                                    <p>{ev.vendorEmail || "—"}</p>
                                                </td>
                                                <td className="p-3">
                                                    <span
                                                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                                            ev.status === "Approved"
                                                                ? "bg-emerald-100 text-emerald-700"
                                                                : ev.status === "Rejected"
                                                                ? "bg-rose-100 text-rose-700"
                                                                : "bg-amber-100 text-amber-700"
                                                        }`}
                                                    >
                                                        {ev.status}
                                                    </span>
                                                </td>
                                                <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedEvent(ev)}
                                                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
                                                    >
                                                        Details
                                                    </button>
                                                    {ev.status !== "Approved" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleApproveEvent(ev._id)}
                                                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                                                        >
                                                            Approve
                                                        </button>
                                                    )}
                                                    {ev.status !== "Rejected" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setRejectTarget({ type: "event", id: ev._id, label: ev.title })}
                                                            className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold cursor-pointer"
                                                        >
                                                            Reject
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteEvent(ev)}
                                                        className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                                                    >
                                                        Remove
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {events.length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="p-8 text-center text-slate-500">
                                                    No events found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* ================= PAYMENTS ================= */}
                    {activeTab === "payments" && (
                        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
                            <div className="flex flex-col sm:flex-row gap-3 justify-between">
                                <div className="flex flex-1 gap-2">
                                    <input
                                        type="text"
                                        placeholder="Search by Transaction ID, user email, event..."
                                        value={paymentSearch}
                                        onChange={(e) => setPaymentSearch(e.target.value)}
                                        className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={loadPayments}
                                        className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-bold cursor-pointer"
                                    >
                                        Search
                                    </button>
                                </div>
                                <select
                                    value={paymentStatusFilter}
                                    onChange={(e) => setPaymentStatusFilter(e.target.value)}
                                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
                                >
                                    <option value="All">All Status</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Failed">Failed</option>
                                </select>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                        <tr>
                                            <th className="p-3">Transaction ID</th>
                                            <th className="p-3">User</th>
                                            <th className="p-3">Event</th>
                                            <th className="p-3">Amount</th>
                                            <th className="p-3">Date</th>
                                            <th className="p-3">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {payments.map((p, idx) => (
                                            <tr key={p._id || idx}>
                                                <td className="p-3 font-mono text-xs font-bold text-slate-800">
                                                    {p.transactionId || p._id}
                                                </td>
                                                <td className="p-3 text-xs text-slate-600">{p.userEmail || p.emailid || "—"}</td>
                                                <td className="p-3 text-xs text-slate-700 font-semibold">{p.eventTitle || p.event || "—"}</td>
                                                <td className="p-3 font-bold text-slate-900">₹{p.amount || 0}</td>
                                                <td className="p-3 text-xs text-slate-500">
                                                    {p.paymentDate || p.createdAt
                                                        ? new Date(p.paymentDate || p.createdAt || "").toLocaleDateString()
                                                        : "—"}
                                                </td>
                                                <td className="p-3">
                                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                                                        {p.status || "Completed"}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                        {payments.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="p-8 text-center text-slate-500">
                                                    No payment transactions recorded in MongoDB yet.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* ================= ANALYTICS ================= */}
                    {activeTab === "analytics" && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* Monthly Registrations Chart */}
                                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                                    <h3 className="text-base font-extrabold text-slate-900 mb-1">
                                        Monthly Registrations (Citizens vs Vendors)
                                    </h3>
                                    <p className="text-xs text-slate-500 mb-5">Live aggregation from MongoDB `users` collection</p>
                                    {analytics.monthlyRegistrations.length === 0 ? (
                                        <p className="text-sm text-slate-500 py-8 text-center bg-slate-50 rounded-xl">
                                            No registration trend data available yet.
                                        </p>
                                    ) : (
                                        <div className="space-y-4">
                                            {analytics.monthlyRegistrations.map((row) => (
                                                <div key={row.month} className="space-y-1.5">
                                                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                                                        <span>{row.month}</span>
                                                        <span>Citizens: {row.citizens} • Vendors: {row.vendors}</span>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                                            <div
                                                                className="h-full bg-violet-600 rounded-full"
                                                                style={{ width: `${(row.citizens / maxRegBar) * 100}%` }}
                                                            />
                                                        </div>
                                                        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                                            <div
                                                                className="h-full bg-indigo-400 rounded-full"
                                                                style={{ width: `${(row.vendors / maxRegBar) * 100}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Event & Vendor Approval Breakdown */}
                                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
                                    <div>
                                        <h3 className="text-base font-extrabold text-slate-900 mb-3">
                                            Event Approval Statistics
                                        </h3>
                                        <div className="grid grid-cols-3 gap-3">
                                            <div className="p-4 rounded-2xl bg-emerald-50 text-center">
                                                <p className="text-2xl font-extrabold text-emerald-700">
                                                    {analytics.eventStatusBreakdown.Approved}
                                                </p>
                                                <p className="text-xs font-bold text-emerald-800 mt-1">Approved</p>
                                            </div>
                                            <div className="p-4 rounded-2xl bg-amber-50 text-center">
                                                <p className="text-2xl font-extrabold text-amber-700">
                                                    {analytics.eventStatusBreakdown.Pending}
                                                </p>
                                                <p className="text-xs font-bold text-amber-800 mt-1">Pending</p>
                                            </div>
                                            <div className="p-4 rounded-2xl bg-rose-50 text-center">
                                                <p className="text-2xl font-extrabold text-rose-700">
                                                    {analytics.eventStatusBreakdown.Rejected}
                                                </p>
                                                <p className="text-xs font-bold text-rose-800 mt-1">Rejected</p>
                                            </div>
                                        </div>
                                    </div>

                                    {analytics.vendorBreakdown && (
                                        <div>
                                            <h3 className="text-base font-extrabold text-slate-900 mb-3">
                                                Vendor Approval Breakdown
                                            </h3>
                                            <div className="grid grid-cols-3 gap-3">
                                                <div className="p-4 rounded-2xl bg-violet-50 text-center">
                                                    <p className="text-2xl font-extrabold text-violet-700">
                                                        {analytics.vendorBreakdown.Approved || 0}
                                                    </p>
                                                    <p className="text-xs font-bold text-violet-800 mt-1">Approved</p>
                                                </div>
                                                <div className="p-4 rounded-2xl bg-amber-50 text-center">
                                                    <p className="text-2xl font-extrabold text-amber-700">
                                                        {analytics.vendorBreakdown.Pending || 0}
                                                    </p>
                                                    <p className="text-xs font-bold text-amber-800 mt-1">Pending</p>
                                                </div>
                                                <div className="p-4 rounded-2xl bg-rose-50 text-center">
                                                    <p className="text-2xl font-extrabold text-rose-700">
                                                        {analytics.vendorBreakdown.Rejected || 0}
                                                    </p>
                                                    <p className="text-xs font-bold text-rose-800 mt-1">Rejected</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Monthly Event Creation + Payment Analytics */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                                    <h3 className="text-base font-extrabold text-slate-900 mb-3">Monthly Event Creation</h3>
                                    {analytics.monthlyEvents.length === 0 ? (
                                        <p className="text-sm text-slate-500">No monthly event data yet.</p>
                                    ) : (
                                        <div className="space-y-2">
                                            {analytics.monthlyEvents.map((m) => (
                                                <div key={m.month} className="flex items-center justify-between text-sm py-2 border-b border-slate-100">
                                                    <span className="font-bold text-slate-700">{m.month}</span>
                                                    <span className="text-xs text-slate-600">
                                                        Total: <strong>{m.total}</strong> (Approved: {m.approved}, Pending: {m.pending})
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                                    <h3 className="text-base font-extrabold text-slate-900 mb-3">Payment Analytics</h3>
                                    {analytics.monthlyPayments.length === 0 ? (
                                        <p className="text-sm text-slate-500">No payment records available in database.</p>
                                    ) : (
                                        <div className="space-y-2">
                                            {analytics.monthlyPayments.map((p) => (
                                                <div key={p.month} className="flex items-center justify-between text-sm py-2 border-b border-slate-100">
                                                    <span className="font-bold text-slate-700">{p.month}</span>
                                                    <span className="text-xs text-slate-700">
                                                        {p.count} txns • <strong>₹{p.amount}</strong>
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {loading && (
                        <p className="text-xs text-slate-400 text-right">Syncing with MongoDB...</p>
                    )}
                </main>
            </div>

            {/* Citizen Details Modal */}
            {selectedCitizen && (
                <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                            <h3 className="text-lg font-extrabold text-slate-900">Citizen Details</h3>
                            <button type="button" onClick={() => setSelectedCitizen(null)} className="text-slate-500 font-bold cursor-pointer">✕</button>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                            <div><strong className="block text-slate-400">Name</strong>{selectedCitizen.name || "—"}</div>
                            <div><strong className="block text-slate-400">Email</strong>{selectedCitizen.emailid}</div>
                            <div><strong className="block text-slate-400">Contact</strong>{selectedCitizen.contact || "—"}</div>
                            <div><strong className="block text-slate-400">City</strong>{selectedCitizen.city || "—"}</div>
                            <div><strong className="block text-slate-400">Aadhaar No</strong>{selectedCitizen.acardno || "Not submitted"}</div>
                            <div><strong className="block text-slate-400">DOB / Gender</strong>{selectedCitizen.dob || "—"} / {selectedCitizen.gender || "—"}</div>
                            <div className="col-span-2"><strong className="block text-slate-400">Address</strong>{selectedCitizen.address || "—"}</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Vendor Review Modal */}
            {selectedVendor && (
                <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="text-xl font-extrabold text-slate-900">{selectedVendor.business}</h3>
                                <p className="text-xs text-slate-500">{selectedVendor.emailid}</p>
                            </div>
                            <button type="button" onClick={() => setSelectedVendor(null)} className="text-slate-500 font-bold cursor-pointer">✕</button>
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl">
                            <div><strong className="block text-slate-400">Owner</strong>{selectedVendor.name}</div>
                            <div><strong className="block text-slate-400">Phone</strong>{selectedVendor.contact}</div>
                            <div><strong className="block text-slate-400">City / Area</strong>{selectedVendor.city} {selectedVendor.area ? `(${selectedVendor.area})` : ""}</div>
                            <div><strong className="block text-slate-400">Established</strong>{selectedVendor.estd || "—"}</div>
                            <div className="col-span-2"><strong className="block text-slate-400">Address</strong>{selectedVendor.address}</div>
                            <div className="col-span-2"><strong className="block text-slate-400">Description</strong>{selectedVendor.description || "—"}</div>
                            <div className="col-span-2"><strong className="block text-slate-400">Categories</strong>{(selectedVendor.selectedCategories || []).join(", ")}</div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs font-bold text-slate-600 mb-1.5">Business Logo / Shop Image</p>
                                {selectedVendor.shoppicurl && selectedVendor.shoppicurl !== "nopic.jpg" ? (
                                    <img src={selectedVendor.shoppicurl} alt="Shop" className="w-full h-40 object-cover rounded-xl border border-slate-200" />
                                ) : (
                                    <div className="h-28 rounded-xl bg-slate-100 flex items-center justify-center text-xs text-slate-400">No Image</div>
                                )}
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-600 mb-1.5">Supporting Certificate</p>
                                {selectedVendor.certpicurl && selectedVendor.certpicurl !== "nopic.jpg" ? (
                                    <a href={selectedVendor.certpicurl} target="_blank" rel="noreferrer" className="block">
                                        <img src={selectedVendor.certpicurl} alt="Certificate" className="w-full h-40 object-cover rounded-xl border border-slate-200" />
                                    </a>
                                ) : (
                                    <div className="h-28 rounded-xl bg-slate-100 flex items-center justify-center text-xs text-slate-400">No Certificate</div>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setRejectTarget({ type: "vendor", id: selectedVendor._id, label: selectedVendor.business || selectedVendor.name })}
                                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                            >
                                Reject with Reason
                            </button>
                            <button
                                type="button"
                                onClick={() => handleApproveVendor(selectedVendor._id)}
                                className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                            >
                                Approve Vendor
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Event Details Modal */}
            {selectedEvent && (
                <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                            <h3 className="text-lg font-extrabold text-slate-900">{selectedEvent.title}</h3>
                            <button type="button" onClick={() => setSelectedEvent(null)} className="text-slate-500 font-bold cursor-pointer">✕</button>
                        </div>
                        <p className="text-sm text-slate-600">{selectedEvent.description || "No description provided."}</p>
                        <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl">
                            <div><strong className="block text-slate-400">Category</strong>{selectedEvent.category}</div>
                            <div><strong className="block text-slate-400">Date</strong>{selectedEvent.date ? new Date(selectedEvent.date).toLocaleDateString() : "TBA"}</div>
                            <div><strong className="block text-slate-400">Location</strong>{selectedEvent.location}</div>
                            <div><strong className="block text-slate-400">Organizer</strong>{selectedEvent.vendorEmail || "Admin"}</div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setRejectTarget({ type: "event", id: selectedEvent._id, label: selectedEvent.title })}
                                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                            >
                                Reject
                            </button>
                            <button
                                type="button"
                                onClick={() => handleApproveEvent(selectedEvent._id)}
                                className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                            >
                                Approve Event
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Rejection Reason Modal */}
            {rejectTarget && (
                <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
                    <form onSubmit={handleSubmitReject} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
                        <h3 className="text-lg font-extrabold text-slate-900">
                            Reject {rejectTarget.type === "vendor" ? "Vendor" : "Event"}
                        </h3>
                        <p className="text-xs text-slate-500">
                            Provide a clear reason for rejecting <strong>{rejectTarget.label}</strong>:
                        </p>
                        <textarea
                            required
                            rows={3}
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Enter rejection reason..."
                            className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setRejectTarget(null);
                                    setRejectReason("");
                                }}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                            >
                                Confirm Reject
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Admin Create Event Modal */}
            {createEventModal && (
                <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
                    <form onSubmit={handleCreateAdminEvent} className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-3.5 shadow-2xl">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-extrabold text-slate-900">Create Approved Event</h3>
                            <button type="button" onClick={() => setCreateEventModal(false)} className="text-slate-500 font-bold cursor-pointer">✕</button>
                        </div>
                        <input
                            type="text"
                            required
                            placeholder="Event Title *"
                            value={newEventForm.title}
                            onChange={(e) => setNewEventForm((p) => ({ ...p, title: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                        />
                        <div className="grid grid-cols-2 gap-3">
                            <select
                                value={newEventForm.category}
                                onChange={(e) => setNewEventForm((p) => ({ ...p, category: e.target.value }))}
                                className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                            >
                                {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <input
                                type="date"
                                required
                                value={newEventForm.date}
                                onChange={(e) => setNewEventForm((p) => ({ ...p, date: e.target.value }))}
                                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <input
                                type="text"
                                required
                                placeholder="Location / Venue *"
                                value={newEventForm.location}
                                onChange={(e) => setNewEventForm((p) => ({ ...p, location: e.target.value }))}
                                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                            />
                            <input
                                type="text"
                                placeholder="City"
                                value={newEventForm.city}
                                onChange={(e) => setNewEventForm((p) => ({ ...p, city: e.target.value }))}
                                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <input
                                type="number"
                                min="0"
                                placeholder="Price (₹)"
                                value={newEventForm.price}
                                onChange={(e) => setNewEventForm((p) => ({ ...p, price: e.target.value }))}
                                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                            />
                            <input
                                type="text"
                                placeholder="Image URL (optional)"
                                value={newEventForm.image}
                                onChange={(e) => setNewEventForm((p) => ({ ...p, image: e.target.value }))}
                                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <textarea
                            rows={3}
                            placeholder="Description"
                            value={newEventForm.description}
                            onChange={(e) => setNewEventForm((p) => ({ ...p, description: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                        />
                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setCreateEventModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer">
                                Cancel
                            </button>
                            <button type="submit" className="px-5 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold cursor-pointer">
                                Publish Event
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

export default Admin;
