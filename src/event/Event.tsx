import { useEffect, useState } from "react";
import api from "../utils/api";
import NavBar from "../NavBar";

function Event()
{
    let [cities, setCities] = useState<string[]>([]);
    let [city, setCity] = useState("");

    let [events, setEvents] = useState<any[]>([]);
    let [event, setEvent] = useState("");

    let [services, setServices] = useState<string[]>([]);
    let [service, setService] = useState("");

    let [vendors, setVendors] = useState<any[]>([]);

    let [loadingServices, setLoadingServices] = useState(false);
    let [loadingVendors, setLoadingVendors] = useState(false);


    // LOAD CITY + EVENTS
    useEffect(function()
    {
        api.get("/event/cities")
        .then(function(res)
        {
            setCities(res.data);
        })
        .catch(function(err)
        {
            console.log(err);
        });


        api.get("/event/events")
        .then(function(res)
        {
            setEvents(res.data);
        })
        .catch(function(err)
        {
            console.log(err);
        });

    }, []);


    // CITY CHANGE
    function doCityChange(e:any)
    {
        let selectedCity = e.target.value;

        setCity(selectedCity);

        setEvent("");
        setService("");

        setServices([]);
        setVendors([]);
    }


    // EVENT CHANGE
    function doEventChange(e:any)
    {
        let selectedEvent = e.target.value;

        setEvent(selectedEvent);

        setService("");
        setVendors([]);


        if(selectedEvent == "")
        {
            setServices([]);
            return;
        }


        setLoadingServices(true);

        api.post(
            "/event/services",
            {
                event: selectedEvent
            }
        )
        .then(function(res)
        {
            setServices(res.data);
        })
        .catch(function(err)
        {
            console.log(err);
        })
        .finally(function()
        {
            setLoadingServices(false);
        });
    }


    // SERVICE CHANGE
    function doServiceChange(e:any)
    {
        let selectedService = e.target.value;

        setService(selectedService);

        // Vendor automatically search nahi hoga
        // Search Vendors button se hoga
        setVendors([]);
    }


    // SEARCH VENDORS
    function doSearchVendors()
    {
        if(city == "" || service == "")
        {
            return;
        }


        setLoadingVendors(true);


        api.post(
            "/event/vendors",
            {
                city: city,
                service: service
            }
        )
        .then(function(res)
        {
            console.log("Vendors:", res.data);

            setVendors(res.data);
        })
        .catch(function(err)
        {
            console.log(err);

            setVendors([]);
        })
        .finally(function()
        {
            setLoadingVendors(false);
        });
    }


    function getInitial(name:string)
    {
        if(!name)
        {
            return "V";
        }

        return name.charAt(0).toUpperCase();
    }


    return (
        <div className="event-page">

            <style>{`

                * {
                    box-sizing: border-box;
                }


                body {
                    margin: 0;
                    font-family: Arial, Helvetica, sans-serif;
                    background: #f7f5fc;
                }


                .event-page {
                    min-height: 100vh;
                    background: #f7f5fc;
                    color: #17152d;
                }


                /* =========================
                   TOP BLACK BAR
                ========================= */

                .top-bar {
                    height: 28px;
                    background: #171717;
                }


                /* =========================
                   NAVBAR
                ========================= */

                .navbar {
                    height: 64px;
                    background: white;
                    border-bottom: 1px solid #eceaf1;

                    display: flex;
                    align-items: center;
                    justify-content: space-between;

                    padding: 0 38px;
                }


                .logo {
                    font-size: 18px;
                    font-weight: 800;
                    color: #19162f;
                    letter-spacing: -0.5px;
                }


                .nav-links {
                    display: flex;
                    align-items: center;
                    gap: 30px;
                }


                .nav-links span {
                    color: #6d6980;
                    font-size: 11px;
                    font-weight: 600;
                    cursor: pointer;
                }


                .nav-links span:hover {
                    color: #7041d9;
                }


                /* =========================
                   MAIN
                ========================= */

                .main-container {
                    max-width: 1180px;
                    margin: auto;

                    padding: 32px 22px 60px;

                    display: grid;
                    grid-template-columns: 235px 1fr;

                    gap: 18px;
                }


                /* =========================
                   LEFT FILTER
                ========================= */

                .filter-card {
                    background: white;

                    border: 1px solid #e6e1ef;
                    border-radius: 15px;

                    padding: 20px 14px;

                    height: fit-content;

                    box-shadow:
                        0 5px 20px rgba(48, 35, 88, 0.04);
                }


                .filter-label {
                    color: #7041d9;

                    font-size: 8px;
                    font-weight: 800;

                    letter-spacing: 1.4px;

                    margin-bottom: 8px;
                }


                .filter-card h1 {
                    margin: 0;

                    font-size: 19px;

                    color: #19162f;

                    letter-spacing: -0.5px;
                }


                .filter-description {
                    margin: 10px 0 22px;

                    color: #777388;

                    font-size: 10px;

                    line-height: 1.7;
                }


                .field {
                    margin-bottom: 15px;
                }


                .field label {
                    display: block;

                    margin-bottom: 7px;

                    color: #242139;

                    font-size: 9px;

                    font-weight: 700;
                }


                .field select {
                    width: 100%;

                    height: 31px;

                    padding: 0 9px;

                    border-radius: 7px;

                    border: 1px solid #e1ddea;

                    background: #faf9fd;

                    color: #403b58;

                    font-size: 10px;

                    outline: none;

                    cursor: pointer;
                }


                .field select:focus {
                    border-color: #7041d9;

                    box-shadow:
                        0 0 0 2px rgba(112, 65, 217, 0.08);
                }


                .field select:disabled {
                    opacity: 0.5;

                    cursor: not-allowed;
                }


                /* SEARCH BUTTON */

                .search-button {
                    width: 100%;

                    height: 33px;

                    margin-top: 2px;

                    border: 0;

                    border-radius: 7px;

                    background:
                        linear-gradient(
                            135deg,
                            #7138d8,
                            #864ce5
                        );

                    color: white;

                    font-size: 10px;

                    font-weight: 700;

                    cursor: pointer;

                    box-shadow:
                        0 5px 12px rgba(112, 65, 217, 0.22);

                    transition: 0.2s ease;
                }


                .search-button:hover {
                    transform: translateY(-1px);

                    box-shadow:
                        0 8px 16px rgba(112, 65, 217, 0.27);
                }


                .search-button:disabled {
                    opacity: 0.45;

                    cursor: not-allowed;

                    transform: none;

                    box-shadow: none;
                }


                /* =========================
                   RIGHT RESULT AREA
                ========================= */

                .results-card {
                    background: white;

                    border: 1px solid #e6e1ef;

                    border-radius: 15px;

                    padding: 18px 15px 20px;

                    min-height: 400px;

                    box-shadow:
                        0 5px 20px rgba(48, 35, 88, 0.04);
                }


                .result-header {
                    padding-bottom: 13px;

                    border-bottom: 1px solid #ece9f2;

                    display: flex;

                    justify-content: space-between;

                    align-items: flex-start;
                }


                .result-label {
                    color: #7041d9;

                    font-size: 8px;

                    font-weight: 800;

                    letter-spacing: 1.4px;

                    margin-bottom: 5px;
                }


                .result-header h2 {
                    margin: 0;

                    color: #1a172d;

                    font-size: 18px;

                    letter-spacing: -0.4px;
                }


                .result-event {
                    margin-top: 6px;

                    color: #7041d9;

                    font-size: 10px;

                    font-weight: 700;
                }


                .result-description {
                    margin: 7px 0 0;

                    color: #878394;

                    font-size: 9px;
                }


                .vendor-count {
                    padding: 6px 12px;

                    border-radius: 20px;

                    background: #eee7ff;

                    color: #6840c5;

                    font-size: 9px;

                    font-weight: 700;

                    white-space: nowrap;
                }


                /* =========================
                   VENDOR CARD
                ========================= */

                .vendor-list {
                    margin-top: 14px;

                    display: flex;

                    flex-direction: column;

                    gap: 12px;
                }


                .vendor-card {
                    position: relative;

                    display: grid;

                    grid-template-columns: 145px 1fr;

                    min-height: 230px;

                    overflow: hidden;

                    background: white;

                    border: 1px solid #e5e1eb;

                    border-radius: 14px;

                    transition: 0.25s ease;
                }


                .vendor-card:hover {
                    border-color: #cfc2eb;

                    box-shadow:
                        0 8px 25px rgba(61, 39, 107, 0.09);
                }


                /* IMAGE */

                .vendor-image {
                    width: 145px;

                    height: 100%;

                    min-height: 230px;

                    background:
                        linear-gradient(
                            135deg,
                            #eee8fb,
                            #ddd2f3
                        );

                    display: flex;

                    align-items: center;

                    justify-content: center;

                    overflow: hidden;
                }


                .vendor-image img {
                    width: 100%;

                    height: 100%;

                    object-fit: cover;
                }


                .image-placeholder {
                    width: 60px;

                    height: 60px;

                    border-radius: 50%;

                    background: #7041d9;

                    color: white;

                    display: flex;

                    align-items: center;

                    justify-content: center;

                    font-size: 25px;

                    font-weight: 800;
                }


                /* VENDOR DETAILS */

                .vendor-content {
                    padding: 17px 17px 14px;
                }


                .vendor-title {
                    display: flex;

                    justify-content: space-between;

                    align-items: center;

                    gap: 10px;

                    margin-bottom: 12px;
                }


                .vendor-title h3 {
                    margin: 0;

                    color: #19162f;

                    font-size: 16px;
                }


                .business-tag {
                    padding: 5px 9px;

                    border-radius: 5px;

                    background: #f0eaff;

                    color: #7041d9;

                    font-size: 8px;

                    font-weight: 800;

                    white-space: nowrap;
                }


                /* DETAILS GRID */

                .details-grid {
                    display: grid;

                    grid-template-columns: 1fr 1fr;

                    column-gap: 25px;
                }


                .detail-item {
                    min-height: 42px;

                    padding: 8px 0;

                    border-top: 1px solid #efedf3;
                }


                .detail-item label {
                    display: block;

                    margin-bottom: 4px;

                    color: #777384;

                    font-size: 7px;

                    font-weight: 800;

                    text-transform: uppercase;
                }


                .detail-item p {
                    margin: 0;

                    color: #413c54;

                    font-size: 9px;

                    word-break: break-word;
                }


                .detail-item a {
                    color: #7041d9;

                    font-size: 9px;

                    text-decoration: none;
                }


                .categories {
                    border-top: 1px solid #efedf3;

                    padding-top: 9px;

                    margin-top: 2px;
                }


                .categories label {
                    display: block;

                    color: #777384;

                    font-size: 7px;

                    font-weight: 800;

                    margin-bottom: 7px;
                }


                .category-list {
                    display: flex;

                    flex-wrap: wrap;

                    gap: 5px;
                }


                .category {
                    padding: 4px 7px;

                    border-radius: 5px;

                    background: #f5f3f9;

                    color: #666176;

                    font-size: 7px;

                    font-weight: 600;
                }


                /* =========================
                   EMPTY
                ========================= */

                .empty-result {
                    min-height: 330px;

                    display: flex;

                    align-items: center;

                    justify-content: center;

                    flex-direction: column;

                    text-align: center;
                }


                .empty-icon {
                    width: 55px;

                    height: 55px;

                    border-radius: 16px;

                    background: #f0eaff;

                    color: #7041d9;

                    display: flex;

                    align-items: center;

                    justify-content: center;

                    font-size: 21px;

                    margin-bottom: 13px;
                }


                .empty-result h3 {
                    margin: 0 0 6px;

                    font-size: 15px;

                    color: #29253d;
                }


                .empty-result p {
                    margin: 0;

                    color: #8b8797;

                    font-size: 10px;
                }


                /* =========================
                   LOADING
                ========================= */

                .loading-result {
                    min-height: 330px;

                    display: flex;

                    align-items: center;

                    justify-content: center;

                    flex-direction: column;
                }


                .spinner {
                    width: 30px;

                    height: 30px;

                    border-radius: 50%;

                    border: 3px solid #e7def9;

                    border-top-color: #7041d9;

                    animation: spin 0.8s linear infinite;
                }


                .loading-result p {
                    margin-top: 12px;

                    color: #817d90;

                    font-size: 10px;
                }


                @keyframes spin {
                    to {
                        transform: rotate(360deg);
                    }
                }


                /* =========================
                   MOBILE
                ========================= */

                @media(max-width: 800px)
                {
                    .navbar {
                        padding: 0 18px;
                    }


                    .nav-links {
                        gap: 13px;
                    }


                    .main-container {
                        grid-template-columns: 1fr;
                    }


                    .filter-card {
                        width: 100%;
                    }


                    .vendor-card {
                        grid-template-columns: 125px 1fr;
                    }


                    .vendor-image {
                        width: 125px;
                    }
                }


                @media(max-width: 560px)
                {
                    .nav-links {
                        display: none;
                    }


                    .main-container {
                        padding: 18px 12px 40px;
                    }


                    .vendor-card {
                        grid-template-columns: 1fr;
                    }


                    .vendor-image {
                        width: 100%;

                        height: 190px;

                        min-height: 190px;
                    }


                    .details-grid {
                        grid-template-columns: 1fr;
                    }


                    .result-header {
                        gap: 10px;
                    }


                    .result-header h2 {
                        font-size: 16px;
                    }
                }

            `}</style>


            <NavBar page="events" />
            {/* LEGACY HEADER REPLACED BY EVENTRA NAVBAR */
            false && (<>

            <div className="top-bar"></div>


            {/* NAVBAR */}

            <nav className="navbar">

                <div className="logo">
                    EventGuide
                </div>


                <div className="nav-links">

                    <span>
                        Home
                    </span>

                    <span>
                        Find Services
                    </span>

                    <span>
                        Vendors
                    </span>

                </div>

            </nav>
            </>)}


            {/* MAIN */}

            <div className="main-container">


                {/* =========================
                    LEFT FILTER CARD
                ========================= */}

                <div className="filter-card">

                    <div className="filter-label">
                        LET'S GET STARTED
                    </div>


                    <h1>
                        Find Vendors
                    </h1>


                    <p className="filter-description">
                        Select your city, event and required
                        service to find matching vendors.
                    </p>


                    {/* CITY */}

                    <div className="field">

                        <label>
                            Select City
                        </label>

                        <select
                            value={city}
                            onChange={doCityChange}
                        >

                            <option value="">
                                Select City
                            </option>

                            {
                                cities.map(function(item, index)
                                {
                                    return (
                                        <option
                                            key={index}
                                            value={item}
                                        >
                                            {item}
                                        </option>
                                    );
                                })
                            }

                        </select>

                    </div>


                    {/* EVENT */}

                    <div className="field">

                        <label>
                            Select Event
                        </label>

                        <select
                            value={event}
                            onChange={doEventChange}
                            disabled={city == ""}
                        >

                            <option value="">
                                Select Event
                            </option>

                            {
                                events.map(function(item, index)
                                {
                                    return (
                                        <option
                                            key={index}
                                            value={item.event}
                                        >
                                            {item.event}
                                        </option>
                                    );
                                })
                            }

                        </select>

                    </div>


                    {/* SERVICE */}

                    <div className="field">

                        <label>
                            Select Service
                        </label>

                        <select
                            value={service}
                            onChange={doServiceChange}
                            disabled={event == ""}
                        >

                            <option value="">
                                {
                                    loadingServices
                                        ? "Loading..."
                                        : "Select Service"
                                }
                            </option>

                            {
                                services.map(function(item, index)
                                {
                                    return (
                                        <option
                                            key={index}
                                            value={item}
                                        >
                                            {item}
                                        </option>
                                    );
                                })
                            }

                        </select>

                    </div>


                    {/* SEARCH */}

                    <button
                        className="search-button"
                        disabled={
                            city == "" ||
                            event == "" ||
                            service == "" ||
                            loadingVendors
                        }
                        onClick={doSearchVendors}
                    >
                        {
                            loadingVendors
                                ? "Searching..."
                                : "Search Vendors  →"
                        }
                    </button>

                </div>


                {/* =========================
                    RIGHT RESULTS
                ========================= */}

                <div className="results-card">


                    {/* RESULT HEADER */}

                    <div className="result-header">

                        <div>

                            <div className="result-label">
                                SEARCH RESULTS
                            </div>

                            <h2>
                                Available Vendors
                            </h2>


                            {
                                event != "" &&
                                <div className="result-event">
                                    {event}
                                </div>
                            }


                            <p className="result-description">
                                Services for your selected event will
                                appear here.
                            </p>

                        </div>


                        {
                            vendors.length > 0 &&
                            <div className="vendor-count">
                                {vendors.length} vendor
                                {vendors.length > 1 ? "s" : ""}
                            </div>
                        }

                    </div>


                    {/* LOADING */}

                    {
                        loadingVendors &&
                        <div className="loading-result">

                            <div className="spinner"></div>

                            <p>
                                Finding matching vendors...
                            </p>

                        </div>
                    }


                    {/* VENDORS */}

                    {
                        !loadingVendors &&
                        vendors.length > 0 &&
                        <div className="vendor-list">

                            {
                                vendors.map(function(item, index)
                                {
                                    return (

                                        <div
                                            className="vendor-card"
                                            key={index}
                                        >


                                            {/* IMAGE */}

                                            <div className="vendor-image">

                                                {
                                                    item.shoppicurl
                                                    ?
                                                    <img
                                                        src={item.shoppicurl}
                                                        alt={item.business}
                                                    />
                                                    :
                                                    <div className="image-placeholder">
                                                        {
                                                            getInitial(item.name)
                                                        }
                                                    </div>
                                                }

                                            </div>


                                            {/* CONTENT */}

                                            <div className="vendor-content">


                                                <div className="vendor-title">

                                                    <h3>
                                                        {
                                                            item.business ||
                                                            item.name ||
                                                            "Vendor"
                                                        }
                                                    </h3>


                                                    <span className="business-tag">
                                                        {service}
                                                    </span>

                                                </div>


                                                <div className="details-grid">


                                                    <div className="detail-item">

                                                        <label>
                                                            Owner Name
                                                        </label>

                                                        <p>
                                                            {item.name || "-"}
                                                        </p>

                                                    </div>


                                                    <div className="detail-item">

                                                        <label>
                                                            Email ID
                                                        </label>

                                                        <p>
                                                            {item.emailid || "-"}
                                                        </p>

                                                    </div>


                                                    <div className="detail-item">

                                                        <label>
                                                            Contact Number
                                                        </label>

                                                        <p>
                                                            {item.contact || "-"}
                                                        </p>

                                                    </div>


                                                    <div className="detail-item">

                                                        <label>
                                                            City
                                                        </label>

                                                        <p>
                                                            {item.city || "-"}
                                                        </p>

                                                    </div>


                                                    <div className="detail-item">

                                                        <label>
                                                            Area
                                                        </label>

                                                        <p>
                                                            {item.area || "-"}
                                                        </p>

                                                    </div>


                                                    <div className="detail-item">

                                                        <label>
                                                            Full Address
                                                        </label>

                                                        <p>
                                                            {item.address || "-"}
                                                        </p>

                                                    </div>


                                                    <div className="detail-item">

                                                        <label>
                                                            Website
                                                        </label>

                                                        {
                                                            item.website
                                                            ?
                                                            <a
                                                                href={
                                                                    item.website.startsWith("http")
                                                                    ? item.website
                                                                    : "https://" + item.website
                                                                }
                                                                target="_blank"
                                                                rel="noreferrer"
                                                            >
                                                                {item.website}
                                                            </a>
                                                            :
                                                            <p>
                                                                -
                                                            </p>
                                                        }

                                                    </div>


                                                    <div className="detail-item">

                                                        <label>
                                                            Instagram ID
                                                        </label>

                                                        <p>
                                                            {item.insta || "-"}
                                                        </p>

                                                    </div>

                                                </div>


                                                {/* CATEGORIES */}

                                                {
                                                    item.selectedCategories &&
                                                    item.selectedCategories.length > 0 &&
                                                    <div className="categories">

                                                        <label>
                                                            ALL REGISTERED CATEGORIES
                                                        </label>


                                                        <div className="category-list">

                                                            {
                                                                item.selectedCategories.map(
                                                                    function(cat:string, catIndex:number)
                                                                    {
                                                                        return (
                                                                            <span
                                                                                className="category"
                                                                                key={catIndex}
                                                                            >
                                                                                {cat}
                                                                            </span>
                                                                        );
                                                                    }
                                                                )
                                                            }

                                                        </div>

                                                    </div>
                                                }


                                            </div>

                                        </div>

                                    );
                                })
                            }

                        </div>
                    }


                    {/* NO VENDORS */}

                    {
                        !loadingVendors &&
                        vendors.length == 0 &&
                        <div className="empty-result">

                            <div className="empty-icon">
                                ✦
                            </div>

                            <h3>
                                No vendors to display
                            </h3>

                            <p>
                                Select City, Event and Service,
                                then click Search Vendors.
                            </p>

                        </div>
                    }

                </div>

            </div>

        </div>
    );
}

export default Event;