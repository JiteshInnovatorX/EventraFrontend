import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import NavBar from "../NavBar";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

interface VendorProfile {
    business: string;
    name: string;
    emailid: string;
    city: string;
    contact: string;
    status: string;
    selectedCategories: string[];
    shoppicurl?: string;
}

interface VendorEventItem {
    _id: string;
    title: string;
    category: string;
    date: string;
    location: string;
    city: string;
    price: number;
    status: string;
    rejectionReason?: string;
    image?: string;
}

const EVENT_CATEGORIES = [
    "Music and Entertainment",
    "Sports",
    "Technology",
    "Education",
    "Business",
    "Cultural Events",
];

function VendorDashboard() {
    const { user, refreshSession } = useAuth();
    const [vendor, setVendor] = useState<VendorProfile | null>(null);
    const [events, setEvents] = useState<VendorEventItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

    // New event form state
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("Music and Entertainment");
    const [date, setDate] = useState("");
    const [location, setLocation] = useState("");
    const [city, setCity] = useState("");
    const [price, setPrice] = useState("0");
    const [description, setDescription] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);

    async function loadDashboard() {
        if (!user?.emailid) return;
        setLoading(true);
        try {
            const [vendorResp, eventsResp] = await Promise.all([
                api.post("/vendor/find", { emailid: user.emailid }),
                api.get("/event/my-events"),
            ]);
            if (vendorResp.data?.status && vendorResp.data?.doc) {
                setVendor(vendorResp.data.doc);
            }
            if (eventsResp.data?.status) {
                setEvents(eventsResp.data.events || []);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        refreshSession().then(() => loadDashboard());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!loading && vendor && vendor.status !== "Approved") {
        return <Navigate to="/vendor-reg" replace />;
    }

    async function handleCreateEvent(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setNotice(null);
        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append("title", title);
            formData.append("category", category);
            formData.append("date", date);
            formData.append("location", location);
            formData.append("city", city || vendor?.city || "");
            formData.append("price", price || "0");
            formData.append("description", description);
            if (imageFile) {
                formData.append("image", imageFile);
            }

            const resp = await api.post("/event/create", formData);
            if (resp.data?.status) {
                setNotice({ type: "success", text: resp.data.msg || "Event submitted for Admin approval." });
                setTitle("");
                setDate("");
                setLocation("");
                setDescription("");
                setImageFile(null);
                loadDashboard();
            }
        } catch (err: any) {
            setNotice({
                type: "error",
                text: err?.response?.data?.msg || "Failed to submit event.",
            });
        } finally {
            setSubmitting(false);
        }
    }

    const approvedCount = events.filter((e) => e.status === "Approved").length;
    const pendingCount = events.filter((e) => e.status === "Pending").length;

    return (
        <>
            <NavBar page="vendor" />
            <main className="min-h-[calc(100vh-72px)] bg-slate-50 py-8 px-4">
                <div className="max-w-6xl mx-auto space-y-6">
                    {/* Vendor Header */}
                    <div className="bg-gradient-to-r from-violet-700 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        <div>
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-400/20 text-emerald-100 border border-emerald-300/30">
                                Approved Vendor Partner
                            </span>
                            <h1 className="text-2xl sm:text-3xl font-extrabold mt-3">
                                {vendor?.business || user?.name || "Vendor Dashboard"}
                            </h1>
                            <p className="text-violet-100 text-sm mt-1">
                                {vendor?.city ? `${vendor.city} • ` : ""}{user?.emailid}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link
                                to="/vendor-reg"
                                className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition-colors"
                            >
                                Edit Business Profile
                            </Link>
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Submitted Events</p>
                            <p className="text-3xl font-extrabold text-slate-900 mt-1">{events.length}</p>
                        </div>
                        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Approved &amp; Live</p>
                            <p className="text-3xl font-extrabold text-emerald-700 mt-1">{approvedCount}</p>
                        </div>
                        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                            <p className="text-xs font-bold uppercase tracking-wider text-amber-600">Pending Admin Review</p>
                            <p className="text-3xl font-extrabold text-amber-600 mt-1">{pendingCount}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                        {/* Submit Event Form */}
                        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs h-fit">
                            <h2 className="text-lg font-extrabold text-slate-900 mb-1">Submit New Event</h2>
                            <p className="text-xs text-slate-500 mb-4">
                                Events submitted here go to the Eventra Admin for approval before appearing on the homepage.
                            </p>

                            {notice && (
                                <div
                                    className={`mb-4 rounded-xl px-4 py-3 text-sm ${
                                        notice.type === "success"
                                            ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                                            : "bg-rose-50 border border-rose-200 text-rose-800"
                                    }`}
                                >
                                    {notice.text}
                                </div>
                            )}

                            <form onSubmit={handleCreateEvent} className="space-y-3.5">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-1">Event Title *</label>
                                    <input
                                        type="text"
                                        required
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="e.g. Summer Music Fest 2026"
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-1">Category *</label>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                                    >
                                        {EVENT_CATEGORIES.map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-1">Event Date *</label>
                                        <input
                                            type="date"
                                            required
                                            value={date}
                                            onChange={(e) => setDate(e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-1">Ticket Price (₹)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={price}
                                            onChange={(e) => setPrice(e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-1">Venue / Location *</label>
                                        <input
                                            type="text"
                                            required
                                            value={location}
                                            onChange={(e) => setLocation(e.target.value)}
                                            placeholder="Grand Arena"
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-1">City</label>
                                        <input
                                            type="text"
                                            value={city}
                                            onChange={(e) => setCity(e.target.value)}
                                            placeholder={vendor?.city || "City"}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-1">Description</label>
                                    <textarea
                                        rows={3}
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="Highlights, schedule, and inclusions..."
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-1">Event Cover Image</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                                        className="w-full text-xs text-slate-600"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold hover:brightness-105 disabled:opacity-60 cursor-pointer"
                                >
                                    {submitting ? "Submitting Event..." : "Submit Event for Approval"}
                                </button>
                            </form>
                        </div>

                        {/* Submitted Events List */}
                        <div className="lg:col-span-3 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
                            <h2 className="text-lg font-extrabold text-slate-900 mb-4">Your Submitted Events</h2>
                            {loading ? (
                                <p className="text-sm text-slate-500">Loading events...</p>
                            ) : events.length === 0 ? (
                                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                    <p className="text-sm font-semibold text-slate-700">No events submitted yet</p>
                                    <p className="text-xs text-slate-500 mt-1">Use the form to submit your first event to Eventra.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {events.map((ev) => (
                                        <div
                                            key={ev._id}
                                            className="p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                        >
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-bold text-slate-900 text-sm">{ev.title}</h3>
                                                    <span
                                                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                                            ev.status === "Approved"
                                                                ? "bg-emerald-100 text-emerald-700"
                                                                : ev.status === "Rejected"
                                                                ? "bg-rose-100 text-rose-700"
                                                                : "bg-amber-100 text-amber-700"
                                                        }`}
                                                    >
                                                        {ev.status}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-500 mt-1">
                                                    {ev.category} • {new Date(ev.date).toLocaleDateString()} • {ev.location}
                                                </p>
                                                {ev.status === "Rejected" && ev.rejectionReason && (
                                                    <p className="text-xs text-rose-600 mt-1">
                                                        Reason: {ev.rejectionReason}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}

export default VendorDashboard;
