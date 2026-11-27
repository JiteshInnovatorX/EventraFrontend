
import NavBar from "./NavBar";

function MainPage() {
    return (
        <>
            <NavBar page="main" />

            <main
                style={{
                    minHeight: "calc(100vh - 70px)",
                    padding: "60px 5%",
                    boxSizing: "border-box",
                    fontFamily: "Arial, sans-serif",
                    backgroundColor: "#faf8ff",
                    textAlign: "center",
                }}
            >
                <h1
                    style={{
                        fontSize: "42px",
                        color: "#241b3b",
                        marginBottom: "16px",
                    }}
                >
                    Welcome to SwM
                </h1>

                <p
                    style={{
                        fontSize: "17px",
                        color: "#6b6478",
                        lineHeight: 1.7,
                    }}
                >
                    Discover and plan your perfect events with ease.
                </p>
            </main>
        </>
    );
}

export default MainPage;
