import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import NavBar from "./NavBar";
import api from "./utils/api";

interface FeaturedEvent {
    _id: string;
    title: string;
    description?: string;
    category: string;
    date: string;
    location: string;
    city?: string;
    image?: string;
    price?: number;
    vendorName?: string;
}

interface PlatformStats {
    totalCitizens: number;
    totalVendors: number;
    totalEvents: number;
    successfulRegistrations: number;
}

const CATEGORIES = [
    {
        name: "Music and Entertainment",
        desc: "Live concerts, DJ nights, festivals, and cultural shows.",
        badge: "Live Audio",
        color: "from-violet-500 to-fuchsia-500",
    },
    {
        name: "Sports",
        desc: "Tournaments, marathons, fitness expos, and leagues.",
        badge: "Athletics",
        color: "from-emerald-500 to-teal-500",
    },
    {
        name: "Technology",
        desc: "Hackathons, AI summits, dev conferences, and workshops.",
        badge: "Innovation",
        color: "from-blue-500 to-indigo-600",
    },
    {
        name: "Education",
        desc: "Seminars, career fairs, academic bootcamps, and lectures.",
        badge: "Learning",
        color: "from-amber-500 to-orange-500",
    },
    {
        name: "Business",
        desc: "Networking mixers, product launches, and trade expos.",
        badge: "Corporate",
        color: "from-slate-700 to-slate-900",
    },
    {
        name: "Cultural Events",
        desc: "Heritage festivals, art exhibitions, food fairs, and celebrations.",
        badge: "Heritage",
        color: "from-rose-500 to-pink-600",
    },
];

const CURRENT_YEAR = new Date().getFullYear();

function AnimatedCounter({ target }: { target: number }) {
    const [display, setDisplay] = useState(0);
    const ref = useRef<HTMLSpanElement | null>(null);
    const animatedRef = useRef(false);

    useEffect(() => {
        if (target === 0) {
            return;
        }
        const el = ref.current;
        if (!el) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting && !animatedRef.current) {
                    animatedRef.current = true;
                    const duration = 900;
                    const start = performance.now();
                    const step = (now: number) => {
                        const progress = Math.min((now - start) / duration, 1);
                        const eased = 1 - Math.pow(1 - progress, 3);
                        setDisplay(Math.round(eased * target));
                        if (progress < 1) {
                            requestAnimationFrame(step);
                        }
                    };
                    requestAnimationFrame(step);
                }
            },
            { threshold: 0.2 }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [target]);

    return <span ref={ref}>{(target === 0 ? 0 : display).toLocaleString()}</span>;
}

