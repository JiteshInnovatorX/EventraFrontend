import { useEffect, useState } from "react";
import api from "../utils/api";

interface Vendor {
    _id: string;
    name?: string;
    business?: string;
    emailid?: string;
    contact?: string;
    city?: string;
    area?: string;
    address?: string;
    shoppicurl?: string;
    selectedCategories?: string[];
}

function Favourites() {
    const [vendors, setVendors] = useState<Vendor[]>([]);

    async function loadFavourites() {
        try {
            const res = await api.get("/favourite/mine");
            setVendors(res.data.vendors || []);
        } catch (error) {
            console.error("Unable to load favourites:", error);
        }
    }

    async function removeFavourite(vendorId: string) {
        try {
            await api.delete(`/favourite/${vendorId}`);
            setVendors((prev) => prev.filter((v) => v._id !== vendorId));
        } catch (error) {
            console.error("Unable to remove favourite:", error);
        }
    }

    useEffect(() => {
        loadFavourites();
    }, []);

    return (
        <div className="event-page">
            <div className="event-results-card">
                <div className="event-results-header">
                    <div>
                        <h2>My Favourite Vendors</h2>
                        <p>Your saved vendors appear here.</p>
                    </div>
                </div>

                {vendors.length === 0 ? (
                    <div className="event-empty-result">
                        <h3>No favourite vendors yet</h3>
                        <p>Add vendors using the heart icon on the Search page.</p>
                    </div>
                ) : (
                    <div className="event-vendor-list">
                        {vendors.map((vendor) => (
                            <article className="event-vendor-card" key={vendor._id}>
                                <div className="event-vendor-image">
                                    {vendor.shoppicurl ? (
                                        <img
                                            src={vendor.shoppicurl}
                                            alt={vendor.business || "Vendor"}
                                        />
                                    ) : (
                                        <div className="event-image-placeholder">
                                            {vendor.name?.charAt(0).toUpperCase() || "V"}
                                        </div>
                                    )}
                                </div>

                                <div className="event-vendor-content">
                                    <div className="event-vendor-title">
                                        <h3>{vendor.business || vendor.name || "Vendor"}</h3>

                                        <button
                                            type="button"
                                            onClick={() => removeFavourite(vendor._id)}
                                            style={{
                                                border: "none",
                                                background: "transparent",
                                                cursor: "pointer",
                                                fontSize: "24px"
                                            }}
                                        >
                                            ❤️
                                        </button>
                                    </div>

                                    <p>Owner: {vendor.name || "-"}</p>
                                    <p>Email: {vendor.emailid || "-"}</p>
                                    <p>Contact: {vendor.contact || "-"}</p>
                                    <p>City: {vendor.city || "-"}</p>
                                    <p>Area: {vendor.area || "-"}</p>
                                    <p>Address: {vendor.address || "-"}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Favourites;