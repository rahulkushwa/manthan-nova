import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe;
    let cancelled = false;

    // Firebase is loaded on demand so public pages render
    // immediately instead of waiting for the auth SDK.
    (async () => {
      const [{ onAuthStateChanged }, { default: auth }] =
        await Promise.all([
          import("firebase/auth"),
          import("../firebase/auth"),
        ]);
      if (cancelled) return;

      unsubscribe = onAuthStateChanged(
        auth,
        async (currentUser) => {
          try {
            setUser(currentUser);

            if (currentUser) {
              const [{ getUser }, { getStudentProfile }] =
                await Promise.all([
                  import("../services/userService"),
                  import("../services/profileService"),
                ]);

              const firestoreUser = await getUser(currentUser.uid);

              if (firestoreUser?.role === "student") {
                setProfile(await getStudentProfile(currentUser.uid));
              } else {
                setProfile(firestoreUser);
              }
            } else {
              setProfile(null);
            }
          } catch (error) {
            console.error(error);
          } finally {
            setLoading(false);
          }
        }
      );
    })().catch((error) => {
      console.error(error);
      setLoading(false);
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  async function refreshProfile() {
    if (!user) return;

    const [{ getUser }, { getStudentProfile }] = await Promise.all([
      import("../services/userService"),
      import("../services/profileService"),
    ]);

    const firestoreUser = await getUser(user.uid);

    if (firestoreUser?.role === "student") {
      setProfile(await getStudentProfile(user.uid));
    } else {
      setProfile(firestoreUser);
    }
  }

  async function logout() {
    const [{ signOut }, { default: auth }] = await Promise.all([
      import("firebase/auth"),
      import("../firebase/auth"),
    ]);
    await signOut(auth);
  }

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, logout, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
