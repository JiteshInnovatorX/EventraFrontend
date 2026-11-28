import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import NavBar from "../NavBar";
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

let initialObj: CitizenFormState = {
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

function Citizen() {
    const { user } = useAuth();
    const location = useLocation();
    const navState = (location.state as { emailid?: string; name?: string; fromOtp?: boolean } | null) || null;

    let [obj, setObj] = useState<CitizenFormState>({
        ...initialObj,
        emailid: navState?.emailid || user?.emailid || "",
        name: navState?.name || user?.name || "",
    });

    let [msg, setMsg] = useState(
        navState?.fromOtp
            ? "Email verified! Complete your Citizen profile & Aadhaar KYC below."
            : ""
    );

    let [frontPreview, setFrontPreview] = useState("");
    let [backPreview, setBackPreview] = useState("");

    useEffect(() => {
        const targetEmail = navState?.emailid || user?.emailid;
        if (targetEmail) {
            setObj((prev) => ({
                ...prev,
                emailid: prev.emailid || targetEmail,
                name: prev.name || navState?.name || user?.name || "",
            }));
            fetchCitizenSilent(targetEmail);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.emailid]);

    async function fetchCitizenSilent(email: string) {
        try {
            let response = await api.post("/citizen/find", { emailid: email });
            if (response.data?.status === true && response.data?.doc) {
                let data = response.data.doc;
                setObj((prevObj) => ({
                    ...prevObj,
                    emailid: data.emailid || prevObj.emailid,
                    acardno: data.acardno || "",
                    name: data.name || prevObj.name,
                    dob: data.dob || "",
                    gender: data.gender || "",
                    address: data.address || "",
                    city: data.city || "",
                    contact: data.contact || "",
                }));
            }
        } catch {
            // Ignore on initial silent check
        }
    }

    function doUpdateObj(event: React.ChangeEvent<HTMLInputElement>) {
        let { name, value } = event.target;
        setObj((prevObj) => ({
            ...prevObj,
            [name]: value,
        }));
    }

    function doFrontPic(event: React.ChangeEvent<HTMLInputElement>) {
        let file = event.target.files?.[0] || null;
        setObj((prevObj) => ({
            ...prevObj,
            aadhaarFront: file,
        }));

        if (file != null) {
            setFrontPreview(URL.createObjectURL(file));
        } else {
            setFrontPreview("");
        }
    }

    function doBackPic(event: React.ChangeEvent<HTMLInputElement>) {
        let file = event.target.files?.[0] || null;
        setObj((prevObj) => ({
            ...prevObj,
            aadhaarBack: file,
        }));

        if (file != null) {
            setBackPreview(URL.createObjectURL(file));
        } else {
            setBackPreview("");
        }
    }

    async function readAadhaar(file: File) {
        let formData = new FormData();
        formData.append("apic", file);
        let response = await api.post("/citizen/ai-read-pic", formData);
        return response.data;
    }

    async function doReadFront() {
        if (obj.aadhaarFront == null) {
            alert("Please select Aadhaar Front image");
            return;
        }

        try {
            setMsg("Reading Aadhaar Front...");
            let response = await readAadhaar(obj.aadhaarFront);
            if (response.status === true) {
                let data = response.data;
                setObj((prevObj) => ({
                    ...prevObj,
                    acardno: data.aadhaar_number || prevObj.acardno,
                    name: data.name || prevObj.name,
                    dob: data.dob || prevObj.dob,
                    gender: data.gender || prevObj.gender,
                }));
                setMsg("Aadhaar Front Read Successfully");
            } else {
                setMsg(response.msg || "AI Reading Failed");
            }
        } catch (err) {
            console.log(err);
            setMsg("Error while reading Aadhaar Front");
        }
    }

    async function doReadBack() {
        if (obj.aadhaarBack == null) {
            alert("Please select Aadhaar Back image");
            return;
        }

        try {
            setMsg("Reading Aadhaar Back...");
            let response = await readAadhaar(obj.aadhaarBack);
            if (response.status === true) {
                let data = response.data;
                setObj((prevObj) => ({
                    ...prevObj,
                    address: data.address || prevObj.address,
                    city: data.city || prevObj.city,
                }));
                setMsg("Aadhaar Back Read Successfully");
            } else {
                setMsg(response.msg || "AI Reading Failed");
            }
        } catch (err) {
            console.log(err);
            setMsg("Error while reading Aadhaar Back");
        }
    }

    async function doSave() {
        try {
            let response = await api.post("/citizen/save", {
                emailid: obj.emailid,
                acardno: obj.acardno,
                name: obj.name,
                dob: obj.dob,
                gender: obj.gender,
                address: obj.address,
                city: obj.city,
                contact: obj.contact,
            });

            if (response.data.status === true) {
                setMsg("Citizen Data Saved Successfully");
            } else {
                setMsg(response.data.msg);
            }
        } catch (err) {
            console.log(err);
            setMsg("Citizen with this Email ID already exists. Please Fetch and Modify.");
        }
    }

    async function doFind() {
        try {
            let response = await api.post("/citizen/find", {
                emailid: obj.emailid,
            });

            if (response.data.status === true) {
                let data = response.data.doc;
                setObj((prevObj) => ({
                    ...prevObj,
                    emailid: data.emailid || "",
                    acardno: data.acardno || "",
                    name: data.name || "",
                    dob: data.dob || "",
                    gender: data.gender || "",
                    address: data.address || "",
                    city: data.city || "",
                    contact: data.contact || "",
                }));
                setMsg("Citizen Record Found");
            } else {
                setMsg("Citizen Record Not Found");
            }
        } catch (err) {
            console.log(err);
            setMsg("Error while finding Citizen");
        }
    }

    async function doModify() {
        try {
            let response = await api.post("/citizen/update", {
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
                setMsg("Citizen Data Modified Successfully");
            }
        } catch (err) {
            console.log(err);
            setMsg("Error while modifying Citizen Data");
        }
    }

    return (
        <>
            <NavBar page="citizen" />

            <div className="min-h-[calc(100vh-72px)] bg-violet-50/40 py-8 px-4">
                <div className="max-w-5xl mx-auto bg-white p-6 sm:p-8 rounded-3xl border border-violet-100 shadow-lg shadow-violet-950/5">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5 mb-6">
                        <div>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 mb-2">
                                Verified Citizen Dashboard
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 m-0">
                                Citizen Registration &amp; Profile
                            </h2>
                        </div>
                        <div className="flex gap-2.5">
                            <Link
                                to="/events"
                                className="px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 transition-colors"
                            >
                                Find Event Vendors
                            </Link>
                            <Link
                                to="/"
                                className="px-4 py-2.5 rounded-xl border border-violet-200 text-violet-700 text-sm font-semibold hover:bg-violet-50 transition-colors"
                            >
                                Explore Events
                            </Link>
                        </div>
                    </div>

                    {/* Email + Fetch */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
                        <label className="w-28 font-bold text-sm text-slate-700">Email ID</label>
                        <input
                            type="email"
                            name="emailid"
                            value={obj.emailid}
                            onChange={doUpdateObj}
                            readOnly={user?.utype === "citizen"}
                            className={`flex-1 px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm ${
                                user?.utype === "citizen" ? "bg-slate-50 text-slate-600" : "bg-white"
                            }`}
                        />
                        <button
                            type="button"
                            onClick={doFind}
                            className="px-6 py-2.5 rounded-xl bg-slate-800 text-white text-sm font-semibold hover:bg-slate-900 cursor-pointer"
                        >
                            Fetch
                        </button>
                    </div>

                    {/* Main Two Column Area */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 border-t border-slate-100 pt-6">
                        {/* LEFT SIDE */}
                        <div className="lg:col-span-5 border border-slate-200 rounded-2xl p-5 bg-slate-50/40">
                            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2.5 mb-4 mt-0">
                                Aadhaar Upload
                            </h3>

                            {/* Aadhaar Front */}
                            <div className="mb-6">
                                <h4 className="text-sm font-semibold text-slate-700 mb-2">Aadhaar Front</h4>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={doFrontPic}
                                    className="w-full mb-3 text-sm text-slate-600"
                                />
                                {frontPreview !== "" && (
                                    <div className="mb-3">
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
                                    className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold hover:bg-slate-900 cursor-pointer"
                                >
                                    Read Front
                                </button>
                            </div>

                            {/* Aadhaar Back */}
                            <div>
                                <h4 className="text-sm font-semibold text-slate-700 mb-2">Aadhaar Back</h4>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={doBackPic}
                                    className="w-full mb-3 text-sm text-slate-600"
                                />
                                {backPreview !== "" && (
                                    <div className="mb-3">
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
                                    className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold hover:bg-slate-900 cursor-pointer"
                                >
                                    Read Back
                                </button>
                            </div>
                        </div>

                        {/* RIGHT SIDE */}
                        <div className="lg:col-span-7 border border-slate-200 rounded-2xl p-5">
                            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2.5 mb-4 mt-0">
                                Aadhaar Details
                            </h3>

                            <div className="space-y-3.5">
                                <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                                    <label className="text-sm font-semibold text-slate-700">Aadhaar Number</label>
                                    <input
                                        type="text"
                                        name="acardno"
                                        value={obj.acardno}
                                        onChange={doUpdateObj}
                                        className="sm:col-span-2 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                                    <label className="text-sm font-semibold text-slate-700">Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={obj.name}
                                        onChange={doUpdateObj}
                                        className="sm:col-span-2 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                                    <label className="text-sm font-semibold text-slate-700">Date of Birth</label>
                                    <input
                                        type="text"
                                        name="dob"
                                        value={obj.dob}
                                        onChange={doUpdateObj}
                                        className="sm:col-span-2 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                                    <label className="text-sm font-semibold text-slate-700">Gender</label>
                                    <input
                                        type="text"
                                        name="gender"
                                        value={obj.gender}
                                        onChange={doUpdateObj}
                                        className="sm:col-span-2 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 items-start gap-2">
                                    <label className="text-sm font-semibold text-slate-700 pt-2">Address</label>
                                    <textarea
                                        name="address"
                                        value={obj.address}
                                        onChange={(event) => {
                                            setObj((prevObj) => ({
                                                ...prevObj,
                                                address: event.target.value,
                                            }));
                                        }}
                                        rows={3}
                                        className="sm:col-span-2 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                                    <label className="text-sm font-semibold text-slate-700">City</label>
                                    <input
                                        type="text"
                                        name="city"
                                        value={obj.city}
                                        onChange={doUpdateObj}
                                        className="sm:col-span-2 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                                    <label className="text-sm font-semibold text-slate-700">Contact</label>
                                    <input
                                        type="text"
                                        name="contact"
                                        value={obj.contact}
                                        onChange={doUpdateObj}
                                        className="sm:col-span-2 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-wrap justify-center gap-4 mt-7">
                        <button
                            type="button"
                            onClick={doSave}
                            className="px-7 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold shadow-sm hover:brightness-105 cursor-pointer"
                        >
                            Upload Data
                        </button>

                        <button
                            type="button"
                            onClick={doModify}
                            className="px-7 py-2.5 rounded-xl bg-slate-700 text-white text-sm font-bold hover:bg-slate-800 cursor-pointer"
                        >
                            Modify
                        </button>
                    </div>

                    {/* Message */}
                    {msg && (
                        <p className="text-center mt-5 text-sm font-semibold text-violet-800 bg-violet-50 border border-violet-200 rounded-xl py-2.5 px-4">
                            {msg}
                        </p>
                    )}
                </div>
            </div>
        </>
    );
}

export default Citizen;
