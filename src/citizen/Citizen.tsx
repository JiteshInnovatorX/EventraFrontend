
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

interface CitizenFormState {
    emailid: string;
    acardno: string;
    name: string;
    dob: string;
    gender: string;
    address: string;
    city: string;
    contact: string;
    aadhaarFront: File | null;
    aadhaarBack: File | null;
}

type AlertType = "success" | "error" | "warning" | "info";

interface AlertState {
    message: string;
    type: AlertType;
}

const initialObj: CitizenFormState = {
    emailid: "",
    acardno: "",
    name: "",
    dob: "",
    gender: "",
    address: "",
    city: "",
    contact: "",
    aadhaarFront: null,
    aadhaarBack: null,
};

const alertStyles: Record<AlertType, string> = {
    success: "bg-emerald-50 border-emerald-200 text-emerald-800",
    error: "bg-red-50 border-red-200 text-red-800",
    warning: "bg-amber-50 border-amber-200 text-amber-800",
    info: "bg-blue-50 border-blue-200 text-blue-800",
};

function Citizen() {
    const { user } = useAuth();
    const location = useLocation();

    const navState = (location.state as {
        emailid?: string;
        name?: string;
        fromOtp?: boolean;
    } | null) || null;

    const [obj, setObj] = useState<CitizenFormState>({
        ...initialObj,
        emailid: navState?.emailid || user?.emailid || "",
        name: navState?.name || user?.name || "",
    });

    const [alert, setAlert] = useState<AlertState | null>(
        navState?.fromOtp
            ? {
                message: "Email verified! Complete your citizen profile below.",
                type: "success",
            }
            : null
    );

    const [frontPreview, setFrontPreview] = useState("");
    const [backPreview, setBackPreview] = useState("");

    const [hasProfile, setHasProfile] = useState(false);
    const [checkingProfile, setCheckingProfile] = useState(true);
    const [saving, setSaving] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [readingFront, setReadingFront] = useState(false);
    const [readingBack, setReadingBack] = useState(false);

    function showAlert(message: string, type: AlertType) {
        setAlert({ message, type });
    }

    // Automatically fetch the citizen profile when the page opens.
    useEffect(() => {
        const targetEmail = navState?.emailid || user?.emailid;

        if (!targetEmail) {
            setCheckingProfile(false);
            return;
        }

        setObj((prev) => ({
            ...prev,
            emailid: targetEmail,
            name: prev.name || navState?.name || user?.name || "",
        }));

        async function fetchExistingProfile() {
            setCheckingProfile(true);

            try {
                const response = await api.post("/citizen/find", {
                    emailid: targetEmail,
                });

                if (response.data?.status === true && response.data?.doc) {
                    const data = response.data.doc;

                    setObj((prev) => ({
                        ...prev,
                        emailid: data.emailid || targetEmail,
                        acardno: data.acardno || "",
                        name: data.name || prev.name,
                        dob: data.dob || "",
                        gender: data.gender || "",
                        address: data.address || "",
                        city: data.city || "",
                        contact: data.contact || "",
                    }));

                    setHasProfile(true);
                    showAlert(
                        "Your saved citizen profile has been loaded.",
                        "success"
                    );
                } else {
                    setHasProfile(false);
                    showAlert(
                        "No profile found. Complete your details and upload your profile.",
                        "info"
                    );
                }
            } catch (error) {
                console.error("Profile fetch error:", error);
                setHasProfile(false);
                showAlert(
                    "Unable to check your profile. Please check your connection and try again.",
                    "error"
                );
            } finally {
                setCheckingProfile(false);
            }
        }

        fetchExistingProfile();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.emailid]);

    function doUpdateObj(event: React.ChangeEvent<HTMLInputElement>) {
        const { name, value } = event.target;

        setObj((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

    function doFrontPic(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0] || null;

        setObj((prev) => ({
            ...prev,
            aadhaarFront: file,
        }));

        if (file) {
            setFrontPreview(URL.createObjectURL(file));
        } else {
            setFrontPreview("");
        }
    }

    function doBackPic(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0] || null;

        setObj((prev) => ({
            ...prev,
            aadhaarBack: file,
        }));

        if (file) {
            setBackPreview(URL.createObjectURL(file));
        } else {
            setBackPreview("");
        }
    }

    async function readAadhaar(file: File) {
        const formData = new FormData();
        formData.append("apic", file);

        const response = await api.post("/citizen/ai-read-pic", formData);
        return response.data;
    }

    async function doReadFront() {
        if (!obj.aadhaarFront) {
            showAlert(
                "Please select the Aadhaar Front image first.",
                "warning"
            );
            return;
        }

        try {
            setReadingFront(true);
            showAlert("Reading Aadhaar Front image...", "info");

            const response = await readAadhaar(obj.aadhaarFront);

            if (response.status === true) {
                const data = response.data;

                setObj((prev) => ({
                    ...prev,
                    acardno: data.aadhaar_number || prev.acardno,
                    name: data.name || prev.name,
                    dob: data.dob || prev.dob,
                    gender: data.gender || prev.gender,
                }));

                showAlert(
                    "Aadhaar Front details extracted successfully.",
                    "success"
                );
            } else {
                showAlert(
                    response.msg || "Unable to read Aadhaar Front.",
                    "error"
                );
            }
        } catch (error) {
            console.error(error);
            showAlert("Error while reading Aadhaar Front.", "error");
        } finally {
            setReadingFront(false);
        }
    }

    async function doReadBack() {
        if (!obj.aadhaarBack) {
            showAlert(
                "Please select the Aadhaar Back image first.",
                "warning"
            );
            return;
        }

        try {
            setReadingBack(true);
            showAlert("Reading Aadhaar Back image...", "info");

            const response = await readAadhaar(obj.aadhaarBack);

            if (response.status === true) {
                const data = response.data;

                setObj((prev) => ({
                    ...prev,
                    address: data.address || prev.address,
                    city: data.city || prev.city,
                }));

                showAlert(
                    "Aadhaar Back details extracted successfully.",
                    "success"
                );
            } else {
                showAlert(
                    response.msg || "Unable to read Aadhaar Back.",
                    "error"
                );
            }
        } catch (error) {
            console.error(error);
            showAlert("Error while reading Aadhaar Back.", "error");
        } finally {
            setReadingBack(false);
        }
    }

    // First-time profile creation.
    async function doSave() {
        if (hasProfile) return;

        if (!obj.emailid || !obj.name) {
            showAlert("Email ID and Name are required.", "warning");
            return;
        }

        try {
            setSaving(true);

            const response = await api.post("/citizen/save", {
                emailid: obj.emailid,
                acardno: obj.acardno,
                name: obj.name,
                dob: obj.dob,
                gender: obj.gender,
                address: obj.address,
                city: obj.city,
                contact: obj.contact,
            });

            if (response.data?.status === true) {
                setHasProfile(true);
                showAlert(
                    "Your citizen profile has been uploaded successfully. You can now update it whenever required.",
                    "success"
                );
            } else {
                showAlert(
                    response.data?.msg || "Unable to upload your profile.",
                    "error"
                );
            }
        } catch (error) {
            console.error("Citizen save error:", error);
            showAlert(
                "Profile upload failed. Please check whether a profile already exists or try again.",
                "error"
            );
        } finally {
            setSaving(false);
        }
    }

    // Update an existing profile.
    async function doModify() {
        if (!hasProfile) return;

        try {
            setUpdating(true);

            const response = await api.post("/citizen/update", {
                emailid: obj.emailid,
                acardno: obj.acardno,
                name: obj.name,
                dob: obj.dob,
                gender: obj.gender,
                address: obj.address,
                city: obj.city,
                contact: obj.contact,
            });

            if (response.data != null) {
                showAlert(
                    "Your citizen profile has been updated successfully.",
                    "success"
                );
            } else {
                showAlert("Unable to update your profile.", "error");
            }
        } catch (error) {
            console.error("Citizen update error:", error);
            showAlert(
                "Error while updating your citizen profile.",
                "error"
            );
        } finally {
            setUpdating(false);
        }
    }

    // Fixed full-width Aadhaar upload outline.
    const fileUploadClass =
        "block w-full min-h-[150px] box-border rounded-xl border-2 border-dashed border-violet-300 bg-violet-50/50 p-6 text-center hover:border-violet-500 hover:bg-violet-50 transition-all cursor-pointer flex flex-col items-center justify-center";

    return (
        <div className="min-h-screen bg-violet-50/40 px-4 py-8">
            <div className="max-w-5xl mx-auto bg-white p-6 sm:p-8 rounded-3xl border border-violet-100 shadow-lg shadow-violet-950/5">

                {/* Profile heading - navigation buttons removed */}
                <div className="border-b border-slate-100 pb-5 mb-6">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-violet-100 text-violet-700 mb-2">
                        Citizen Profile
                    </span>

                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 m-0">
                        Citizen Registration &amp; Profile
                    </h2>
                </div>

                {/* Notification */}
                {alert && (
                    <div
                        role="alert"
                        aria-live="polite"
                        className={`mb-6 flex items-start justify-between gap-3 border rounded-xl px-4 py-3 text-sm font-medium ${alertStyles[alert.type]}`}
                    >
                        <span>{alert.message}</span>

                        <button
                            type="button"
                            onClick={() => setAlert(null)}
                            className="font-bold text-lg leading-none"
                            aria-label="Dismiss notification"
                        >
                            ×
                        </button>
                    </div>
                )}

                {/* Email ID - Fetch button removed */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
                    <label className="w-28 font-bold text-sm text-slate-700">
                        Email ID
                    </label>

                    <input
                        type="email"
                        name="emailid"
                        value={obj.emailid}
                        readOnly
                        className="flex-1 px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 text-slate-600"
                    />
                </div>

                {/* Main form */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 border-t border-slate-100 pt-6">

                    {/* Aadhaar upload section */}
                    <div className="lg:col-span-5 min-w-0 border border-slate-200 rounded-2xl p-5 bg-slate-50/40">
                        <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2.5 mb-5 mt-0">
                            Aadhaar Upload
                        </h3>

                        {/* Aadhaar Front */}
                        <div className="mb-7 min-w-0">
                            <h4 className="text-sm font-semibold text-slate-700 mb-3">
                                Aadhaar Front
                            </h4>

                            <label className={fileUploadClass}>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={doFrontPic}
                                    className="hidden"
                                />

                                <div className="text-3xl mb-2">☁️</div>

                                <p className="text-sm font-semibold text-violet-700">
                                    Click to upload Aadhaar Front
                                </p>

                                <p className="text-xs text-slate-500 mt-1">
                                    Select an image from your device
                                </p>

                                {obj.aadhaarFront && (
                                    <p className="text-xs text-emerald-700 font-semibold mt-3 break-all">
                                        Selected: {obj.aadhaarFront.name}
                                    </p>
                                )}
                            </label>

                            {frontPreview && (
                                <div className="mt-3">
                                    <img
                                        src={frontPreview}
                                        alt="Aadhaar Front Preview"
                                        className="w-full max-h-44 object-contain border border-slate-200 rounded-xl bg-white"
                                    />
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={doReadFront}
                                disabled={readingFront}
                                className="mt-3 px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {readingFront ? "Reading..." : "Read Front"}
                            </button>
                        </div>

                        {/* Aadhaar Back */}
                        <div className="min-w-0">
                            <h4 className="text-sm font-semibold text-slate-700 mb-3">
                                Aadhaar Back
                            </h4>

                            <label className={fileUploadClass}>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={doBackPic}
                                    className="hidden"
                                />

                                <div className="text-3xl mb-2">☁️</div>

                                <p className="text-sm font-semibold text-violet-700">
                                    Click to upload Aadhaar Back
                                </p>

                                <p className="text-xs text-slate-500 mt-1">
                                    Select an image from your device
                                </p>

                                {obj.aadhaarBack && (
                                    <p className="text-xs text-emerald-700 font-semibold mt-3 break-all">
                                        Selected: {obj.aadhaarBack.name}
                                    </p>
                                )}
                            </label>

                            {backPreview && (
                                <div className="mt-3">
                                    <img
                                        src={backPreview}
                                        alt="Aadhaar Back Preview"
                                        className="w-full max-h-44 object-contain border border-slate-200 rounded-xl bg-white"
                                    />
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={doReadBack}
                                disabled={readingBack}
                                className="mt-3 px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {readingBack ? "Reading..." : "Read Back"}
                            </button>
                        </div>
                    </div>

                    {/* Aadhaar details */}
                    <div className="lg:col-span-7 min-w-0 border border-slate-200 rounded-2xl p-5">
                        <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2.5 mb-4 mt-0">
                            Aadhaar Details
                        </h3>

                        <div className="space-y-3.5">

                            <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                                <label className="text-sm font-semibold text-slate-700">
                                    Aadhaar Number
                                </label>
                                <input
                                    type="text"
                                    name="acardno"
                                    value={obj.acardno}
                                    onChange={doUpdateObj}
                                    className="sm:col-span-2 min-w-0 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                                <label className="text-sm font-semibold text-slate-700">
                                    Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={obj.name}
                                    onChange={doUpdateObj}
                                    className="sm:col-span-2 min-w-0 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                                <label className="text-sm font-semibold text-slate-700">
                                    Date of Birth
                                </label>
                                <input
                                    type="text"
                                    name="dob"
                                    value={obj.dob}
                                    onChange={doUpdateObj}
                                    className="sm:col-span-2 min-w-0 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                                <label className="text-sm font-semibold text-slate-700">
                                    Gender
                                </label>
                                <input
                                    type="text"
                                    name="gender"
                                    value={obj.gender}
                                    onChange={doUpdateObj}
                                    className="sm:col-span-2 min-w-0 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 items-start gap-2">
                                <label className="text-sm font-semibold text-slate-700 pt-2">
                                    Address
                                </label>
                                <textarea
                                    name="address"
                                    value={obj.address}
                                    onChange={(event) =>
                                        setObj((prev) => ({
                                            ...prev,
                                            address: event.target.value,
                                        }))
                                    }
                                    rows={3}
                                    className="sm:col-span-2 min-w-0 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                                <label className="text-sm font-semibold text-slate-700">
                                    City
                                </label>
                                <input
                                    type="text"
                                    name="city"
                                    value={obj.city}
                                    onChange={doUpdateObj}
                                    className="sm:col-span-2 min-w-0 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                                <label className="text-sm font-semibold text-slate-700">
                                    Contact
                                </label>
                                <input
                                    type="text"
                                    name="contact"
                                    value={obj.contact}
                                    onChange={doUpdateObj}
                                    className="sm:col-span-2 min-w-0 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                                />
                            </div>

                        </div>
                    </div>
                </div>

                {/* Upload and Update buttons */}
                <div className="flex flex-wrap justify-center gap-4 mt-7">

                    <button
                        type="button"
                        onClick={doSave}
                        disabled={hasProfile || checkingProfile || saving}
                        className="px-7 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold shadow-sm hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        {checkingProfile
                            ? "Checking Profile..."
                            : saving
                                ? "Uploading..."
                                : "Upload Data"}
                    </button>

                    <button
                        type="button"
                        onClick={doModify}
                        disabled={!hasProfile || checkingProfile || updating}
                        className="px-7 py-2.5 rounded-xl bg-slate-700 text-white text-sm font-bold hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        {updating ? "Updating..." : "Update"}
                    </button>

                </div>

                {checkingProfile && (
                    <p className="text-center text-xs text-slate-500 mt-4">
                        Checking your saved profile...
                    </p>
                )}

            </div>
        </div>
    );
}

export default Citizen;
