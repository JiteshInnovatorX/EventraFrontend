
import { useState } from "react";
import NavBar from "./NavBar";
import axios from "axios";
const API_URL=import.meta.env.VITE_API_URL;

function Signup() {
    let [utype, setUtype] = useState("");
    let [emailid, setEmailid] = useState("");
    let [pwd, setPwd] = useState("");


    async function handleSignup(e: React.FormEvent<HTMLFormElement>){
        e.preventDefault();

        try{
            let resp = await axios.post(`${API_URL}/users/signup`,
                {
                    utype: utype,
                    emailid: emailid,
                    pwd: pwd
                }
            );

            alert(resp.data.msg);
        }
        catch(err: any){
            if(err.response){
                alert(err.response.data.msg);
            }else{
                alert("Server disconnected");
            }
        }

    }


    return (
        <>
            <NavBar page="signup" />

            <main
                style={{
                    minHeight: "calc(100vh - 70px)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    padding: "40px 20px",
                    boxSizing: "border-box",
                    backgroundColor: "#faf8ff",
                    fontFamily: "Arial, sans-serif",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        width: "100%",
                        maxWidth: "950px",
                        minHeight: "480px",
                        backgroundColor: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "16px",
                        overflow: "hidden",
                        boxShadow: "0 8px 30px rgba(36, 27, 59, 0.08)",
                    }}
                >
                    {/* Left side image */}
                    <div
                        style={{
                            flex: 1,
                            minWidth: 0,
                            backgroundColor: "#eee7fb",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            alignItems: "center",
                            padding: "30px",
                            textAlign: "center",
                        }}
                    >
                        <img
                            src="/signup-image.png"
                            alt="SwM"
                            style={{
                                width: "100%",
                                maxWidth: "340px",
                                height: "280px",
                                objectFit: "contain",
                            }}
                        />

                        <h2 style={{ color: "#241b3b" }}>
                            SwM
                        </h2>

                        <p style={{ color: "#6b6478", lineHeight: 1.6 }}>
                            Find the right people for your special occasions.
                        </p>
                    </div>

                    {/* Right side form */}
                    <div
                        style={{
                            flex: 1,
                            minWidth: 0,
                            padding: "40px 32px",
                            boxSizing: "border-box",
                        }}
                    >
                        <h1
                            style={{
                                marginTop: 0,
                                marginBottom: "10px",
                                color: "#241b3b",
                                textAlign: "center",
                            }}
                        >
                            Create Account
                        </h1>

                        <p
                            style={{
                                marginBottom: "28px",
                                color: "#6b6478",
                                textAlign: "center",
                            }}
                        >
                            Join SwM today
                        </p>

                        <form onSubmit = {handleSignup}>
                            <label htmlFor="utype">User Type</label>
                            <select
                                id="utype"
                                name="utype"
                                value={utype}
                                onChange={(e) => setUtype(e.target.value)}
                                required
                                style={inputStyle}
                            >
                                <option value="">Select user type</option>
                                <option value="citizen">Citizen</option>
                                <option value="vendor">Vendor</option>
                            </select>

                            <label htmlFor="email">Email Address</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="Enter your email"
                                autoComplete="email"
                                required
                                style={inputStyle}
                                value={emailid}
                                onChange={(e) => setEmailid(e.target.value)}
                            />

                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="Create a password"
                                autoComplete="new-password"
                                required
                                style={inputStyle}
                                value={pwd}
                                onChange = {(e)=> setPwd(e.target.value)}
                            />

                            <button
                                type="submit"
                                style={{
                                    width: "100%",
                                    padding: "13px",
                                    marginTop: "12px",
                                    border: "none",
                                    borderRadius: "7px",
                                    backgroundColor: "#6d3bd1",
                                    color: "#ffffff",
                                    fontSize: "15px",
                                    fontWeight: 600,
                                    cursor: "pointer",
                                }}
                            >
                                Create Account
                            </button>
                        </form>
                    </div>
                </div>
            </main>
        </>
    );
}

const inputStyle: React.CSSProperties = {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    marginTop: "8px",
    marginBottom: "20px",
    border: "1px solid #d8d2e4",
    borderRadius: "7px",
    fontSize: "14px",
    backgroundColor: "#ffffff",
};

export default Signup;
