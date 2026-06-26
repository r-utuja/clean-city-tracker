import React, { createContext, useContext, useMemo, useState } from "react";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("cleancity-user");
    return saved ? JSON.parse(saved) : null;
  });

  const value = useMemo(
    () => ({
      user,
      setUser: (nextUser) => {
        setUser(nextUser);
        if (nextUser)
          localStorage.setItem("cleancity-user", JSON.stringify(nextUser));
        else localStorage.removeItem("cleancity-user");
      },
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  return useContext(AuthContext);
}
