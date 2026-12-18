
import { useEffect, useState } from "react";
import api from "../utils/api";
import "./Event.css";

type EventOption = { event: string };

type Vendor = {
    _id?: string;
    name?: string;
    business?: string;
    emailid?: string;
    contact?: string;
    city?: string;
    area?: string;
    address?: string;
    website?: string;
    insta?: string;
    shoppicurl?: string;
    selectedCategories?: string[];
};

function Event() {
    const [cities, setCities] = useState<string[]>([]);
    const [city, setCity] = useState("");
    const [events, setEvents] = useState<EventOption[]>([]);
    const [selectedEvent, setSelectedEvent] = useState("");
    const [services, setServices] = useState<string[]>([]);
    const [service, setService] = useState("");
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [loadingServices, setLoadingServices] = useState(false);
    const [loadingVendors, setLoadingVendors] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const [favouriteIds, setFavouriteIds] = useState<string[]>([]);
    const [ratingSummary, setRatingSummary] = useState<
        Record<string, { averageRating: number; totalRatings: number }>
    >({});
    const [myRatings, setMyRatings] = useState<Record<string, number>>({});

    useEffect(() => {
        api.get("/event/cities")
            .then((res) => setCities(res.data))
            .catch((err) => {
                console.error("Unable to load cities:", err);
                setErrorMessage("Unable to load cities. Please try again.");
            });

        api.get("/event/events")
            .then((res) => setEvents(res.data))
            .catch((err) => {
                console.error("Unable to load events:", err);
                setErrorMessage("Unable to load events. Please try again.");
            });
    }, []);

    function doCityChange(e: React.ChangeEvent<HTMLSelectElement>) {
        setCity(e.target.value);
        setSelectedEvent("");
        setService("");
        setServices([]);
        setVendors([]);
        setFavouriteIds([]);
        setRatingSummary({});
        setMyRatings({});
        setErrorMessage("");
    }

    function doEventChange(e: React.ChangeEvent<HTMLSelectElement>) {
        const value = e.target.value;
        setSelectedEvent(value);
        setService("");
        setServices([]);
        setVendors([]);
        setErrorMessage("");

        if (!value) return;

        setLoadingServices(true);

        api.post("/event/services", { event: value })
            .then((res) => setServices(res.data))
            .catch((err) => {
                console.error("Unable to load services:", err);
                setErrorMessage("Unable to load services for this event.");
            })
            .finally(() => setLoadingServices(false));
    }

    function doServiceChange(e: React.ChangeEvent<HTMLSelectElement>) {
        setService(e.target.value);
        setVendors([]);
        setErrorMessage("");
    }

    function doSearchVendors() {
        if (!city || !selectedEvent || !service) return;

        setLoadingVendors(true);
        setVendors([]);
        setFavouriteIds([]);
        setRatingSummary({});
        setMyRatings({});
        setErrorMessage("");

        api.post("/event/vendors", { city, service })
            .then((res) => {
                setVendors(res.data);
                loadVendorExtras(res.data);
            })
            .catch((err) => {
                console.error("Unable to search vendors:", err);
                setVendors([]);
                setErrorMessage("Unable to find vendors. Please try again.");
            })
            .finally(() => setLoadingVendors(false));
    }

    async function loadVendorExtras(vendorList: Vendor[]) {
        const validVendors = vendorList.filter((v) => v._id);

        const results = await Promise.all(
            validVendors.map(async (vendor) => {
                const id = vendor._id!;

                try {
                    const [favRes, summaryRes, myRatingRes] = await Promise.all([
                        api.get(`/favourite/${id}`),
                        api.get(`/rating/vendor/${id}`),
                        api.get(`/rating/mine/${id}`)
                    ]);

                    return {
                        id,
                        isFavourite: favRes.data.isFavourite,
                        summary: {
                            averageRating: summaryRes.data.averageRating || 0,
                            totalRatings: summaryRes.data.totalRatings || 0
                        },
                        myRating: myRatingRes.data.rating?.stars || 0
                    };
                } catch (error) {
                    console.error("Unable to load vendor details:", error);
                    return null;
                }
            })
        );

        setFavouriteIds(
            results.filter((r) => r?.isFavourite).map((r) => r!.id)
        );

        const summaries: Record<string, {
            averageRating: number;
            totalRatings: number;
        }> = {};

        const ratings: Record<string, number> = {};

        results.forEach((r) => {
            if (!r) return;
            summaries[r.id] = r.summary;
            ratings[r.id] = r.myRating;
        });

        setRatingSummary(summaries);
        setMyRatings(ratings);
    }

    async function toggleFavourite(vendorId: string) {
        const isFavourite = favouriteIds.includes(vendorId);

        try {
            if (isFavourite) {
                await api.delete(`/favourite/${vendorId}`);

                setFavouriteIds((prev) =>
                    prev.filter((id) => id !== vendorId)
                );
            } else {
                await api.post(`/favourite/${vendorId}`);

                setFavouriteIds((prev) => [...prev, vendorId]);
            }
        } catch (error) {
            console.error("Unable to update favourite:", error);
        }
    }

    async function submitRating(vendorId: string, stars: number) {
        try {
            await api.post(`/rating/vendor/${vendorId}`, { stars });

            setMyRatings((prev) => ({
                ...prev,
                [vendorId]: stars
            }));

            const response = await api.get(`/rating/vendor/${vendorId}`);

            setRatingSummary((prev) => ({
                ...prev,
                [vendorId]: {
                    averageRating: response.data.averageRating || 0,
                    totalRatings: response.data.totalRatings || 0
                }
            }));
        } catch (error) {
            console.error("Unable to submit rating:", error);
        }
    }

    function getInitial(name?: string) {
        return name?.trim()
            ? name.trim().charAt(0).toUpperCase()
            : "V";
    }

    return (
        <div className="event-page">
            <div className="event-layout">

                <section className="event-filter-card">
                    <div className="event-eyebrow">LET'S GET STARTED</div>
                    <h1>Find Vendors</h1>

                    <p className="event-filter-description">
                        Select your city, event and required service to find matching vendors.
                    </p>

                    <div className="event-field">
                        <label htmlFor="event-city">Select City</label>

                        <select
                            id="event-city"
                            value={city}
                            onChange={doCityChange}
                        >
                            <option value="">Select City</option>
                            {cities.map((item, index) => (
                                <option key={`${item}-${index}`} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="event-field">
                        <label htmlFor="event-name">Select Event</label>

                        <select
                            id="event-name"
                            value={selectedEvent}
                            onChange={doEventChange}
                            disabled={!city}
                        >
                            <option value="">Select Event</option>
                            {events.map((item, index) => (
                                <option key={`${item.event}-${index}`} value={item.event}>
                                    {item.event}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="event-field">
                        <label htmlFor="event-service">Select Service</label>

                        <select
                            id="event-service"
                            value={service}
                            onChange={doServiceChange}
                            disabled={!selectedEvent || loadingServices}
                        >
                            <option value="">
                                {loadingServices ? "Loading..." : "Select Service"}
                            </option>

                            {services.map((item, index) => (
                                <option key={`${item}-${index}`} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        type="button"
                        className="event-search-button"
                        disabled={!city || !selectedEvent || !service || loadingVendors}
                        onClick={doSearchVendors}
                    >
                        {loadingVendors ? "Searching..." : "Search Vendors →"}
                    </button>
                </section>

                <section className="event-results-card">
                    <div className="event-results-header">
                        <div>
                            <div className="event-eyebrow">SEARCH RESULTS</div>
                            <h2>Available Vendors</h2>

                            {selectedEvent && (
                                <div className="event-selected-name">
                                    {selectedEvent}
                                </div>
                            )}

                            <p>
                                Vendors matching your selected city and service will appear here.
                            </p>
                        </div>

                        {vendors.length > 0 && !loadingVendors && (
                            <span className="event-vendor-count">
                                {vendors.length} vendor{vendors.length === 1 ? "" : "s"}
                            </span>
                        )}
                    </div>

                    {errorMessage && (
                        <div className="event-error-message" role="alert">
                            {errorMessage}
                        </div>
                    )}

                    {loadingVendors && (
                        <div className="event-loading">
                            <span className="event-spinner" />
                            <p>Finding matching vendors...</p>
                        </div>
                    )}

                    {!loadingVendors && vendors.length > 0 && (
                        <div className="event-vendor-list">
                            {vendors.map((item, index) => (
                                <article
                                    className="event-vendor-card"
                                    key={item._id || index}
                                >
                                    <div className="event-vendor-image">
                                        {item.shoppicurl ? (
                                            <img
                                                src={item.shoppicurl}
                                                alt={item.business || item.name || "Vendor"}
                                            />
                                        ) : (
                                            <div className="event-image-placeholder">
                                                {getInitial(item.name)}
                                            </div>
                                        )}
                                    </div>

                                    <div className="event-vendor-content">

                                        <div className="event-vendor-title">
                                            <h3>
                                                {item.business || item.name || "Vendor"}
                                            </h3>

                                            <span className="event-business-tag">
                                                {service}
                                            </span>
                                        </div>

                                        <div className="event-details-grid">
                                            <div className="event-detail-item">
                                                <label>Owner Name</label>
                                                <p>{item.name || "-"}</p>
                                            </div>

                                            <div className="event-detail-item">
                                                <label>Email ID</label>
                                                <p>{item.emailid || "-"}</p>
                                            </div>

                                            <div className="event-detail-item">
                                                <label>Contact Number</label>
                                                <p>{item.contact || "-"}</p>
                                            </div>

                                            <div className="event-detail-item">
                                                <label>City</label>
                                                <p>{item.city || "-"}</p>
                                            </div>

                                            <div className="event-detail-item">
                                                <label>Area</label>
                                                <p>{item.area || "-"}</p>
                                            </div>

                                            <div className="event-detail-item">
                                                <label>Full Address</label>
                                                <p>{item.address || "-"}</p>
                                            </div>

                                            <div className="event-detail-item">
                                                <label>Website</label>

                                                {item.website ? (
                                                    <a
                                                        href={
                                                            item.website.startsWith("http")
                                                                ? item.website
                                                                : `https://${item.website}`
                                                        }
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        {item.website}
                                                    </a>
                                                ) : (
                                                    <p>-</p>
                                                )}
                                            </div>

                                            <div className="event-detail-item">
                                                <label>Instagram ID</label>
                                                <p>{item.insta || "-"}</p>
                                            </div>
                                        </div>

                                        {!!item.selectedCategories?.length && (
                                            <div className="event-categories">
                                                <label>ALL REGISTERED CATEGORIES</label>

                                                <div className="event-category-list">
                                                    {item.selectedCategories.map(
                                                        (category, categoryIndex) => (
                                                            <span
                                                                className="event-category"
                                                                key={`${category}-${categoryIndex}`}
                                                            >
                                                                {category}
                                                            </span>
                                                        )
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {/* Rating and Favourite controls at the bottom */}
                                        <div className="vendor-actions">

                                            <div className="vendor-rating">
                                                <div className="vendor-rating-summary">
                                                    ⭐{" "}
                                                    {ratingSummary[item._id || ""]?.averageRating ?? 0}
                                                    {" "}(
                                                    {ratingSummary[item._id || ""]?.totalRatings ?? 0}
                                                    {" "}ratings)
                                                </div>

                                                <div className="vendor-rating-stars">
                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                        <button
                                                            key={star}
                                                            type="button"
                                                            onClick={() =>
                                                                item._id && submitRating(item._id, star)
                                                            }
                                                            title={`Rate ${star} stars`}
                                                            className={
                                                                star <= (myRatings[item._id || ""] || 0)
                                                                    ? "rating-star active"
                                                                    : "rating-star"
                                                            }
                                                        >
                                                            ★
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                className="vendor-favourite-button"
                                                onClick={() =>
                                                    item._id && toggleFavourite(item._id)
                                                }
                                                title="Add or remove favourite"
                                            >
                                                {item._id && favouriteIds.includes(item._id)
                                                    ? "❤️"
                                                    : "🤍"}

                                                <span>
                                                    {item._id && favouriteIds.includes(item._id)
                                                        ? "Remove Favourite"
                                                        : "Add to Favourites"}
                                                </span>
                                            </button>

                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    {!loadingVendors && vendors.length === 0 && (
                        <div className="event-empty-result">
                            <div className="event-empty-icon">✦</div>
                            <h3>No vendors to display</h3>
                            <p>
                                Select a city, event and service, then click Search Vendors.
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

export default Event;
