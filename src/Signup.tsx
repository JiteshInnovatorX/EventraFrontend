import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import NavBar from "./NavBar";
import api from "./utils/api";
import { useAuth } from "./context/AuthContext";
import type { AuthUser } from "./context/AuthContext";

function Signup() {
    const [searchParams] = useSearchParams();
    const initialRole = searchParams.get("role") === "vendor" ? "vendor" : "";

    const [name, setName] = useState("");
    const [utype, setUtype] = useState<string>(initialRole);
    const [emailid, setEmailid] = useState("");
    const [pwd, setPwd] = useState("");
    const [showPwd, setShowPwd] = useState(false);

    // OTP step states
    const [step, setStep] = useState<"form" | "otp">("form");
    const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
    const [otpExpirySec, setOtpExpirySec] = useState(600);
    const [resendCooldownSec, setResendCooldownSec] = useState(0);

    // Feedback states
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [expiredWarning, setExpiredWarning] = useState(false);

    const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);
    const navigate = useNavigate();
    const { login } = useAuth();

    useEffect(() => {
        if (step !== "otp") return;
        const timer = setInterval(() => {
            setOtpExpirySec((prev) => {
                if (prev <= 1) {
                    setExpiredWarning(true);
                    return 0;
                }
                return prev - 1;
            });
            setResendCooldownSec((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [step]);

    function formatTimer(seconds: number) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");

        if (!name.trim() || !utype || !emailid.trim() || !pwd) {
            setErrorMsg("Please fill in your name, account type, email address, and password.");
            return;
        }
        if (pwd.length < 6) {
            setErrorMsg("Password must be at least 6 characters long.");
            return;
        }

        setLoading(true);
        try {
            const resp = await api.post("/users/signup", {
                name: name.trim(),
                utype,
                emailid: emailid.trim().toLowerCase(),
                pwd,
            });

            if (resp.data?.status) {
                setStep("otp");
                setOtpDigits(["", "", "", "", "", ""]);
                setOtpExpirySec(resp.data.expiresInSeconds || 600);
                setResendCooldownSec(resp.data.resendCooldownSeconds || 60);
                setExpiredWarning(false);
                setSuccessMsg(resp.data.msg || "Verification OTP sent to your email.");
                setTimeout(() => otpInputRefs.current[0]?.focus(), 100);
            }
        } catch (err: any) {
            setErrorMsg(err?.response?.data?.msg || "Unable to connect to the server.");
        } finally {
            setLoading(false);
        }
    }

    function handleOtpChange(index: number, value: string) {
        const clean = value.replace(/\D/g, "");
        if (!clean) {
            const updated = [...otpDigits];
            updated[index] = "";
            setOtpDigits(updated);
            return;
        }

        if (clean.length > 1) {
            const chars = clean.slice(0, 6).split("");
            const updated = ["", "", "", "", "", ""];
            chars.forEach((c, i) => {
                updated[i] = c;
            });
            setOtpDigits(updated);
            const focusIdx = Math.min(chars.length, 5);
            otpInputRefs.current[focusIdx]?.focus();
            return;
        }

        const updated = [...otpDigits];
        updated[index] = clean;
        setOtpDigits(updated);
        if (index < 5) {
            otpInputRefs.current[index + 1]?.focus();
        }
    }

    function handleOtpKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
        if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
            otpInputRefs.current[index - 1]?.focus();
        }
    }

    async function handleVerifyOtp(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");

        const otpCode = otpDigits.join("");
        if (otpCode.length !== 6) {
            setErrorMsg("Please enter the complete 6-digit OTP sent to your email.");
            return;
        }

        setLoading(true);
        try {
            const resp = await api.post("/users/verify-otp", {
                emailid: emailid.trim().toLowerCase(),
                otp: otpCode,
            });

            if (resp.data?.status && resp.data?.token && resp.data?.user) {
                const verifiedUser = resp.data.user as AuthUser;
                login(resp.data.token, verifiedUser);
                setSuccessMsg("Email verified successfully! Redirecting...");

                setTimeout(() => {
                    if (verifiedUser.utype === "citizen") {
                        navigate("/citizen", {
                            state: {
                                emailid: verifiedUser.emailid,
                                name: verifiedUser.name,
                                fromOtp: true,
                            },
                        });
                    } else if (verifiedUser.utype === "vendor") {
                        navigate("/vendor-reg", {
                            state: {
                                emailid: verifiedUser.emailid,
                                name: verifiedUser.name,
                                fromOtp: true,
                            },
                        });
                    } else {
                        navigate("/");
                    }
                }, 900);
            }
        } catch (err: any) {
            const data = err?.response?.data;
            if (data?.expired) {
                setExpiredWarning(true);
            }
            setErrorMsg(data?.msg || "OTP verification failed. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    async function handleResendOtp() {
        if (resendCooldownSec > 0 || loading) return;
        setErrorMsg("");
        setSuccessMsg("");
        setLoading(true);
        try {
            const resp = await api.post("/users/resend-otp", {
                emailid: emailid.trim().toLowerCase(),
            });
            if (resp.data?.status) {
                setOtpDigits(["", "", "", "", "", ""]);
                setOtpExpirySec(resp.data.expiresInSeconds || 600);
                setResendCooldownSec(resp.data.resendCooldownSeconds || 60);
                setExpiredWarning(false);
                setSuccessMsg(resp.data.msg || "A new OTP has been sent to your email.");
                setTimeout(() => otpInputRefs.current[0]?.focus(), 100);
            }
        } catch (err: any) {
            const data = err?.response?.data;
            if (data?.retryAfterSeconds) {
                setResendCooldownSec(data.retryAfterSeconds);
            }
            setErrorMsg(data?.msg || "Failed to resend OTP.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <NavBar page="signup" />

            <main className="min-h-[calc(100vh-72px)] flex items-center justify-center px-4 py-10 bg-gradient-to-br from-violet-50 via-white to-indigo-50">
                <div className="w-full max-w-4xl bg-white rounded-3xl border border-violet-100 shadow-xl shadow-violet-900/5 overflow-hidden grid grid-cols-1 md:grid-cols-2">
                    {/* Left Brand Panel */}
                    <div className="bg-gradient-to-br from-violet-700 via-indigo-700 to-purple-800 text-white p-8 md:p-10 flex flex-col justify-between">
                        <div>
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-violet-100 backdrop-blur-xs">
                                Eventra Platform
                            </span>
                            <h2 className="mt-5 text-3xl font-extrabold leading-tight">
                                {step === "form"
                                    ? "Join Eventra Today"
                                    : "Verify Your Email"}
                            </h2>
                            <p className="mt-3 text-sm text-violet-100/90 leading-relaxed">
                                {step === "form"
                                    ? "Create your Citizen or Vendor account with secure email OTP verification and step into seamless event planning."
                                    : `We've sent a 6-digit verification code to ${emailid}. Enter it to activate your ${utype === "vendor" ? "Vendor" : "Citizen"} journey.`}
                            </p>
                        </div>

                        <div className="my-6 flex justify-center">
                            <img
                                src="/signup-image.png"
                                alt="Eventra Onboarding"
                                className="w-full max-w-[260px] h-52 object-contain drop-shadow-lg"
                            />
                        </div>

                        <div className="rounded-2xl bg-white/10 border border-white/15 p-4 text-xs text-violet-100 space-y-1.5">
                            <p className="font-semibold text-white">Registration Workflow</p>
                            <p>1. Fill account details &amp; choose Citizen or Vendor</p>
                            <p>2. Verify 6-digit Email OTP sent via Eventra Mail</p>
                            <p>
                                3.{" "}
                                {utype === "vendor"
                                    ? "Complete Vendor Business Profile → Pending Admin Approval"
                                    : "Access your Citizen Dashboard & Aadhaar KYC"}
                            </p>
                        </div>
                    </div>

                    {/* Right Interactive Form / OTP Panel */}
                    <div className="p-7 sm:p-10 flex flex-col justify-center">
                        {step === "form" ? (
                            <>
                                <div className="mb-6">
                                    <h1 className="text-2xl font-extrabold text-slate-900">
                                        Create Account
                                    </h1>
                                    <p className="text-sm text-slate-500 mt-1">
                                        Already have an account?{" "}
                                        <Link to="/login" className="text-violet-700 font-semibold hover:underline">
                                            Login here
                                        </Link>
                                    </p>
                                </div>

                                {errorMsg && (
                                    <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
                                        {errorMsg}
                                    </div>
                                )}

                                <form onSubmit={handleSignup} className="space-y-4">
                                    <div>
                                        <label htmlFor="utype" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                            Account Type
                                        </label>
                                        <div className="grid grid-cols-2 gap-3">
                                            {[
                                                { value: "citizen", label: "Citizen", desc: "Explore & register" },
                                                { value: "vendor", label: "Vendor", desc: "Offer services" },
                                            ].map((role) => (
                                                <button
                                                    key={role.value}
                                                    type="button"
                                                    onClick={() => setUtype(role.value)}
                                                    className={`text-left p-3 rounded-xl border-2 transition-all cursor-pointer ${
                                                        utype === role.value
                                                            ? "border-violet-600 bg-violet-50 shadow-xs"
                                                            : "border-slate-200 hover:border-violet-300 bg-white"
                                                    }`}
                                                >
                                                    <div className="text-sm font-bold text-slate-900">
                                                        {role.label}
                                                    </div>
                                                    <div className="text-xs text-slate-500">
                                                        {role.desc}
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                        <select
                                            id="utype"
                                            name="utype"
                                            value={utype}
                                            onChange={(e) => setUtype(e.target.value)}
                                            required
                                            className="sr-only"
                                            aria-label="User Type"
                                        >
                                            <option value="">Select user type</option>
                                            <option value="citizen">Citizen</option>
                                            <option value="vendor">Vendor</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                            Full Name
                                        </label>
                                        <input
                                            id="name"
                                            name="name"
                                            type="text"
                                            placeholder="Enter your full name"
                                            required
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                                        />
                                    </div>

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
                                                placeholder="Minimum 6 characters"
                                                autoComplete="new-password"
                                                required
                                                minLength={6}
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
                                        {loading ? "Sending Verification OTP..." : "Continue & Send Email OTP"}
                                    </button>
                                </form>
                            </>
                        ) : (
                            <>
                                <div className="mb-5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setStep("form");
                                            setErrorMsg("");
                                            setSuccessMsg("");
                                        }}
                                        className="text-xs font-semibold text-violet-700 hover:underline cursor-pointer mb-3 inline-block"
                                    >
                                        ← Change email or account type
                                    </button>
                                    <h1 className="text-2xl font-extrabold text-slate-900">
                                        Enter 6-Digit OTP
                                    </h1>
                                    <p className="text-sm text-slate-500 mt-1">
                                        Sent to <span className="font-semibold text-slate-800">{emailid}</span>
                                    </p>
                                </div>

                                {errorMsg && (
                                    <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
                                        {errorMsg}
                                    </div>
                                )}

                                {expiredWarning && !errorMsg && (
                                    <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
                                        Your OTP has expired. Please click <strong>Resend OTP</strong> below.
                                    </div>
                                )}

                                {successMsg && (
                                    <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700 font-medium">
                                        {successMsg}
                                    </div>
                                )}

                                <form onSubmit={handleVerifyOtp} className="space-y-6">
                                    <div className="flex justify-between gap-2">
                                        {otpDigits.map((digit, index) => (
                                            <input
                                                key={index}
                                                ref={(el) => {
                                                    otpInputRefs.current[index] = el;
                                                }}
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={6}
                                                value={digit}
                                                onChange={(e) => handleOtpChange(index, e.target.value)}
                                                onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                                aria-label={`OTP digit ${index + 1}`}
                                                className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-extrabold text-slate-900 border-2 border-slate-200 rounded-xl focus:border-violet-600 focus:ring-2 focus:ring-violet-200 focus:outline-none transition-all"
                                            />
                                        ))}
                                    </div>

                                    <div className="flex items-center justify-between text-xs">
                                        <span className={otpExpirySec === 0 ? "text-rose-600 font-semibold" : "text-slate-500"}>
                                            {otpExpirySec === 0
                                                ? "OTP Expired"
                                                : `Expires in ${formatTimer(otpExpirySec)}`}
                                        </span>

                                        <button
                                            type="button"
                                            disabled={resendCooldownSec > 0 || loading}
                                            onClick={handleResendOtp}
                                            className="font-semibold text-violet-700 hover:underline disabled:text-slate-400 disabled:no-underline cursor-pointer"
                                        >
                                            {resendCooldownSec > 0
                                                ? `Resend OTP in ${resendCooldownSec}s`
                                                : "Resend OTP"}
                                        </button>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading || otpExpirySec === 0}
                                        className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold shadow-md hover:brightness-105 disabled:opacity-60 transition-all cursor-pointer"
                                    >
                                        {loading ? "Verifying OTP..." : "Verify & Continue"}
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </main>
        </>
    );
}

export default Signup;
