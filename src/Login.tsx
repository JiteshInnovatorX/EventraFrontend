import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import NavBar from "./NavBar";
import api from "./utils/api";
import { useAuth } from "./context/AuthContext";
import type { AuthUser } from "./context/AuthContext";

function Login() {
    const [emailid, setEmailid] = useState("");
    const [pwd, setPwd] = useState("");
    const [showPwd, setShowPwd] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    const navigate = useNavigate();
    const { login } = useAuth();

    async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");
        setLoading(true);

        try {
            const resp = await api.post("/users/login", {
                emailid: emailid.trim().toLowerCase(),
                pwd,
            });

            if (resp.data?.status && resp.data?.token && resp.data?.user) {
                const loggedUser = resp.data.user as AuthUser;
                login(resp.data.token, loggedUser);
                setSuccessMsg(resp.data.msg || "Login successful! Redirecting...");

                setTimeout(() => {
                    if (loggedUser.utype === "admin") {
                        navigate("/admin");
                    } else if (loggedUser.utype === "citizen") {
                        navigate("/citizen");
                    } else if (loggedUser.utype === "vendor") {
                        if (loggedUser.vendorStatus === "Approved") {
                            navigate("/vendor-dashboard");
                        } else {
                            navigate("/vendor-reg");
                        }
                    } else {
                        navigate("/");
                    }
                }, 400);
            }
        } catch (err: any) {
            if (err.response) {
                setErrorMsg(err.response.data?.msg || "Login failed.");
            } else {
                setErrorMsg("Unable to connect to the server.");
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <NavBar page="login" />

            <main className="min-h-[calc(100vh-72px)] flex items-center justify-center px-4 py-10 bg-gradient-to-br from-violet-50 via-white to-indigo-50">
                <div className="w-full max-w-4xl bg-white rounded-3xl border border-violet-100 shadow-xl shadow-violet-900/5 overflow-hidden grid grid-cols-1 md:grid-cols-2">
                    {/* Left Panel */}
                    <div className="bg-gradient-to-br from-violet-700 via-indigo-700 to-purple-800 text-white p-8 md:p-10 flex flex-col justify-between text-center md:text-left">
                        <div>
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-violet-100">
                                Eventra Access Portal
                            </span>
                            <h2 className="mt-5 text-3xl font-extrabold">Welcome Back!</h2>
                            <p className="mt-3 text-sm text-violet-100/90 leading-relaxed">
                                Sign in as a Citizen, Vendor, or Administrator to access your personalized Eventra dashboard.
                            </p>
                        </div>

                        <div className="my-6 flex justify-center">
                            <img
                                src="/signup-image.png"
                                alt="Eventra Login"
                                className="w-full max-w-[260px] h-52 object-contain drop-shadow-lg"
                            />
                        </div>

                        <p className="text-xs text-violet-200">
                            Protected with verified email authentication and role-based access control.
                        </p>
                    </div>

                    {/* Right Login Form */}
                    <div className="p-7 sm:p-10 flex flex-col justify-center">
                        <div className="mb-6">
                            <h1 className="text-2xl font-extrabold text-slate-900">Login</h1>
                            <p className="text-sm text-slate-500 mt-1">
                                New to Eventra?{" "}
                                <Link to="/signup" className="text-violet-700 font-semibold hover:underline">
                                    Create an account
                                </Link>
                            </p>
                        </div>

                        {errorMsg && (
                            <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
                                {errorMsg}
                            </div>
                        )}

                        {successMsg && (
                            <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700 font-medium">
                                {successMsg}
                            </div>
                        )}

                        <form onSubmit={handleLogin} className="space-y-4">
                            <div>
                                <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                    Email Address
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    required
                                    value={emailid}
                                    onChange={(e) => setEmailid(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                                />
                            </div>

                            <div>
                                <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        id="password"
                                        name="password"
                                        type={showPwd ? "text" : "password"}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        required
                                        value={pwd}
                                        onChange={(e) => setPwd(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 pr-16 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPwd((v) => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-violet-700 cursor-pointer"
                                    >
                                        {showPwd ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold shadow-md hover:brightness-105 disabled:opacity-60 transition-all cursor-pointer"
                            >
                                {loading ? "Signing in..." : "Login"}
                            </button>
                        </form>
                    </div>
                </div>
            </main>
        </>
    );
}

export default Login;
