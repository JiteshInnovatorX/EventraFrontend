import "./App.css";
import type { ReactElement } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import MainPage from "./MainPage";
import Login from "./Login";
import Signup from "./Signup";
import Vendor_reg from "./vendor/Vendor_Reg";
import VendorDashboard from "./vendor/VendorDashboard";
import Event from "./event/Event";
import Admin from "./admin/Admin";
import { AuthProvider, useAuth } from "./context/AuthContext";
import type { UserRole } from "./context/AuthContext";
import CitizenDash from "./citizen/CitizenDash";

function ProtectedRoute({
    allowedRoles,
    children,
}: {
    allowedRoles: UserRole[];
    children: ReactElement;
}) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 text-sm font-semibold">
                Verifying session...
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(user.utype)) {
        if (user.utype === "admin") return <Navigate to="/admin" replace />;
        if (user.utype === "citizen") return <Navigate to="/citizen" replace />;
        if (user.utype === "vendor") {
            return (
                <Navigate
                    to={user.vendorStatus === "Approved" ? "/vendor-dashboard" : "/vendor-reg"}
                    replace
                />
            );
        }
        return <Navigate to="/" replace />;
    }

    return children;
}

function App() {
    return (
        <AuthProvider>
            <Routes>
                <Route path="/" element={<MainPage />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/login" element={<Login />} />
                <Route path="/events" element={<Event />} />

                <Route
                    path="/citizen"
                    element={
                        <ProtectedRoute allowedRoles={["citizen", "admin"]}>
                            <CitizenDash/>
                        </ProtectedRoute>
                    }
                />
               
                <Route
                    path="/vendor-reg"
                    element={
                        <ProtectedRoute allowedRoles={["vendor", "admin"]}>
                            <Vendor_reg />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/vendor-dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["vendor", "admin"]}>
                            <VendorDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                            <Admin />
                        </ProtectedRoute>
                    }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </AuthProvider>
    );
}

export default App;
