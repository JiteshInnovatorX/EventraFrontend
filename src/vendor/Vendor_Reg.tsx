import React, { useState } from 'react'
import axios from "axios";


interface VendorFormState {
    emailid: string;
    name: string;
    contact: string;
    business: string;
    area: string;
    address: string;
    city: string;
    estd: string;
    select: string;
    selectedCategories: string[];
    website: string;
    insta: string;
    shoppicurl: File | null;
    certpicurl: File | null;
    shopPicUrl: string;
    certPicUrl: string;
}


let initial_obj: VendorFormState = {
    emailid: "",
    name: "",
    contact: "",
    business: "",
    area: "",
    address: "",
    city: "",
    estd: "",
    select: "",
    selectedCategories: [],
    website: "",
    insta: "",
    shoppicurl: null,
    certpicurl: null,
    shopPicUrl: "",
    certPicUrl: ""
};


function Vendor_reg() {

    let [obj, setObj] = useState<VendorFormState>(initial_obj);


    let categories = [
        "Decoration",
        "Photography",
        "Catering",
        "Music",
        "Mehndi"
    ];


    // =====================================================
    // AXIOS FUNCTIONS
    // =====================================================

    function saveVendor(obj: VendorFormState) {

        let formData = new FormData();

        formData.append("emailid", obj.emailid);
        formData.append("name", obj.name);
        formData.append("contact", obj.contact);
        formData.append("business", obj.business);
        formData.append("area", obj.area);
        formData.append("address", obj.address);
        formData.append("city", obj.city);
        formData.append("estd", obj.estd);

        formData.append(
            "selectedCategories",
            JSON.stringify(obj.selectedCategories)
        );

        formData.append("website", obj.website);
        formData.append("insta", obj.insta);


        if (obj.shoppicurl) {
            formData.append("shoppicurl", obj.shoppicurl);
        }


        if (obj.certpicurl) {
            formData.append("certpicurl", obj.certpicurl);
        }


        return axios.post(
            "http://localhost:2002/vendor/signup",
            formData
        );
    }


    function updateVendor(obj: VendorFormState) {

        let formData = new FormData();

        formData.append("emailid", obj.emailid);
        formData.append("name", obj.name);
        formData.append("contact", obj.contact);
        formData.append("business", obj.business);
        formData.append("area", obj.area);
        formData.append("address", obj.address);
        formData.append("city", obj.city);
        formData.append("estd", obj.estd);

        formData.append(
            "selectedCategories",
            JSON.stringify(obj.selectedCategories)
        );

        formData.append("website", obj.website);
        formData.append("insta", obj.insta);


        formData.append(
            "shoppicurl",
            obj.shopPicUrl || ""
        );

        formData.append(
            "certpicurl",
            obj.certPicUrl || ""
        );


        // New shop picture selected
        if (obj.shoppicurl) {
            formData.append("shoppicurl", obj.shoppicurl);
        }


        // New certificate selected
        if (obj.certpicurl) {
            formData.append("certpicurl", obj.certpicurl);
        }


        return axios.post(
            "http://localhost:2002/vendor/update",
            formData
        );
    }


    function findVendor(emailid: string) {

        return axios.post(
            "http://localhost:2002/vendor/find",
            {
                emailid: emailid
            }
        );
    }


    // =====================================================
    // NORMAL INPUT FIELDS
    // =====================================================

    function doUpdateObj(
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) {

        let { name, value } = event.target;

        setObj((prevObj) => ({
            ...prevObj,
            [name]: value
        }));
    }


    // =====================================================
    // SAVE
    // =====================================================

    async function doSave() {

        try {

            let resp = await saveVendor(obj);

            console.log(resp.data);

            alert("Vendor saved successfully");

        }
        catch (err) {

            console.log(err);

            alert("Vendor save failed");

        }
    }


    // =====================================================
    // SELECT BUSINESS CATEGORY
    // =====================================================

    function doSelectCategory(
        event: React.ChangeEvent<HTMLSelectElement>
    ) {

        let selectedValue = event.target.value;


        if (selectedValue === "") {
            return;
        }


        if (!obj.selectedCategories.includes(selectedValue)) {

            setObj((prevObj) => ({
                ...prevObj,

                selectedCategories: [
                    ...prevObj.selectedCategories,
                    selectedValue
                ]
            }));

        }
    }


    // =====================================================
    // SHOP PICTURE
    // =====================================================

    function doShopPic(
        event: React.ChangeEvent<HTMLInputElement>
    ) {

        let file = event.target.files?.[0] ?? null;

        setObj((prevObj) => ({
            ...prevObj,
            shoppicurl: file
        }));
    }


    // =====================================================
    // BUSINESS CERTIFICATE
    // =====================================================

    function doCertPic(
        event: React.ChangeEvent<HTMLInputElement>
    ) {

        let file = event.target.files?.[0] ?? null;

        setObj((prevObj) => ({
            ...prevObj,
            certpicurl: file
        }));
    }


    // =====================================================
    // UPDATE
    // =====================================================

    async function doUpdate() {

        try {

            let resp = await updateVendor(obj);

            console.log(resp.data);

            alert("Vendor Updated Successfully");

        }
        catch (err) {

            console.log(err);

            alert("Vendor Update Failed");

        }
    }


    // =====================================================
    // FIND / FETCH
    // =====================================================

    async function doFind() {

        try {

            let resp = await findVendor(obj.emailid);

            console.log(resp.data);


            if (resp.data.status === true) {

                let doc = resp.data.doc;


                setObj((prevObj) => ({

                    ...prevObj,

                    emailid: doc.emailid,
                    name: doc.name || "",
                    contact: doc.contact || "",
                    business: doc.business || "",
                    area: doc.area || "",
                    address: doc.address || "",
                    city: doc.city || "",
                    estd: doc.estd || "",

                    selectedCategories:
                        doc.selectedCategories || [],

                    website: doc.website || "",
                    insta: doc.insta || "",

                    shopPicUrl:
                        doc.shoppicurl || "",

                    certPicUrl:
                        doc.certpicurl || ""

                }));


                alert("Vendor Found");

            }
            else {

                alert("Vendor Not Found");

            }

        }
        catch (err) {

            console.log(err);

            alert("Fetch failed");

        }
    }


    // =====================================================
    // UI
    // =====================================================

    return (

        <div className="min-h-screen bg-gray-100 py-8">

            <div className="max-w-5xl mx-auto bg-white p-8 rounded-lg shadow">

                <h1 className="text-3xl font-bold text-center mb-8">
                    Vendor Registration
                </h1>


                {/* Email + Fetch */}

                <div className="mb-5">

                    <label className="block font-semibold mb-2">
                        Email Id
                    </label>

                    <div className="flex gap-3">

                        <input
                            type="email"
                            name="emailid"
                            value={obj.emailid}
                            onChange={doUpdateObj}
                            className="flex-1 border border-gray-300 rounded px-3 py-2"
                        />


                        <button
                            type="button"
                            onClick={doFind}
                            className="bg-gray-600 text-white px-6 py-2 rounded hover:bg-gray-700"
                        >
                            Fetch
                        </button>

                    </div>

                </div>


                {/* Name + Contact */}

                <div className="grid grid-cols-2 gap-6 mb-5">

                    <div>

                        <label className="block font-semibold mb-2">
                            Name
                        </label>

                        <input
                            type="text"
                            name="name"
                            value={obj.name}
                            onChange={doUpdateObj}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />

                    </div>


                    <div>

                        <label className="block font-semibold mb-2">
                            Contact
                        </label>

                        <input
                            type="text"
                            name="contact"
                            value={obj.contact}
                            onChange={doUpdateObj}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />

                    </div>

                </div>


                {/* Business + Area */}

                <div className="grid grid-cols-2 gap-6 mb-5">

                    <div>

                        <label className="block font-semibold mb-2">
                            Business
                        </label>

                        <input
                            type="text"
                            name="business"
                            value={obj.business}
                            onChange={doUpdateObj}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />

                    </div>


                    <div>

                        <label className="block font-semibold mb-2">
                            Area
                        </label>

                        <input
                            type="text"
                            name="area"
                            value={obj.area}
                            onChange={doUpdateObj}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />

                    </div>

                </div>


                {/* Address */}

                <div className="mb-5">

                    <label className="block font-semibold mb-2">
                        Address
                    </label>

                    <textarea
                        name="address"
                        rows={3}
                        value={obj.address}
                        onChange={doUpdateObj}
                        className="w-full border border-gray-300 rounded px-3 py-2"
                    />

                </div>


                {/* City + Established */}

                <div className="grid grid-cols-2 gap-6 mb-5">

                    <div>

                        <label className="block font-semibold mb-2">
                            City
                        </label>

                        <input
                            type="text"
                            name="city"
                            value={obj.city}
                            onChange={doUpdateObj}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />

                    </div>


                    <div>

                        <label className="block font-semibold mb-2">
                            Estd. in
                        </label>

                        <input
                            type="number"
                            name="estd"
                            value={obj.estd}
                            onChange={doUpdateObj}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />

                    </div>

                </div>


                {/* Select Business Categories */}

                <div className="mb-5">

                    <label className="block font-semibold mb-2">
                        Select Business Categories
                    </label>

                    <select
                        name="select"
                        value=""
                        onChange={doSelectCategory}
                        className="w-full border border-gray-300 rounded px-3 py-2"
                    >

                        <option value="">
                            Select Category
                        </option>


                        {categories.map((category) => (

                            <option
                                key={category}
                                value={category}
                            >
                                {category}
                            </option>

                        ))}

                    </select>

                </div>


                {/* Selected Categories */}

                <div className="mb-5">

                    <label className="block font-semibold mb-2">
                        Selected Categories
                    </label>

                    <select
                        multiple
                        value={obj.selectedCategories}
                        className="w-full border border-gray-300 rounded px-3 py-2"
                        size={4}
                    >

                        {obj.selectedCategories.map((category) => (

                            <option
                                key={category}
                                value={category}
                            >
                                {category}
                            </option>

                        ))}

                    </select>

                </div>


                {/* Website + Instagram */}

                <div className="grid grid-cols-2 gap-6 mb-5">

                    <div>

                        <label className="block font-semibold mb-2">
                            Website
                        </label>

                        <input
                            type="text"
                            name="website"
                            value={obj.website}
                            onChange={doUpdateObj}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />

                    </div>


                    <div>

                        <label className="block font-semibold mb-2">
                            Insta Id
                        </label>

                        <input
                            type="text"
                            name="insta"
                            value={obj.insta}
                            onChange={doUpdateObj}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />

                    </div>

                </div>


                {/* Shop Picture + Certificate */}

                <div className="grid grid-cols-2 gap-6 mb-5">

                    <div>

                        <label className="block font-semibold mb-2">
                            Shop Picture
                        </label>

                        <input
                            type="file"
                            name="shoppicurl"
                            accept="image/*"
                            onChange={doShopPic}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />

                    </div>


                    <div>

                        <label className="block font-semibold mb-2">
                            Business Certificate
                        </label>

                        <input
                            type="file"
                            name="certpicurl"
                            accept="image/*,.pdf"
                            onChange={doCertPic}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />

                    </div>

                </div>


                {/* Buttons */}

                <div className="flex justify-center gap-4 mt-8">

                    <button
                        type="button"
                        onClick={doSave}
                        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
                    >
                        Save
                    </button>


                    <button
                        type="button"
                        onClick={doUpdate}
                        className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
                    >
                        Update
                    </button>

                </div>

            </div>

        </div>

    )
}

export default Vendor_reg