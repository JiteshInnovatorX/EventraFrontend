import React from 'react';
import { Link } from 'react-router-dom';

type NavBarProps = {
    page: "main" | "signup" | "login";
};

function NavBar( {page}: NavBarProps) {
    return (
        <nav
            style={{
                width: "100%",
                height: "70px",
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 5%",
                backgroundColor: "#ffffff",
                borderBottom: "1px solid #e5e7eb",
                fontFamily: "Arial, sans-serif",
            }}
        >
            {/* Project Logo */}
            <Link
                to="/"
                style={{
                    fontSize: "23px",
                    fontWeight: "bold",
                    color: "#241b3b",
                    textDecoration: "none",
                    letterSpacing: "-0.5px",
                }}
            >
                SwM
            </Link>

            {/* Navigation Buttons */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                }}
            >
                {page !== "main" && (
                    <Link
                        to="/"
                        style={{
                            padding: "10px 18px",
                            color: "#5b536f",
                            textDecoration: "none",
                            fontSize: "14px",
                            fontWeight: 500,
                        }}
                    >
                        Home
                    </Link>
                )}

                {page !== "signup" && (
                    <Link
                        to="/signup"
                        style={{
                            padding: "10px 18px",
                            color: page === "main" ? "#5b21b6" : "#5b536f",
                            textDecoration: "none",
                            fontSize: "14px",
                            fontWeight: 600,
                        }}
                    >
                        Signup
                    </Link>
                )}

                {page !== "login" && (
                    <Link
                        to="/login"
                        style={{
                            padding: "10px 20px",
                            backgroundColor: "#6d3bd1",
                            color: "#ffffff",
                            textDecoration: "none",
                            fontSize: "14px",
                            fontWeight: 600,
                            borderRadius: "7px",
                        }}
                    >
                        Login
                    </Link>
                )}
            </div>
        </nav>
    );
}

export default NavBar;
