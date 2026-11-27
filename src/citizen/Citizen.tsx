import React, { useState } from "react";
import axios from "axios";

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
    aadhaarBack: null
};

function Citizen() {
    let [obj, setObj] =
        useState<CitizenFormState>(initialObj);

    let [msg, setMsg] =
        useState("");

    let [frontPreview, setFrontPreview] =
        useState("");

    let [backPreview, setBackPreview] =
        useState("");


    function doUpdateObj(
        event: React.ChangeEvent<HTMLInputElement>
    ) {
        let { name, value } = event.target;

        setObj((prevObj) => ({
            ...prevObj,
            [name]: value
        }));
    }


    function doFrontPic(
        event: React.ChangeEvent<HTMLInputElement>
    ) {
        let file = event.target.files?.[0] || null;

        setObj((prevObj) => ({
            ...prevObj,
            aadhaarFront: file
        }));

        if (file != null) {
            let imageUrl = URL.createObjectURL(file);

            setFrontPreview(imageUrl);
        }
        else {
            setFrontPreview("");
        }
    }


    function doBackPic(
        event: React.ChangeEvent<HTMLInputElement>
    ) {
        let file = event.target.files?.[0] || null;

        setObj((prevObj) => ({
            ...prevObj,
            aadhaarBack: file
        }));

        if (file != null) {
            let imageUrl = URL.createObjectURL(file);

            setBackPreview(imageUrl);
        }
        else {
            setBackPreview("");
        }
    }


    async function readAadhaar(file: File) {
        let formData = new FormData();

        formData.append("apic", file);

        let response = await axios.post(
            "http://localhost:2002/citizen/ai-read-pic",
            formData
        );

        return response.data;
    }


    async function doReadFront() {
        if (obj.aadhaarFront == null) {
            alert("Please select Aadhaar Front image");
            return;
        }

        try {
            setMsg("Reading Aadhaar Front...");

            let response = await readAadhaar(
                obj.aadhaarFront
            );

            console.log("Front AI Response:", response);

            if (response.status === true) {
                let data = response.data;

                setObj((prevObj) => ({
                    ...prevObj,

                    acardno:
                        data.aadhaar_number || prevObj.acardno,

                    name:
                        data.name || prevObj.name,

                    dob:
                        data.dob || prevObj.dob,

                    gender:
                        data.gender || prevObj.gender
                }));

                setMsg("Aadhaar Front Read Successfully");
            }
            else {
                setMsg(
                    response.msg ||
                    "AI Reading Failed"
                );
            }
        }
        catch (err) {
            console.log(err);

            setMsg(
                "Error while reading Aadhaar Front"
            );
        }
    }


    async function doReadBack() {
        if (obj.aadhaarBack == null) {
            alert("Please select Aadhaar Back image");
            return;
        }

        try {
            setMsg("Reading Aadhaar Back...");

            let response = await readAadhaar(
                obj.aadhaarBack
            );

            console.log("Back AI Response:", response);

            if (response.status === true) {
                let data = response.data;

                setObj((prevObj) => ({
                    ...prevObj,

                    address:
                        data.address || prevObj.address,

                    city:
                        data.city || prevObj.city
                }));

                setMsg(
                    "Aadhaar Back Read Successfully"
                );
            }
            else {
                setMsg(
                    response.msg ||
                    "AI Reading Failed"
                );
            }
        }
        catch (err) {
            console.log(err);

            setMsg(
                "Error while reading Aadhaar Back"
            );
        }
    }


    async function doSave() {
        try {
            let response = await axios.post(
                "http://localhost:2002/citizen/save",
                {
                    emailid: obj.emailid,
                    acardno: obj.acardno,
                    name: obj.name,
                    dob: obj.dob,
                    gender: obj.gender,
                    address: obj.address,
                    city: obj.city,
                    contact: obj.contact
                }
            );

            console.log(response.data);

            if (response.data.status === true) {
                setMsg(
                    "Citizen Data Saved Successfully"
                );
            }
            else {
                setMsg(response.data.msg);
            }
        }
        catch (err) {
            console.log(err);

            setMsg(
                "Citizen with this Email ID already exists. Please Fetch and Modify."
            );
        }
    }


    async function doFind() {
        try {
            let response = await axios.post(
                "http://localhost:2002/citizen/find",
                {
                    emailid: obj.emailid
                }
            );

            console.log(response.data);

            if (response.data.status === true) {
                let data = response.data.doc;

                setObj((prevObj) => ({
                    ...prevObj,

                    emailid:
                        data.emailid || "",

                    acardno:
                        data.acardno || "",

                    name:
                        data.name || "",

                    dob:
                        data.dob || "",

                    gender:
                        data.gender || "",

                    address:
                        data.address || "",

                    city:
                        data.city || "",

                    contact:
                        data.contact || ""
                }));

                setMsg(
                    "Citizen Record Found"
                );
            }
            else {
                setMsg(
                    "Citizen Record Not Found"
                );
            }
        }
        catch (err) {
            console.log(err);

            setMsg(
                "Error while finding Citizen"
            );
        }
    }


    async function doModify() {
        try {
            let response = await axios.post(
                "http://localhost:2002/citizen/update",
                {
                    emailid: obj.emailid,
                    acardno: obj.acardno,
                    name: obj.name,
                    dob: obj.dob,
                    gender: obj.gender,
                    address: obj.address,
                    city: obj.city,
                    contact: obj.contact
                }
            );

            console.log(response.data);

            if (response.data != null) {
                setMsg(
                    "Citizen Data Modified Successfully"
                );
            }
        }
        catch (err) {
            console.log(err);

            setMsg(
                "Error while modifying Citizen Data"
            );
        }
    }


    return (
        <div
            style={{
                width: "95%",
                maxWidth: "1100px",
                margin: "30px auto",
                padding: "25px",
                border: "1px solid #ccc",
                borderRadius: "10px",
                fontFamily: "Arial, sans-serif",
                boxSizing: "border-box",
                backgroundColor: "#ffffff"
            }}
        >

            {/* Heading */}

            <h2
                style={{
                    textAlign: "center",
                    marginBottom: "25px"
                }}
            >
                Citizen Registration
            </h2>


            {/* Email + Fetch */}

            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "15px",
                    marginBottom: "25px"
                }}
            >

                <label
                    style={{
                        width: "100px",
                        fontWeight: "bold"
                    }}
                >
                    Email ID
                </label>

                <input
                    type="email"
                    name="emailid"
                    value={obj.emailid}
                    onChange={doUpdateObj}
                    style={{
                        flex: 1,
                        padding: "10px",
                        border: "1px solid #aaa",
                        borderRadius: "5px",
                        fontSize: "15px"
                    }}
                />

                <button
                    onClick={doFind}
                    style={{
                        padding: "10px 25px",
                        border: "none",
                        borderRadius: "5px",
                        cursor: "pointer",
                        backgroundColor: "#333",
                        color: "white"
                    }}
                >
                    Fetch
                </button>

            </div>


            {/* Main Two Column Area */}

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "35% 65%",
                    gap: "25px",
                    borderTop: "1px solid #ddd",
                    paddingTop: "25px"
                }}
            >

                {/* LEFT SIDE */}

                <div
                    style={{
                        border: "1px solid #ddd",
                        borderRadius: "8px",
                        padding: "20px"
                    }}
                >

                    <h3
                        style={{
                            marginTop: "0",
                            borderBottom: "1px solid #ddd",
                            paddingBottom: "10px"
                        }}
                    >
                        Aadhaar Upload
                    </h3>


                    {/* Aadhaar Front */}

                    <div
                        style={{
                            marginBottom: "30px"
                        }}
                    >

                        <h4>
                            Aadhaar Front
                        </h4>

                        <input
                            type="file"
                            accept="image/*"
                            onChange={doFrontPic}
                            style={{
                                width: "100%",
                                marginBottom: "12px"
                            }}
                        />


                        {/* Front Preview */}

                        {frontPreview !== "" &&
                            (
                                <div
                                    style={{
                                        marginBottom: "12px",
                                        textAlign: "center"
                                    }}
                                >

                                    <img
                                        src={frontPreview}
                                        alt="Aadhaar Front Preview"
                                        style={{
                                            width: "100%",
                                            maxHeight: "180px",
                                            objectFit: "contain",
                                            border: "1px solid #aaa",
                                            borderRadius: "5px",
                                            display: "block"
                                        }}
                                    />

                                </div>
                            )}


                        <button
                            onClick={doReadFront}
                            style={{
                                padding: "9px 20px",
                                border: "none",
                                borderRadius: "5px",
                                cursor: "pointer",
                                backgroundColor: "#333",
                                color: "white"
                            }}
                        >
                            Read Front
                        </button>

                    </div>


                    {/* Aadhaar Back */}

                    <div>

                        <h4>
                            Aadhaar Back
                        </h4>

                        <input
                            type="file"
                            accept="image/*"
                            onChange={doBackPic}
                            style={{
                                width: "100%",
                                marginBottom: "12px"
                            }}
                        />


                        {/* Back Preview */}

                        {backPreview !== "" &&
                            (
                                <div
                                    style={{
                                        marginBottom: "12px",
                                        textAlign: "center"
                                    }}
                                >

                                    <img
                                        src={backPreview}
                                        alt="Aadhaar Back Preview"
                                        style={{
                                            width: "100%",
                                            maxHeight: "180px",
                                            objectFit: "contain",
                                            border: "1px solid #aaa",
                                            borderRadius: "5px",
                                            display: "block"
                                        }}
                                    />

                                </div>
                            )}


                        <button
                            onClick={doReadBack}
                            style={{
                                padding: "9px 20px",
                                border: "none",
                                borderRadius: "5px",
                                cursor: "pointer",
                                backgroundColor: "#333",
                                color: "white"
                            }}
                        >
                            Read Back
                        </button>

                    </div>

                </div>


                {/* RIGHT SIDE */}

                <div
                    style={{
                        border: "1px solid #ddd",
                        borderRadius: "8px",
                        padding: "20px"
                    }}
                >

                    <h3
                        style={{
                            marginTop: "0",
                            borderBottom: "1px solid #ddd",
                            paddingBottom: "10px"
                        }}
                    >
                        Aadhaar Details
                    </h3>


                    {/* Aadhaar Number */}

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "160px 1fr",
                            alignItems: "center",
                            gap: "10px",
                            marginBottom: "15px"
                        }}
                    >

                        <label>
                            Aadhaar Number
                        </label>

                        <input
                            type="text"
                            name="acardno"
                            value={obj.acardno}
                            onChange={doUpdateObj}
                            style={{
                                padding: "9px",
                                border: "1px solid #aaa",
                                borderRadius: "5px"
                            }}
                        />

                    </div>


                    {/* Name */}

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "160px 1fr",
                            alignItems: "center",
                            gap: "10px",
                            marginBottom: "15px"
                        }}
                    >

                        <label>
                            Name
                        </label>

                        <input
                            type="text"
                            name="name"
                            value={obj.name}
                            onChange={doUpdateObj}
                            style={{
                                padding: "9px",
                                border: "1px solid #aaa",
                                borderRadius: "5px"
                            }}
                        />

                    </div>


                    {/* DOB */}

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "160px 1fr",
                            alignItems: "center",
                            gap: "10px",
                            marginBottom: "15px"
                        }}
                    >

                        <label>
                            Date of Birth
                        </label>

                        <input
                            type="text"
                            name="dob"
                            value={obj.dob}
                            onChange={doUpdateObj}
                            style={{
                                padding: "9px",
                                border: "1px solid #aaa",
                                borderRadius: "5px"
                            }}
                        />

                    </div>


                    {/* Gender */}

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "160px 1fr",
                            alignItems: "center",
                            gap: "10px",
                            marginBottom: "15px"
                        }}
                    >

                        <label>
                            Gender
                        </label>

                        <input
                            type="text"
                            name="gender"
                            value={obj.gender}
                            onChange={doUpdateObj}
                            style={{
                                padding: "9px",
                                border: "1px solid #aaa",
                                borderRadius: "5px"
                            }}
                        />

                    </div>


                    {/* Address */}

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "160px 1fr",
                            gap: "10px",
                            marginBottom: "15px"
                        }}
                    >

                        <label>
                            Address
                        </label>

                        <textarea
                            name="address"
                            value={obj.address}
                            onChange={(event) => {
                                setObj((prevObj) => ({
                                    ...prevObj,
                                    address:
                                        event.target.value
                                }));
                            }}
                            rows={4}
                            style={{
                                padding: "9px",
                                border: "1px solid #aaa",
                                borderRadius: "5px",
                                resize: "vertical"
                            }}
                        />

                    </div>


                    {/* City */}

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "160px 1fr",
                            alignItems: "center",
                            gap: "10px"
                        }}
                    >

                        <label>
                            City
                        </label>

                        <input
                            type="text"
                            name="city"
                            value={obj.city}
                            onChange={doUpdateObj}
                            style={{
                                padding: "9px",
                                border: "1px solid #aaa",
                                borderRadius: "5px"
                            }}
                        />

                        {/* Contact */}

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "160px 1fr",
                                alignItems: "center",
                                gap: "10px",
                                marginTop: "15px"
                            }}
                        >
                            <label>
                                Contact
                            </label>

                            <input
                                type="text"
                                name="contact"
                                value={obj.contact}
                                onChange={doUpdateObj}
                                style={{
                                    padding: "9px",
                                    border: "1px solid #aaa",
                                    borderRadius: "5px"
                                }}
                            />
                        </div>



                    </div>

                </div>

            </div>

            {/* Buttons */}

            <div
                style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: "15px",
                    marginTop: "25px"
                }}
            >

                <button
                    onClick={doSave}
                    style={{
                        padding: "11px 30px",
                        border: "none",
                        borderRadius: "5px",
                        cursor: "pointer",
                        backgroundColor: "#333",
                        color: "white",
                        fontSize: "15px"
                    }}
                >
                    Upload Data
                </button>

                <button
                    onClick={doModify}
                    style={{
                        padding: "11px 30px",
                        border: "none",
                        borderRadius: "5px",
                        cursor: "pointer",
                        backgroundColor: "#555",
                        color: "white",
                        fontSize: "15px"
                    }}
                >
                    Modify
                </button>

            </div>


            {/* Message */}

            <p
                style={{
                    textAlign: "center",
                    marginTop: "20px",
                    fontWeight: "bold"
                }}
            >
                {msg}
            </p>

        </div>
    );
}

export default Citizen;