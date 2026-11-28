import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import api from "../utils/api";

export type UserRole = "citizen" | "vendor" | "admin";
export type VendorApprovalStatus = "NotRegistered" | "Pending" | "Approved" | "Rejected" | null;

export interface AuthUser {
    id: string;
    name: string;
    emailid: string;
    utype: UserRole;
    isEmailVerified: boolean;
    vendorStatus?: VendorApprovalStatus;
    rejectionReason?: string;
}

interface AuthContextValue {
    user: AuthUser | null;
    token: string | null;
    loading: boolean;
    login: (token: string, user: AuthUser) => void;
    logout: () => void;
    updateUser: (partial: Partial<AuthUser>) => void;
    refreshSession: () => Promise<AuthUser | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TOKEN_KEY = "eventra_token";
const USER_KEY = "eventra_user";

export function AuthProvider({ children }: { children: ReactNode }) {
    const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
    const [user, setUser] = useState<AuthUser | null>(() => {
        const raw = localStorage.getItem(USER_KEY);
        if (!raw) return null;
        try {
            return JSON.parse(raw) as AuthUser;
        } catch {
            return null;
        }
    });
    const [loading, setLoading] = useState<boolean>(Boolean(localStorage.getItem(TOKEN_KEY)));

    function login(newToken: string, newUser: AuthUser) {
        localStorage.setItem(TOKEN_KEY, newToken);
        localStorage.setItem(USER_KEY, JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
    }

    function logout() {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setToken(null);
        setUser(null);
    }

    function updateUser(partial: Partial<AuthUser>) {
        setUser((prev) => {
            if (!prev) return prev;
            const next = { ...prev, ...partial };
            localStorage.setItem(USER_KEY, JSON.stringify(next));
            return next;
        });
    }

    async function refreshSession(): Promise<AuthUser | null> {
        const currentToken = localStorage.getItem(TOKEN_KEY);
        if (!currentToken) {
            setLoading(false);
            return null;
        }
        try {
            const resp = await api.get("/users/me");
            if (resp.data?.status && resp.data?.user) {
                const freshUser = resp.data.user as AuthUser;
                localStorage.setItem(USER_KEY, JSON.stringify(freshUser));
                setUser(freshUser);
                return freshUser;
            }
        } catch {
            logout();
        } finally {
            setLoading(false);
        }
        return null;
    }

    useEffect(() => {
        if (token) {
            refreshSession();
        } else {
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser, refreshSession }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error("useAuth must be used within AuthProvider");
    }
    return ctx;
}