function MainPage() {
    const [events, setEvents] = useState<FeaturedEvent[]>([]);
    const [stats, setStats] = useState<PlatformStats>({
        totalCitizens: 0,
        totalVendors: 0,
        totalEvents: 0,
        successfulRegistrations: 0,
    });
    const [loadingEvents, setLoadingEvents] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string>("All");
    const [activeEvent, setActiveEvent] = useState<FeaturedEvent | null>(null);

    useEffect(() => {
        let mounted = true;
        api.get("/event/featured")
            .then((resp) => {
                if (!mounted) return;
                if (resp.data?.status) {
                    setEvents(resp.data.events || []);
                    if (resp.data.stats) {
                        setStats(resp.data.stats);
                    }
                }
            })
            .catch(() => {
                // Keep empty state gracefully if backend is unreachable
            })
            .finally(() => {
                if (mounted) setLoadingEvents(false);
            });

        return () => {
            mounted = false;
        };
    }, []);

    useEffect(() => {
        const sections = document.querySelectorAll(".reveal-section");
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                    }
                });
            },
            { threshold: 0.12 }
        );
        sections.forEach((sec) => observer.observe(sec));
        return () => observer.disconnect();
    }, []);

    const filteredEvents =
        selectedCategory === "All"
            ? events
            : events.filter((ev) => ev.category === selectedCategory);

    return (
        <div className="min-h-screen bg-white text-slate-900">
            <NavBar page="main" />

            {/* 1. HERO SECTION */}
            <section className="relative overflow-hidden bg-gradient-to-br from-[#1b1235] via-[#2b1a5c] to-[#191432] text-white">
                {/* Ambient Animated Blobs */}
                <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-violet-500/25 blur-3xl animate-float-slow" />
                <div className="pointer-events-none absolute -bottom-24 right-0 w-[420px] h-[420px] rounded-full bg-indigo-400/20 blur-3xl animate-float-slow" />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    <div className="lg:col-span-7 space-y-6">
                        <div className="animate-fade-up inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold tracking-wide text-violet-200">
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            Verified Citizens, Trusted Vendors, Seamless Events
                        </div>

                        <h1 className="animate-fade-up-delay-1 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
                            Orchestrate Every{" "}
                            <span className="bg-gradient-to-r from-violet-300 via-fuchsia-200 to-indigo-200 bg-clip-text text-transparent">
                                Unforgettable Event
                            </span>{" "}
                            with Eventra
                        </h1>

                        <p className="animate-fade-up-delay-2 text-base sm:text-lg text-violet-100/85 max-w-2xl leading-relaxed">
                            Eventra connects event organizers and citizens with Admin-verified vendors, curated local experiences, and streamlined onboarding — all from one unified platform.
                        </p>

                        <div className="animate-fade-up-delay-2 flex flex-wrap gap-4 pt-2">
                            <a
                                href="#featured-events"
                                className="px-7 py-3.5 rounded-2xl bg-white text-violet-950 font-bold text-sm shadow-lg hover:bg-violet-50 hover:-translate-y-0.5 transition-all"
                            >
                                Explore Events
                            </a>
                            <Link
                                to="/signup?role=vendor"
                                className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 border border-violet-400/40 text-white font-bold text-sm shadow-lg hover:brightness-110 hover:-translate-y-0.5 transition-all"
                            >
                                Become a Vendor
                            </Link>
                            <Link
                                to="/events"
                                className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm transition-all"
                            >
                                Find Vendors by City →
                            </Link>
                        </div>
                    </div>

                    {/* Hero Visual Card */}
                    <div className="lg:col-span-5">
                        <div className="relative rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 p-6 shadow-2xl">
                            <img
                                src="/signup-image.png"
                                alt="Eventra Platform Showcase"
                                className="w-full h-64 object-contain mx-auto drop-shadow-2xl"
                            />
                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <div className="rounded-2xl bg-white/10 p-3.5 border border-white/10">
                                    <p className="text-[11px] uppercase tracking-wider text-violet-200 font-semibold">
                                        OTP Verified
                                    </p>
                                    <p className="text-sm font-bold text-white mt-0.5">
                                        Citizens &amp; Vendors
                                    </p>
                                </div>
                                <div className="rounded-2xl bg-white/10 p-3.5 border border-white/10">
                                    <p className="text-[11px] uppercase tracking-wider text-violet-200 font-semibold">
                                        Admin Curated
                                    </p>
                                    <p className="text-sm font-bold text-white mt-0.5">
                                        Approved Listings
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. PLATFORM STATISTICS (REAL MONGODB DATA) */}
            <section className="reveal-section bg-violet-50/60 border-b border-violet-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                        {[
                            { label: "Total Citizens", value: stats.totalCitizens, accent: "text-violet-700" },
                            { label: "Approved Vendors", value: stats.totalVendors, accent: "text-indigo-700" },
                            { label: "Live Events", value: stats.totalEvents, accent: "text-fuchsia-700" },
                            { label: "Successful Registrations", value: stats.successfulRegistrations, accent: "text-emerald-700" },
                        ].map((stat) => (
                            <div
                                key={stat.label}
                                className="bg-white rounded-2xl p-6 border border-violet-100 shadow-xs hover:shadow-md transition-shadow text-center"
                            >
                                <div className={`text-3xl sm:text-4xl font-extrabold ${stat.accent}`}>
                                    <AnimatedCounter target={stat.value} />
                                </div>
                                <p className="mt-1.5 text-xs sm:text-sm font-semibold text-slate-600">
                                    {stat.label}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 3. INTERACTIVE EVENT CATEGORIES */}
            <section className="reveal-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                    <div>
                        <span className="text-xs font-extrabold uppercase tracking-widest text-violet-600">
                            Curated Experiences
                        </span>
                        <h2 className="text-3xl font-extrabold text-slate-900 mt-1">
                            Browse Event Categories
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={() => setSelectedCategory("All")}
                        className={`self-start px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            selectedCategory === "All"
                                ? "bg-violet-600 text-white border-violet-600"
                                : "bg-white text-slate-700 border-slate-200 hover:border-violet-300"
                        }`}
                    >
                        Show All Categories
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {CATEGORIES.map((cat) => {
                        const active = selectedCategory === cat.name;
                        return (
                            <button
                                key={cat.name}
                                type="button"
                                onClick={() => {
                                    setSelectedCategory(active ? "All" : cat.name);
                                    document.getElementById("featured-events")?.scrollIntoView({ behavior: "smooth" });
                                }}
                                className={`text-left group p-6 rounded-2xl border transition-all cursor-pointer ${
                                    active
                                        ? "border-violet-600 bg-violet-50/70 shadow-md -translate-y-0.5"
                                        : "border-slate-200 bg-white hover:border-violet-300 hover:shadow-md hover:-translate-y-0.5"
                                }`}
                            >
                                <div className="flex items-center justify-between mb-3">
                                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold text-white bg-gradient-to-r ${cat.color}`}>
                                        {cat.badge}
                                    </span>
                                    <span className="text-xs font-bold text-violet-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                        Filter →
                                    </span>
                                </div>
                                <h3 className="text-lg font-extrabold text-slate-900">{cat.name}</h3>
                                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{cat.desc}</p>
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* 4. FEATURED EVENTS */}
            <section id="featured-events" className="reveal-section bg-slate-50 border-y border-slate-200/70 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                        <div>
                            <span className="text-xs font-extrabold uppercase tracking-widest text-violet-600">
                                Live on Eventra
                            </span>
                            <h2 className="text-3xl font-extrabold text-slate-900 mt-1">
                                Featured Events
                                {selectedCategory !== "All" && (
                                    <span className="ml-2 text-lg font-bold text-violet-600">
                                        • {selectedCategory}
                                    </span>
                                )}
                            </h2>
                        </div>
                        <Link
                            to="/events"
                            className="inline-flex items-center px-5 py-2.5 rounded-xl bg-white border border-violet-200 text-violet-700 text-sm font-bold hover:bg-violet-50 transition-colors"
                        >
                            Search Local Vendors →
                        </Link>
                    </div>

                    {loadingEvents ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[1, 2, 3].map((n) => (
                                <div key={n} className="h-80 rounded-2xl bg-white border border-slate-200 animate-pulse" />
                            ))}
                        </div>
                    ) : filteredEvents.length === 0 ? (
                        <div className="bg-white rounded-3xl border border-dashed border-violet-200 p-12 text-center">
                            <h3 className="text-xl font-extrabold text-slate-900">
                                {selectedCategory === "All"
                                    ? "No Approved Events Published Yet"
                                    : `No ${selectedCategory} Events Found Yet`}
                            </h3>
                            <p className="text-sm text-slate-500 mt-2 max-w-lg mx-auto">
                                Approved events submitted by verified vendors or Eventra admins appear here automatically. Meanwhile, discover verified vendors across your city!
                            </p>
                            <div className="mt-6 flex flex-wrap justify-center gap-3">
                                {selectedCategory !== "All" && (
                                    <button
                                        type="button"
                                        onClick={() => setSelectedCategory("All")}
                                        className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                                    >
                                        Reset Category Filter
                                    </button>
                                )}
                                <Link
                                    to="/events"
                                    className="px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-bold hover:bg-violet-700"
                                >
                                    Browse Event Vendors
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredEvents.map((ev) => (
                                <div
                                    key={ev._id}
                                    className="group bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col"
                                >
                                    <div className="h-48 bg-gradient-to-br from-violet-100 to-indigo-100 relative overflow-hidden">
                                        {ev.image ? (
                                            <img
                                                src={ev.image}
                                                alt={ev.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-violet-700 font-extrabold text-3xl">
                                                {ev.title.charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                        <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-violet-700 shadow-xs">
                                            {ev.category}
                                        </span>
                                    </div>
                                    <div className="p-6 flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="text-lg font-extrabold text-slate-900 line-clamp-1">
                                                {ev.title}
                                            </h3>
                                            <p className="text-xs font-semibold text-violet-700 mt-1.5">
                                                {ev.date ? new Date(ev.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Upcoming"}
                                            </p>
                                            <p className="text-sm text-slate-500 mt-1">
                                                {ev.location}{ev.city ? `, ${ev.city}` : ""}
                                            </p>
                                        </div>
                                        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                                            <span className="text-sm font-extrabold text-slate-900">
                                                {ev.price && ev.price > 0 ? `₹${ev.price}` : "Free Entry"}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setActiveEvent(ev)}
                                                className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-700 cursor-pointer transition-colors"
                                            >
                                                View Details
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* 5. HOW EVENTRA WORKS */}
            <section className="reveal-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <span className="text-xs font-extrabold uppercase tracking-widest text-violet-600">
                        Simple 3-Step Flow
                    </span>
                    <h2 className="text-3xl font-extrabold text-slate-900 mt-1">How Eventra Works</h2>
                    <p className="text-sm text-slate-500 mt-2">
                        Designed for speed, trust, and effortless coordination across Citizens and Vendors.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        {
                            step: "01",
                            title: "Discover Events",
                            desc: "Explore curated events across Music, Sports, Technology, Education, Business, and Cultural categories.",
                        },
                        {
                            step: "02",
                            title: "Register for Events",
                            desc: "Create your OTP-verified Citizen account, complete your profile, and connect with trusted local vendors.",
                        },
                        {
                            step: "03",
                            title: "Participate and Enjoy",
                            desc: "Attend seamlessly with verified organizers, clear event details, and dependable vendor services.",
                        },
                    ].map((item) => (
                        <div
                            key={item.step}
                            className="p-7 rounded-3xl border border-violet-100 bg-gradient-to-b from-white to-violet-50/40 shadow-xs hover:shadow-md transition-all"
                        >
                            <span className="inline-flex w-11 h-11 rounded-2xl bg-violet-600 text-white font-extrabold text-sm items-center justify-center shadow-sm">
                                {item.step}
                            </span>
                            <h3 className="text-xl font-extrabold text-slate-900 mt-5">{item.title}</h3>
                            <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 6. VENDOR PROMOTION SECTION */}
            <section className="reveal-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="rounded-3xl bg-gradient-to-r from-violet-700 via-indigo-700 to-purple-800 p-8 sm:p-12 text-white shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-8 space-y-4">
                        <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider text-violet-100">
                            For Event Businesses
                        </span>
                        <h2 className="text-3xl sm:text-4xl font-extrabold">
                            Grow Your Event Business with Eventra
                        </h2>
                        <p className="text-sm sm:text-base text-violet-100/90 max-w-2xl leading-relaxed">
                            Showcase your Decoration, Photography, Catering, Music, or Event Planning services to verified citizens in your city. Complete OTP verification, submit your business profile, and get Admin-approved to publish events and receive inquiries.
                        </p>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-violet-100 pt-1">
                            <li>✓ Verified Vendor Trust Badge</li>
                            <li>✓ City &amp; Service Search Visibility</li>
                            <li>✓ Dedicated Vendor Event Dashboard</li>
                            <li>✓ Admin-Reviewed Quality Listings</li>
                        </ul>
                    </div>
                    <div className="lg:col-span-4 flex lg:justify-end">
                        <Link
                            to="/signup?role=vendor"
                            className="px-8 py-4 rounded-2xl bg-white text-violet-950 font-extrabold text-sm shadow-lg hover:bg-violet-50 hover:-translate-y-0.5 transition-all"
                        >
                            Become a Vendor →
                        </Link>
                    </div>
                </div>
            </section>

            {/* 7. TESTIMONIALS + ABOUT EVENTRA */}
            <section className="reveal-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-5 space-y-4">
                    <span className="text-xs font-extrabold uppercase tracking-widest text-violet-600">
                        About Eventra
                    </span>
                    <h2 className="text-3xl font-extrabold text-slate-900">
                        Built for Reliable Local Event Ecosystems
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                        Eventra brings structure and trust to community and commercial events. Every Citizen and Vendor verifies their email via OTP, Citizens can streamline KYC with AI-assisted Aadhaar reading, and our Admin governance layer reviews Vendor credentials and event submissions before they go live.
                    </p>
                    <div className="pt-2 space-y-2 text-sm text-slate-700">
                        <p><strong>Email:</strong> support@eventra.platform</p>
                        <p><strong>Hours:</strong> Mon – Sat, 9:00 AM – 7:00 PM IST</p>
                        <p><strong>Coverage:</strong> Multi-city vendor &amp; event network</p>
                    </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {[
                        {
                            quote: "Finding verified decorators and caterers in our city took minutes instead of days. The category search is super intuitive.",
                            author: "Ananya Sharma",
                            role: "Citizen Organizer",
                        },
                        {
                            quote: "After email OTP verification and Admin approval, our photography studio started appearing directly for local wedding searches.",
                            author: "Rohan Verma",
                            role: "Approved Event Vendor",
                        },
                    ].map((t) => (
                        <div
                            key={t.author}
                            className="p-6 rounded-3xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between"
                        >
                            <p className="text-sm text-slate-700 leading-relaxed italic">“{t.quote}”</p>
                            <div className="mt-5 pt-4 border-t border-slate-200">
                                <p className="text-sm font-bold text-slate-900">{t.author}</p>
                                <p className="text-xs font-semibold text-violet-600">{t.role}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 8. FOOTER */}
            <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="md:col-span-2 space-y-3">
                        <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-lg bg-violet-600 text-white flex items-center justify-center font-extrabold">
                                E
                            </span>
                            <span className="text-lg font-extrabold text-white">Eventra</span>
                        </div>
                        <p className="text-sm text-slate-400 max-w-md leading-relaxed">
                            Modern Event Management Platform connecting verified Citizens, Admin-approved Vendors, and memorable community experiences.
                        </p>
                    </div>

                    <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Platform</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                            <li><Link to="/events" className="hover:text-white transition-colors">Find Vendors</Link></li>
                            <li><Link to="/signup" className="hover:text-white transition-colors">Signup</Link></li>
                            <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Connect</h4>
                        <ul className="space-y-2 text-sm text-slate-400">
                            <li>support@eventra.platform</li>
                            <li>Instagram • LinkedIn • X</li>
                            <li>Verified Vendor Network</li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
                    © {CURRENT_YEAR} Eventra. All rights reserved.
                </div>
            </footer>

            {/* EVENT DETAILS MODAL */}
            {activeEvent && (
                <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
                        {activeEvent.image && (
                            <img
                                src={activeEvent.image}
                                alt={activeEvent.title}
                                className="w-full h-52 object-cover"
                            />
                        )}
                        <div className="p-6 space-y-3">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-violet-100 text-violet-700">
                                        {activeEvent.category}
                                    </span>
                                    <h3 className="text-2xl font-extrabold text-slate-900 mt-2">
                                        {activeEvent.title}
                                    </h3>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setActiveEvent(null)}
                                    className="px-3 py-1 rounded-lg bg-slate-100 text-slate-600 font-bold hover:bg-slate-200 cursor-pointer"
                                >
                                    ✕
                                </button>
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed">
                                {activeEvent.description || "Join this curated event hosted on Eventra."}
                            </p>
                            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl text-xs">
                                <div>
                                    <span className="text-slate-400 font-bold uppercase block">Date</span>
                                    <span className="text-slate-800 font-semibold">
                                        {activeEvent.date ? new Date(activeEvent.date).toLocaleDateString() : "TBA"}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 font-bold uppercase block">Location</span>
                                    <span className="text-slate-800 font-semibold">
                                        {activeEvent.location}{activeEvent.city ? `, ${activeEvent.city}` : ""}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 font-bold uppercase block">Organizer</span>
                                    <span className="text-slate-800 font-semibold">
                                        {activeEvent.vendorName || "Eventra Verified Host"}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 font-bold uppercase block">Entry</span>
                                    <span className="text-slate-800 font-semibold">
                                        {activeEvent.price && activeEvent.price > 0 ? `₹${activeEvent.price}` : "Free"}
                                    </span>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setActiveEvent(null)}
                                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 cursor-pointer"
                                >
                                    Close
                                </button>
                                <Link
                                    to="/signup"
                                    className="px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-bold hover:bg-violet-700"
                                >
                                    Register as Citizen
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default MainPage;
