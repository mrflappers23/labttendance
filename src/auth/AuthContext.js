import { createContext, useContext, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [profileFailed, setProfileFailed] = useState(false); // true = the profile could not be loaded (network/server), not "missing"
  const [profileTick, setProfileTick] = useState(0);

  // Which user is signed in right now. `undefined` means "nothing reported yet", so the very first
  // report (even "nobody is signed in") is always treated as a change.
  const userIdRef = useRef(undefined);
  const userId = session?.user?.id ?? null;

  useEffect(() => {
    let mounted = true;

    // Used for the first session and for every later auth event.
    // The loading screen and the profile reset happen only when the USER changes (login, logout,
    // switching accounts). A token refresh brings a new session object for the same user, so it
    // only updates the session and never unmounts the app.
    function applySession(nextSession) {
      if (!mounted) return;
      const nextId = nextSession?.user?.id ?? null;
      if (nextId !== userIdRef.current) {
        userIdRef.current = nextId;
        setProfile(null);
        setProfileError("");
        setProfileFailed(false);
        setLoading(Boolean(nextId)); // load the profile before showing the app
      }
      setSession(nextSession);
      setAuthReady(true);
    }

    // Check whether a user is already logged in.
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) console.error(error);
        applySession(data.session);
      })
      .catch((error) => {
        if (!mounted) return;
        setProfileError(error.message);
        setAuthReady(true);
        setLoading(false);
      });

    // Listen for login, logout and token refresh events.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => applySession(nextSession));

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load the profile belonging to the logged-in user. Runs when the user changes, not on token refresh.
  useEffect(() => {
    if (!authReady || !userId) return;
    let active = true;

    async function loadProfile() {
      setProfileError("");
      setProfileFailed(false);
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, full_name, email, role")
          .eq("id", userId)
          .maybeSingle();

        if (error) throw error;
        if (!active) return;

        if (!data) {
          setProfile(null);
          setProfileError("No LabTrack profile was found.");
        } else {
          setProfile(data);
        }
      } catch (error) {
        if (!active) return;
        setProfile(null);
        setProfileError(error.message);
        setProfileFailed(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [userId, authReady, profileTick]);

  // Lets the user try again after a failed profile load.
  function retryProfile() {
    setLoading(true);
    setProfileTick((t) => t + 1);
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) throw error;
  }

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    loading,
    profileError,
    profileFailed,
    retryProfile,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}