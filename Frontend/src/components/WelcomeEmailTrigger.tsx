
import { useEffect, useRef } from "react";
import { supabase } from "../lib/supabase";

export default function WelcomeEmailTrigger() {
  const processedTokens = useRef(new Set<string>());

  useEffect(() => {
    let active = true;

    async function sendWelcomeEmail(accessToken: string) {
      if (processedTokens.current.has(accessToken)) return;

      processedTokens.current.add(accessToken);

      const { error } = await supabase.functions.invoke(
        "smooth-responder",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (error) {
        console.error("Welcome email error:", error.message);
        processedTokens.current.delete(accessToken);
      } else {
        console.log("Welcome email function processed.");
      }
    }

    // Check an existing session when the app opens.
    supabase.auth.getSession().then(({ data, error }) => {
      const session = data.session;

      if (
        active &&
        !error &&
        session?.user.email_confirmed_at
      ) {
        void sendWelcomeEmail(session.access_token);
      }
    });

    // Also check when the user signs in or verifies their email.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (
        (event === "SIGNED_IN" || event === "INITIAL_SESSION") &&
        session?.user.email_confirmed_at
      ) {
        // Run after the auth callback has completed.
        setTimeout(() => {
          if (active) {
            void sendWelcomeEmail(session.access_token);
          }
        }, 0);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return null;
}