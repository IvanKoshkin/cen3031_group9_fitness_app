import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import { getCurrentUser, logOut, type CurrentUser } from "@/lib/api";

// "Who's logged in?" shared by every screen.
//
// How to use it in a screen:
//   const { user, status, refresh, signOut } = useAuth();
//
//   status is "loading" while we ask the backend, then "signedIn" or "signedOut".
//   Call refresh() after logging in or signing up so the app notices.
//   Call signOut() to log out.
//
// The login itself is a cookie that Django sets. The browser (or phone) keeps it,
// so when the app reopens we just ask the backend whether that cookie is still valid.

type Status = "loading" | "signedIn" | "signedOut";

type AuthValue = {
  user: CurrentUser | null;
  status: Status;
  refresh: () => Promise<CurrentUser | null>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  const refresh = useCallback(async () => {
    try {
      const current = await getCurrentUser();
      setUser(current);
      setStatus(current ? "signedIn" : "signedOut");
      return current;
    } catch {
      // Server unreachable: treat as signed out so the Welcome screen shows.
      setUser(null);
      setStatus("signedOut");
      return null;
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await logOut();
    } finally {
      // Even if the request fails, forget the user on this device.
      setUser(null);
      setStatus("signedOut");
    }
  }, []);

  // Check once when the app starts. (The state updates happen in .then/.catch,
  // after the backend answers, which is the pattern React recommends.)
  useEffect(() => {
    getCurrentUser()
      .then((current) => {
        setUser(current);
        setStatus(current ? "signedIn" : "signedOut");
      })
      .catch(() => setStatus("signedOut"));
  }, []);

  return (
    <AuthContext.Provider value={{ user, status, refresh, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider> (see src/app/_layout.tsx).");
  return value;
}
