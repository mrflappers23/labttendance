import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../auth/AuthContext";
import { fetchMyProfile } from "./api";

// Loads the student's own profile (including display name) each time a screen is shown.
export default function useMyProfile() {
  const { user } = useAuth();
  const [me, setMe] = useState(null);

  const reload = useCallback(async () => {
    try {
      setMe(await fetchMyProfile(user.id));
    } catch (e) {
      console.warn("Could not load profile:", e.message);
    }
  }, [user.id]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  return { me, reload };
}