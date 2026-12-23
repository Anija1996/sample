import { createContext, useEffect, useState } from "react";

export const AuthContext = createContext(null);

const SESSION_KEY = "teamflow_session";

function getStoredSession() {
  try {
    const stored = localStorage.getItem(SESSION_KEY);

    if (!stored) {
      return null;
    }

    const session = JSON.parse(stored);

    if (!session?.token || !session?.user) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }

    return session;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getStoredSession);

  useEffect(() => {
    if (auth) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(auth));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }, [auth]);

  const login = (session) => {
    if (!session?.token || !session?.user) {
      throw new Error("Invalid login information.");
    }

    setAuth(session);
  };

  const logout = () => {
    setAuth(null);
  };

  const updateAuthUser = (updatedUser) => {
    setAuth((previous) => {
      if (!previous) {
        return previous;
      }

      return {
        ...previous,
        user: {
          ...previous.user,
          ...updatedUser
        }
      };
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user: auth?.user || null,
        token: auth?.token || null,
        isAuthenticated: Boolean(auth?.token && auth?.user),
        login,
        logout,
        updateAuthUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}