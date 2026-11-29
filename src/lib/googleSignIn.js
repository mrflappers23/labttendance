import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { supabase } from "./supabase";

WebBrowser.maybeCompleteAuthSession();

export async function signInWithGoogle() {
  const redirectTo = Linking.createURL("auth/callback");
  console.log("Google redirectTo:", redirectTo); // must match a Redirect URL in Supabase

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo, skipBrowserRedirect: true, queryParams: { prompt: "select_account" } },
  });
  if (error) throw error;

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== "success") return; // the user closed the window

  const { queryParams } = Linking.parse(result.url);
  if (!queryParams?.code) throw new Error(queryParams?.error_description || "Google sign-in failed.");

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(queryParams.code);
  if (exchangeError) throw exchangeError;
}