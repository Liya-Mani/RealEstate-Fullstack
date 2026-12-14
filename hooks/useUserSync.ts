import { useUser } from "@clerk/expo";
import { useEffect } from "react";
import { useSupabase } from "./useSupabase";
import { useUserStore } from "../store/userStore";

export const useUserSync = () => {
  const { user } = useUser();
  const setIsAdmin = useUserStore((state) => state.setIsAdmin);
  const authSupabase = useSupabase(); // ← authenticated client

  const email =
    user?.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)
      ?.emailAddress ?? user?.emailAddresses[0]?.emailAddress;

  useEffect(() => {
    if (!user) return;
    syncUser();
    // Clerk can mutate the same user object in place, so depend on the
    // fields we sync rather than the object's identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, email, user?.firstName, user?.lastName, user?.imageUrl]);

  const syncUser = async () => {

    const { data } = await authSupabase
      .from("users")
      .select("clerk_id, is_admin, email, first_name, last_name, avatar_url")
      .eq("clerk_id", user!.id)
      .single();

    if (data) {
      setIsAdmin(data.is_admin ?? false);
      // Keep the row in step with Clerk (email/name/photo changed in Settings).
      const updates: Record<string, string | null> = {};
      if (data.email !== email) updates.email = email ?? null;
      if (data.first_name !== user!.firstName)
        updates.first_name = user!.firstName;
      if (data.last_name !== user!.lastName)
        updates.last_name = user!.lastName;
      if (data.avatar_url !== user!.imageUrl)
        updates.avatar_url = user!.imageUrl;
      if (Object.keys(updates).length > 0) {
        await authSupabase
          .from("users")
          .update(updates)
          .eq("clerk_id", user!.id);
      }
      return;
    }

    const { data: newUser } = await authSupabase
      .from("users")
      .insert({
        clerk_id: user!.id,
        email: email ?? null,
        first_name: user!.firstName,
        last_name: user!.lastName,
        avatar_url: user!.imageUrl,
      })
      .select("is_admin")
      .single();

    setIsAdmin(newUser?.is_admin ?? false);
  };
};