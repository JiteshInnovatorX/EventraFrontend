import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import NavBar from "../NavBar";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

interface VendorFormState {
    emailid: string;
    name: string;
    contact: string;
    business: string;
    area: string;
    address: string;
    city: string;
    estd: string;
    description: string;
    select: string;
    selectedCategories: string[];
    website: string;
    insta: string;
    shoppicurl: File | null;
    certpicurl: File | null;
    shopPicUrl: string;
    certPicUrl: string;
}

const initial_obj: VendorFormState = {
    emailid: "",
    name: "",
    contact: "",
    business: "",
    area: "",
    address: "",
    city: "",
    estd: "",
    description: "",
    select: "",
    selectedCategories: [],
    website: "",
    insta: "",
    shoppicurl: null,
    certpicurl: null,
    shopPicUrl: "",
    certPicUrl: "",
};

const categories = [
    "Decoration",
    "Photography",
    "Catering",
    "Music",
    "Mehndi",
    "Lighting & Sound",
    "Venue & Hospitality",
    "Event Planning",
];

function Vendor_reg() {
    const { user, updateUser } = useAuth();
    const location = useLocation();
    const navState = (location.state as { emailid?: string; name?: string; fromOtp?: boolean } | null) || null;

    const [obj, setObj] = useState<VendorFormState>({
        ...initial_obj,
        emailid: navState?.emailid || user?.emailid || "",
        name: navState?.name || user?.name || "",
    });

    const [vendorStatus, setVendorStatus] = useState<"NotRegistered" | "Pending" | "Approved" | "Rejected">(
        user?.vendorStatus || "NotRegistered"
    );
    const [rejectionReason, setRejectionReason] = useState<string>(user?.rejectionReason || "");
    const [shopPreview, setShopPreview] = useState<string>("");
    const [certPreview, setCertPreview] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [statusNotice, setStatusNotice] = useState<{ type: "success" | "error" | "info"; text: string } | null>(
        navState?.fromOtp
            ? {
                  type: "info",
                  text: "Email verified successfully! Complete your business details below to submit your Vendor application for Admin approval.",
              }
            : null
    );

    useEffect(() => {
        const targetEmail = navState?.emailid || user?.emailid;
        if (targetEmail) {
            setObj((prev) => ({
                ...prev,
                emailid: prev.emailid || targetEmail,
                name: prev.name || navState?.name || user?.name || "",
            }));
            loadVendorRecord(targetEmail, true);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.emailid]);

    async function loadVendorRecord(targetEmail: string, silent = false) {
        if (!targetEmail) return;
        setFetching(true);
        try {
            const resp = await api.post("/vendor/find", { emailid: targetEmail });
            if (resp.data?.status === true && resp.data?.doc) {
                const doc = resp.data.doc;
                setObj((prevObj) => ({
                    ...prevObj,
                    emailid: doc.emailid || targetEmail,
                    name: doc.name || prevObj.name,
                    contact: doc.contact || "",
                    business: doc.business || "",
                    area: doc.area || "",
                    address: doc.address || "",
                    city: doc.city || "",
                    estd: doc.estd || "",
                    description: doc.description || "",
                    selectedCategories: doc.selectedCategories || [],
                    website: doc.website || "",
                    insta: doc.insta || "",
                    shopPicUrl: doc.shoppicurl || "",
                    certPicUrl: doc.certpicurl || "",
                }));
                const resolvedStatus = doc.status || "Pending";
                setVendorStatus(resolvedStatus);
                setRejectionReason(doc.rejectionReason || "");
                updateUser({ vendorStatus: resolvedStatus, rejectionReason: doc.rejectionReason || "" });
                if (!silent) {
                    setStatusNotice({ type: "success", text: "Vendor profile fetched successfully." });
                }
            } else {
                setVendorStatus("NotRegistered");
                if (!silent) {
                    setStatusNotice({ type: "info", text: "No saved vendor profile found yet. Fill out the form and click Save." });
                }
            }
        } catch (err: any) {
            if (!silent) {
                setStatusNotice({
                    type: "error",
                    text: err?.response?.data?.msg || "Failed to fetch vendor record.",
                });
            }
        } finally {
            setFetching(false);
        }
    }

    function buildFormData(dataObj: VendorFormState, isUpdate: boolean) {
        const formData = new FormData();
        formData.append("emailid", dataObj.emailid.trim().toLowerCase());
        formData.append("name", dataObj.name.trim());
        formData.append("contact", dataObj.contact.trim());
        formData.append("business", dataObj.business.trim());
        formData.append("area", dataObj.area.trim());
        formData.append("address", dataObj.address.trim());
        formData.append("city", dataObj.city.trim());
        formData.append("estd", dataObj.estd.trim());
        formData.append("description", dataObj.description.trim());
        formData.append("selectedCategories", JSON.stringify(dataObj.selectedCategories));
        formData.append("website", dataObj.website.trim());
        formData.append("insta", dataObj.insta.trim());

        if (dataObj.shoppicurl) {
            formData.append("shoppicurl", dataObj.shoppicurl);
        } else if (isUpdate && dataObj.shopPicUrl) {
            formData.append("shoppicurl", dataObj.shopPicUrl);
        }

        if (dataObj.certpicurl) {
            formData.append("certpicurl", dataObj.certpicurl);
        } else if (isUpdate && dataObj.certPicUrl) {
            formData.append("certpicurl", dataObj.certPicUrl);
        }

        return formData;
    }

    function validateForm(): string | null {
        if (!obj.emailid.trim()) return "Verified email ID is required.";
        if (!obj.name.trim()) return "Owner name is required.";
        if (!obj.contact.trim() || !/^\+?\d[\d\s-]{7,15}$/.test(obj.contact.trim())) {
            return "Please enter a valid contact phone number.";
        }
        if (!obj.business.trim()) return "Business name is required.";
        if (!obj.address.trim()) return "Business address is required.";
        if (!obj.city.trim()) return "City is required.";
        if (obj.selectedCategories.length === 0) return "Please select at least one business category.";
        return null;
    }

    function doUpdateObj(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const { name, value } = event.target;
        setObj((prevObj) => ({
            ...prevObj,
            [name]: value,
        }));
    }

    async function doSave() {
        const validationError = validateForm();
        if (validationError) {
            setStatusNotice({ type: "error", text: validationError });
            return;
        }

        setLoading(true);
        setStatusNotice(null);
        try {
            const resp = await api.post("/vendor/signup", buildFormData(obj, false));
            const doc = resp.data?.doc;
            if (doc) {
                setObj((prev) => ({
                    ...prev,
                    shopPicUrl: doc.shoppicurl || prev.shopPicUrl,
                    certPicUrl: doc.certpicurl || prev.certPicUrl,
                    shoppicurl: null,
                    certpicurl: null,
                }));
            }
            setVendorStatus("Pending");
            setRejectionReason("");
            updateUser({ vendorStatus: "Pending", rejectionReason: "" });
            setStatusNotice({
                type: "success",
                text:
                    resp.data?.msg ||
                    "Vendor registration saved! Your application is currently Pending Admin Approval.",
            });
        } catch (err: any) {
            setStatusNotice({
                type: "error",
                text: err?.response?.data?.msg || "Vendor save failed.",
            });
        } finally {
            setLoading(false);
        }
    }

    async function doUpdate() {
        const validationError = validateForm();
        if (validationError) {
            setStatusNotice({ type: "error", text: validationError });
            return;
        }

        setLoading(true);
        setStatusNotice(null);
        try {
            const resp = await api.post("/vendor/update", buildFormData(obj, true));
            const doc = resp.data?.doc;
            if (doc) {
                const nextStatus = doc.status || vendorStatus;
                setVendorStatus(nextStatus);
                setRejectionReason(doc.rejectionReason || "");
                updateUser({ vendorStatus: nextStatus, rejectionReason: doc.rejectionReason || "" });
                setObj((prev) => ({
                    ...prev,
                    shopPicUrl: doc.shoppicurl || prev.shopPicUrl,
                    certPicUrl: doc.certpicurl || prev.certPicUrl,
                    shoppicurl: null,
                    certpicurl: null,
                }));
            }
            setStatusNotice({
                type: "success",
                text: resp.data?.msg || "Vendor profile updated successfully.",
            });
        } catch (err: any) {
            setStatusNotice({
                type: "error",
                text: err?.response?.data?.msg || "Vendor update failed.",
            });
        } finally {
            setLoading(false);
        }
    }

    function doSelectCategory(event: React.ChangeEvent<HTMLSelectElement>) {
        const selectedValue = event.target.value;
        if (!selectedValue) return;
        if (!obj.selectedCategories.includes(selectedValue)) {
            setObj((prevObj) => ({
                ...prevObj,
                selectedCategories: [...prevObj.selectedCategories, selectedValue],
            }));
        }
    }

    function removeCategory(categoryToRemove: string) {
        setObj((prevObj) => ({
            ...prevObj,
            selectedCategories: prevObj.selectedCategories.filter((c) => c !== categoryToRemove),
        }));
    }

    function doShopPic(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0] ?? null;
        setObj((prevObj) => ({ ...prevObj, shoppicurl: file }));
        setShopPreview(file ? URL.createObjectURL(file) : "");
    }

    function doCertPic(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0] ?? null;
        setObj((prevObj) => ({ ...prevObj, certpicurl: file }));
        setCertPreview(file && file.type.startsWith("image/") ? URL.createObjectURL(file) : "");
    }

    function doFind() {
        loadVendorRecord(obj.emailid, false);
    }

    const activeShopImg = shopPreview || (obj.shopPicUrl && obj.shopPicUrl !== "nopic.jpg" ? obj.shopPicUrl : "");
    const activeCertImg = certPreview || (obj.certPicUrl && obj.certPicUrl !== "nopic.jpg" ? obj.certPicUrl : "");

    return (
        <>
            <NavBar page="vendor" />

            <div className="min-h-screen bg-gradient-to-b from-violet-50/70 to-slate-50 py-8 px-4">
                <div className="max-w-5xl mx-auto bg-white p-6 sm:p-10 rounded-3xl border border-violet-100 shadow-lg shadow-violet-950/5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-6 mb-6">
                        <div>
                            <div className="flex items-center gap-2 mb-1.5">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                                    Email Verified
                                </span>
                                {vendorStatus !== "NotRegistered" && (
                                    <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                            vendorStatus === "Approved"
                                                ? "bg-emerald-100 text-emerald-800"
                                                : vendorStatus === "Rejected"
                                                ? "bg-rose-100 text-rose-800"
                                                : "bg-amber-100 text-amber-800"
                                        }`}
                                    >
                                        Application: {vendorStatus}
                                    </span>
                                )}
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                                Vendor Registration &amp; Business Profile
                            </h1>
                            <p className="text-sm text-slate-500 mt-1">
                                Complete your business details to get verified and listed on Eventra.
                            </p>
                        </div>

                        {vendorStatus === "Approved" && (
                            <Link
                                to="/vendor-dashboard"
                                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold shadow-sm hover:brightness-105 transition-all"
                            >
                                Go to Vendor Dashboard →
                            </Link>
                        )}
                    </div>

                    {/* Approval Banners */}
                    {vendorStatus === "Pending" && (
                        <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
                            <p className="font-bold">Awaiting Admin Approval</p>
                            <p className="mt-0.5 text-amber-800">
                                Your Vendor registration has been saved and is currently under review by the Eventra Admin team. Once approved, you will unlock full access to the Vendor Dashboard.
                            </p>
                        </div>
                    )}

                    {vendorStatus === "Rejected" && (
                        <div className="mb-6 rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-900">
                            <p className="font-bold">Application Requires Revision</p>
                            <p className="mt-0.5">
                                <strong>Admin Reason:</strong> {rejectionReason || "Please review your business details and supporting documents."}
                            </p>
                            <p className="mt-1 text-xs text-rose-700">
                                Update your details below and click <strong>Update &amp; Resubmit</strong> to send your application back for Admin review.
                            </p>
                        </div>
                    )}

                    {statusNotice && (
                        <div
                            className={`mb-6 rounded-2xl px-4 py-3 text-sm font-medium border ${
                                statusNotice.type === "success"
                                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                    : statusNotice.type === "error"
                                    ? "bg-rose-50 border-rose-200 text-rose-800"
                                    : "bg-violet-50 border-violet-200 text-violet-800"
                            }`}
                        >
                            {statusNotice.text}
                        </div>
                    )}

                    {/* Email + Fetch */}
                    <div className="mb-6">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                            Verified Email Id
                        </label>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <input
                                type="email"
                                name="emailid"
                                value={obj.emailid}
                                onChange={doUpdateObj}
                                readOnly={user?.utype === "vendor"}
                                className={`flex-1 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm ${
                                    user?.utype === "vendor" ? "bg-slate-50 text-slate-600" : "bg-white text-slate-900"
                                }`}
                            />
                            <button
                                type="button"
                                onClick={doFind}
                                disabled={fetching}
                                className="bg-slate-800 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-900 disabled:opacity-60 cursor-pointer"
                            >
                                {fetching ? "Fetching..." : "Fetch Existing"}
                            </button>
                        </div>
                    </div>

                    {/* Owner Name + Phone */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                                Owner Name *
                            </label>
                            <input
                                type="text"
                                name="name"
                                placeholder="Full name of owner"
                                value={obj.name}
                                onChange={doUpdateObj}
                                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                                Phone Number *
                            </label>
                            <input
                                type="text"
                                name="contact"
                                placeholder="e.g. +91 9876543210"
                                value={obj.contact}
                                onChange={doUpdateObj}
                                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                            />
                        </div>
                    </div>

                    {/* Business Name + Area */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                                Business Name *
                            </label>
                            <input
                                type="text"
                                name="business"
                                placeholder="Your company or brand name"
                                value={obj.business}
                                onChange={doUpdateObj}
                                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                                Locality / Area
                            </label>
                            <input
                                type="text"
                                name="area"
                                placeholder="Neighborhood or locality"
                                value={obj.area}
                                onChange={doUpdateObj}
                                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                            />
                        </div>
                    </div>

                    {/* Business Description */}
                    <div className="mb-5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                            Business Description
                        </label>
                        <textarea
                            name="description"
                            rows={3}
                            placeholder="Describe your event services, experience, specialties, and packages..."
                            value={obj.description}
                            onChange={doUpdateObj}
                            className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                        />
                    </div>

                    {/* Business Address */}
                    <div className="mb-5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                            Business Address *
                        </label>
                        <textarea
                            name="address"
                            rows={2}
                            placeholder="Full street address"
                            value={obj.address}
                            onChange={doUpdateObj}
                            className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                        />
                    </div>

                    {/* City + Established */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                                City *
                            </label>
                            <input
                                type="text"
                                name="city"
                                placeholder="City of operation"
                                value={obj.city}
                                onChange={doUpdateObj}
                                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                                Established Year
                            </label>
                            <input
                                type="number"
                                name="estd"
                                placeholder="e.g. 2018"
                                value={obj.estd}
                                onChange={doUpdateObj}
                                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                            />
                        </div>
                    </div>

                    {/* Business Categories */}
                    <div className="mb-5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                            Business Categories *
                        </label>
                        <select
                            name="select"
                            value=""
                            onChange={doSelectCategory}
                            className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                        >
                            <option value="">Add a service category...</option>
                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>

                        {obj.selectedCategories.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                                {obj.selectedCategories.map((category) => (
                                    <span
                                        key={category}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-violet-100 text-violet-800"
                                    >
                                        {category}
                                        <button
                                            type="button"
                                            onClick={() => removeCategory(category)}
                                            className="hover:text-rose-600 font-bold cursor-pointer"
                                            aria-label={`Remove ${category}`}
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Website + Instagram */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                                Website
                            </label>
                            <input
                                type="text"
                                name="website"
                                placeholder="https://yourbusiness.com"
                                value={obj.website}
                                onChange={doUpdateObj}
                                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                                Instagram Handle
                            </label>
                            <input
                                type="text"
                                name="insta"
                                placeholder="@yourbusiness"
                                value={obj.insta}
                                onChange={doUpdateObj}
                                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                            />
                        </div>
                    </div>

                    {/* Business Logo / Shop Image + Supporting Certificate */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                        <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50">
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                                Business Logo / Shop Image
                            </label>
                            <input
                                type="file"
                                name="shoppicurl"
                                accept="image/*"
                                onChange={doShopPic}
                                className="w-full text-sm text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-violet-100 file:text-violet-700 file:font-semibold hover:file:bg-violet-200"
                            />
                            {activeShopImg && (
                                <img
                                    src={activeShopImg}
                                    alt="Business Logo Preview"
                                    className="mt-3 w-full h-36 object-cover rounded-xl border border-slate-200 bg-white"
                                />
                            )}
                        </div>

                        <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50">
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                                Business Certificate / Supporting Document
                            </label>
                            <input
                                type="file"
                                name="certpicurl"
                                accept="image/*,.pdf"
                                onChange={doCertPic}
                                className="w-full text-sm text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-violet-100 file:text-violet-700 file:font-semibold hover:file:bg-violet-200"
                            />
                            {activeCertImg && (
                                activeCertImg.toLowerCase().endsWith(".pdf") ? (
                                    <a
                                        href={activeCertImg}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-3 inline-block text-xs font-semibold text-violet-700 underline"
                                    >
                                        View Uploaded Certificate PDF
                                    </a>
                                ) : (
                                    <img
                                        src={activeCertImg}
                                        alt="Certificate Preview"
                                        className="mt-3 w-full h-36 object-cover rounded-xl border border-slate-200 bg-white"
                                    />
                                )
                            )}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap justify-center gap-4 pt-4 border-t border-slate-100">
                        {vendorStatus === "NotRegistered" && (
                            <button
                                type="button"
                                onClick={doSave}
                                disabled={loading}
                                className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-8 py-3 rounded-xl text-sm font-bold shadow-md hover:brightness-105 disabled:opacity-60 cursor-pointer"
                            >
                                {loading ? "Submitting Application..." : "Submit Vendor Registration"}
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={doUpdate}
                            disabled={loading}
                            className="bg-emerald-600 text-white px-8 py-3 rounded-xl text-sm font-bold shadow-sm hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                        >
                            {loading
                                ? "Updating..."
                                : vendorStatus === "Rejected"
                                ? "Update & Resubmit Application"
                                : "Update Profile"}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}

export default Vendor_reg;
