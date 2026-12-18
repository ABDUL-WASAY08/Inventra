import { useCallback, useEffect, useMemo, useState } from "react";
import { api, getToken, setToken } from "../lib/api";
import { AuthContext } from "./authContext";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const loadUser = async () => {
      if (!getToken()) {
        setInitializing(false);
        return;
      }

      try {
        const data = await api.me({ signal: controller.signal });
        setUser(data.user);
      } catch (error) {
        if (error.name !== "AbortError") {
          if (error.status === 401) {
            setToken(null);
          }
          setUser(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setInitializing(false);
        }
      }
    };

    loadUser();
    return () => controller.abort();
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await api.login({ email, password });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const data = await api.register({ name, email, password });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, initializing, login, register, logout }),
    [user, initializing, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
