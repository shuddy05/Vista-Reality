import {
  useContext,
  createContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import api from "../api/axiosConfig";
import { invalidatePropertyCache } from "../api/propertyCache";

const AuthContext = createContext();

const readCachedUser = () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      localStorage.removeItem("user");
      return null;
    }
    const cached = localStorage.getItem("user");
    return cached ? JSON.parse(cached) : null;
  } catch {
    localStorage.removeItem("user");
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readCachedUser);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("token") && !readCachedUser()),
  );

  const setUserData = useCallback((nextUser) => {
    setUser(nextUser);
    if (nextUser) {
      localStorage.setItem("user", JSON.stringify(nextUser));
    } else {
      localStorage.removeItem("user");
    }
    invalidatePropertyCache();
  }, []);

  const fetchUser = useCallback(async () => {
    try {
      const res = await api.get("/auth/user");
      setUser(res.data.user);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      return res.data.user;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    const token = localStorage.getItem("token");
    if (!token) return;

    api
      .get("/auth/user")
      .then((res) => {
        if (!ignore) {
          setUser(res.data.user);
          localStorage.setItem("user", JSON.stringify(res.data.user));
        }
      })
      .catch((error) => {
        if (!ignore && error.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setUser(null);
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    invalidatePropertyCache();
  }, []);

  const contextData = useMemo(
    () => ({
      user,
      loading,
      logout,
      fetchUser,
      setUserData,
    }),
    [user, loading, logout, fetchUser, setUserData],
  );

  return (
    <AuthContext.Provider value={contextData}>{children}</AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
