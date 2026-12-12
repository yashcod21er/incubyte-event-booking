import { useCallback, useEffect, useMemo, useState } from "react";
import * as authApi from "../../api/authApi";
import { onSessionRejected } from "../../api/client";
import { clearSession, readSession, saveSession } from "../../api/session";
import { AuthContext } from "./authContext";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readSession()?.user ?? null);
  const [hasExpired, setHasExpired] = useState(false);

  const endSession = useCallback((expired) => {
    clearSession();
    setUser(null);
    setHasExpired(expired);
  }, []);

  useEffect(() => onSessionRejected(() => endSession(true)), [endSession]);

  const value = useMemo(
    () => ({
      user,
      isAdmin: user?.role === "admin",
      hasExpired,
      login: async (credentials) => {
        const session = await authApi.login(credentials);
        saveSession(session);
        setHasExpired(false);
        setUser(session.user);
      },
      logout: () => endSession(false),
    }),
    [user, hasExpired, endSession]
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
