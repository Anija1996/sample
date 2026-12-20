import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContextValue";
import { SESSION_KEY } from "../constants";

function getStoredSession() {
  try {
    const stored = localStorage.getItem(SESSION_KEY);

    if (!stored) return null;

    const session = JSON.parse(stored);
    const userId = session?.user?._id || session?.user?.id;

    if (
      !session ||
      typeof session.token !== "string" ||
      !session.token ||
      !session.user ||
      !userId ||
      !session.user.role
    ) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }

    return {
      ...session,
      user: {
        ...session.user,
        _id: userId,
      },
    };
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getStoredSession);

  useEffect(() => {
    if (auth?.token && auth?.user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(auth));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }, [auth]);

  const login = (session) => {
    if (!session?.token || !session?.user) {
      throw new Error("Invalid login session.");
    }

    const userId = session.user._id || session.user.id;

    if (!userId || !session.user.role) {
      throw new Error("Invalid user information.");
    }

    setAuth({
      ...session,
      user: {
        ...session.user,
        _id: userId,
      },
    });
  };

  const updateAuthUser = (updatedUser) => {
    setAuth((previous) => {
      if (!previous?.user) return previous;

      return {
        ...previous,
        user: {
          ...previous.user,
          ...updatedUser,
          _id: previous.user._id,
        },
      };
    });
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setAuth(null);
  };

  return (
    <AuthContext.Provider
      value={{
        auth,
        user: auth?.user || null,
        token: auth?.token || null,
        isAuthenticated: Boolean(auth?.token && auth?.user),
        login,
        logout,
        updateAuthUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export { AuthProvider };