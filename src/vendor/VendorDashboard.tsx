
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import NavBar from "../NavBar";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

interface VendorProfile {
    business: string;
    name: string;
    emailid: string;
    city: string;
    area: string;
    contact: string;
    status: string;
    selectedCategories: string[];
    shoppicurl?: string;
}

interface VendorStats {
    favouriteCount: number;
    averageRating: number;
    totalRatings: number;
}

const CATEGORIES = [
    "Decoration",
    "Photography",
    "Catering",
    "Music",
    "Mehndi",
    "Lighting & Sound",
    "Venue & Hospitality",
    "Event Planning",
];

function VendorDashboard() {
    const { user, refreshSession } = useAuth();

    const [vendor, setVendor] = useState<VendorProfile | null>(null);
    const [stats, setStats] = useState<VendorStats>({
        favouriteCount: 0,
        averageRating: 0,
        totalRatings: 0,
    });

    const [city, setCity] = useState("");
    const [area, setArea] = useState("");
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [notice, setNotice] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    async function loadDashboard() {
        if (!user?.emailid) return;

        setLoading(true);

        try {
            const vendorResp = await api.post("/vendor/find", {
                emailid: user.emailid,
            });

            if (vendorResp.data?.status && vendorResp.data?.doc) {
                const doc = vendorResp.data.doc;

                setVendor(doc);
                setCity(doc.city || "");
                setArea(doc.area || "");
                setSelectedCategories(doc.selectedCategories || []);
            }

            // Fetch engagement statistics independently
            try {
                const statsResp = await api.get("/rating/my-stats");

                if (statsResp.data?.status) {
                    setStats({
                        favouriteCount: statsResp.data.favouriteCount || 0,
                        averageRating: statsResp.data.averageRating || 0,
                        totalRatings: statsResp.data.totalRatings || 0,
                    });
                }
            } catch (statsError) {
                console.error("Unable to load vendor statistics:", statsError);
            }
        } catch (err) {
            console.error("Unable to load vendor dashboard:", err);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        async function initialize() {
            await refreshSession();
            await loadDashboard();
        }

        initialize();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function handleUpdateDetails(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setNotice(null);

        if (!city.trim()) {
            setNotice({ type: "error", text: "Please enter your city." });
            return;
        }

        if (selectedCategories.length === 0) {
            setNotice({
                type: "error",
                text: "Please select at least one business category.",
            });
            return;
        }

        setSaving(true);

        try {
            const resp = await api.post("/vendor/update-business-details", {
                city: city.trim(),
                area: area.trim(),
                selectedCategories,
            });

            if (resp.data?.status) {
                setVendor(resp.data.doc);

                setNotice({
                    type: "success",
                    text: resp.data.msg || "Business details updated successfully.",
                });
            }
        } catch (err: any) {
            setNotice({
                type: "error",
                text:
                    err?.response?.data?.msg ||
                    "Unable to update business details.",
            });
        } finally {
            setSaving(false);
        }
    }

    function toggleCategory(category: string) {
        setSelectedCategories((previous) =>
            previous.includes(category)
                ? previous.filter((item) => item !== category)
                : [...previous, category]
        );
    }

    if (loading) {
        return (
            <>
                <NavBar page="vendor" />
                <main className="min-h-screen flex items-center justify-center bg-slate-50">
                    <p className="text-slate-600 font-medium">
                        Loading Vendor Dashboard...
                    </p>
                </main>
            </>
        );
    }

    if (!vendor || vendor.status !== "Approved") {
        return <Navigate to="/vendor-reg" replace />;
    }

    return (
        <>
            <NavBar page="vendor" />

            <main className="min-h-[calc(100vh-72px)] bg-slate-50 py-8 px-4">
                <div className="max-w-6xl mx-auto space-y-6">

                    {/* Business Header */}
                    <div className="bg-gradient-to-r from-violet-700 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-400/20 text-emerald-100 border border-emerald-300/30">
                            Approved Vendor Partner
                        </span>

                        <h1 className="text-2xl sm:text-3xl font-extrabold mt-3">
                            {vendor.business || user?.name || "Vendor Dashboard"}
                        </h1>

                        <p className="text-violet-100 text-sm mt-2">
                            {vendor.city}
                            {vendor.area ? ` • ${vendor.area}` : ""}
                            {" • "}
                            {user?.emailid}
                        </p>
                    </div>

                    {/* Vendor Engagement */}
                    <section>
                        <h2 className="text-lg font-extrabold text-slate-900 mb-3">
                            Vendor Engagement
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                                <p className="text-xs font-bold uppercase tracking-wider text-rose-500">
                                    Total Favourites
                                </p>
                                <p className="text-3xl font-extrabold text-slate-900 mt-2">
                                    {stats.favouriteCount}
                                </p>
                            </div>

                            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                                <p className="text-xs font-bold uppercase tracking-wider text-amber-500">
                                    Average Rating
                                </p>
                                <p className="text-3xl font-extrabold text-slate-900 mt-2">
                                    ⭐ {stats.averageRating.toFixed(1)} / 5
                                </p>
                            </div>

                            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                                <p className="text-xs font-bold uppercase tracking-wider text-indigo-500">
                                    Total Ratings
                                </p>
                                <p className="text-3xl font-extrabold text-slate-900 mt-2">
                                    {stats.totalRatings}
                                </p>
                            </div>

                        </div>
                    </section>

                    {/* Update Business Details */}
                    <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">

                        <div className="mb-6">
                            <h2 className="text-xl font-extrabold text-slate-900">
                                Update Business Details
                            </h2>
                            <p className="text-sm text-slate-500 mt-1">
                                Update your business categories and operating location.
                            </p>
                        </div>

                        {notice && (
                            <div
                                className={`mb-5 rounded-xl px-4 py-3 text-sm border ${
                                    notice.type === "success"
                                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                        : "bg-rose-50 border-rose-200 text-rose-800"
                                }`}
                            >
                                {notice.text}
                            </div>
                        )}

                        <form onSubmit={handleUpdateDetails} className="space-y-6">

                            {/* Categories */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-3">
                                    Business Categories
                                </label>

                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                    {CATEGORIES.map((category) => (
                                        <label
                                            key={category}
                                            className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer transition ${
                                                selectedCategories.includes(category)
                                                    ? "border-violet-400 bg-violet-50 text-violet-800"
                                                    : "border-slate-200 hover:bg-slate-50"
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={selectedCategories.includes(category)}
                                                onChange={() => toggleCategory(category)}
                                                className="accent-violet-600"
                                            />
                                            <span className="text-sm font-medium">
                                                {category}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* City and Area */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">
                                        City *
                                    </label>

                                    <input
                                        type="text"
                                        value={city}
                                        onChange={(e) => setCity(e.target.value)}
                                        required
                                        placeholder="Enter your city"
                                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">
                                        Locality / Area
                                    </label>

                                    <input
                                        type="text"
                                        value={area}
                                        onChange={(e) => setArea(e.target.value)}
                                        placeholder="Enter your locality"
                                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end border-t border-slate-100 pt-5">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-7 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold hover:brightness-105 disabled:opacity-60"
                                >
                                    {saving ? "Updating..." : "Update Details"}
                                </button>
                            </div>

                        </form>
                    </section>

                </div>
            </main>
        </>
    );
}

export default VendorDashboard;
