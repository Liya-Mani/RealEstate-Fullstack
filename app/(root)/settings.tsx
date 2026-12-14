import MenuItem from "../../components/MenuItem";
import { useSupabase } from "../../hooks/useSupabase";
import { useAuth, useUser } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const SUPPORT_EMAIL = "liyathandwamani68@gmail.com";
const VERSION = Constants.expoConfig?.version ?? "1.0.0";
const inputClass =
  "w-full border border-gray-300 rounded-xl px-4 py-3 mb-4 text-gray-800";
const sectionClass = "text-base font-bold text-gray-800 mb-3";
const cardClass = "bg-white rounded-2xl p-4 mb-6 border border-gray-100";

function errorMessage(error: unknown, fallback: string) {
  const clerkError = (
    error as { errors?: { message: string }[] } | null
  )?.errors?.[0]?.message;
  const plainError = (error as { message?: string } | null)?.message;
  return clerkError ?? plainError ?? fallback;
}

export default function SettingsScreen() {
  const { user, isLoaded } = useUser();
  const { signOut } = useAuth();
  const router = useRouter();
  const supabase = useSupabase();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [removingPhoto, setRemovingPhoto] = useState(false);
  const [newEmailAddress, setNewEmailAddress] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [emailStep, setEmailStep] = useState<"idle" | "enter" | "verify">(
    "idle"
  );
  const [pendingEmail, setPendingEmail] = useState<Awaited<
    ReturnType<NonNullable<typeof user>["createEmailAddress"]>
  > | null>(null);
  const [busyEmail, setBusyEmail] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName ?? "");
      setLastName(user.lastName ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  if (!isLoaded || !user) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color="#2563EB" />
      </SafeAreaView>
    );
  }

  const nameUnchanged =
    firstName.trim() === (user.firstName ?? "") &&
    lastName.trim() === (user.lastName ?? "");
  const canSaveName =
    firstName.trim() !== "" &&
    lastName.trim() !== "" &&
    !nameUnchanged &&
    !savingName;
  const canChangePassword =
    currentPassword !== "" &&
    newPassword !== "" &&
    confirmPassword !== "" &&
    !savingPassword;
  const primaryEmail =
    user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)
      ?.emailAddress ?? user.emailAddresses[0]?.emailAddress;

  const handleSaveName = async () => {
    setSavingName(true);
    try {
      await user.update({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });
      const { data: synced, error: syncError } = await supabase
        .from("users")
        .update({ first_name: firstName.trim(), last_name: lastName.trim() })
        .eq("clerk_id", user.id)
        .select("clerk_id");
      Alert.alert(
        "Success",
        syncError || !synced?.length
          ? "Your name has been updated. It will finish syncing to your profile next time you open the app."
          : "Your name has been updated."
      );
    } catch (error) {
      Alert.alert(
        "Could not save name",
        errorMessage(error, "Please try again.")
      );
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      Alert.alert("Passwords don't match", "Please re-enter your new password.");
      return;
    }
    if (newPassword.length < 8) {
      Alert.alert("Password too short", "Use at least 8 characters.");
      return;
    }
    setSavingPassword(true);
    try {
      await user.updatePassword({
        newPassword,
        currentPassword,
        signOutOfOtherSessions: true,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      Alert.alert(
        "Success",
        "Your password has been changed. Other sessions have been signed out."
      );
    } catch (error) {
      Alert.alert(
        "Could not change password",
        errorMessage(
          error,
          "Check your current password and try again."
        )
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const handleRemovePhoto = () => {
    Alert.alert("Remove profile photo?", "Your photo will be removed.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          setRemovingPhoto(true);
          try {
            await user.setProfileImage({ file: null });
            Alert.alert("Success", "Your profile photo has been removed.");
          } catch (error) {
            Alert.alert(
              "Could not remove photo",
              errorMessage(error, "Please try again.")
            );
          } finally {
            setRemovingPhoto(false);
          }
        },
      },
    ]);
  };

  const resetEmailFlow = () => {
    setEmailStep("idle");
    setNewEmailAddress("");
    setEmailCode("");
    setPendingEmail(null);
  };

  // Make an email primary in Clerk, then push it to the Supabase users row.
  // Returns false if the Supabase sync didn't land (Clerk still changed).
  const applyPrimaryEmail = async (emailId: string, emailAddress: string) => {
    await user.update({ primaryEmailAddressId: emailId });
    const { data: synced, error: syncError } = await supabase
      .from("users")
      .update({ email: emailAddress })
      .eq("clerk_id", user.id)
      .select("clerk_id");
    return !syncError && !!synced?.length;
  };

  const primaryEmailAlert = (emailAddress: string, syncedOk: boolean) =>
    Alert.alert(
      "Success",
      syncedOk
        ? `Your primary email is now ${emailAddress}.`
        : `Your primary email is now ${emailAddress}. It will finish syncing to your profile next time you open the app.`
    );

  const handleSendEmailCode = async () => {
    const email = newEmailAddress.trim();
    if (!email.includes("@")) {
      Alert.alert("Invalid email", "Please enter a valid email address.");
      return;
    }
    setBusyEmail(true);
    try {
      const existing = user.emailAddresses.find(
        (e) => e.emailAddress.toLowerCase() === email.toLowerCase()
      );
      if (existing?.id === user.primaryEmailAddressId) {
        Alert.alert(
          "Already your primary email",
          "That is already the primary email on your account."
        );
        return;
      }
      if (existing?.verification?.status === "verified") {
        // Already on the account (e.g. reverting to a previous email, which
        // Clerk keeps as a secondary identifier) — creating it again fails
        // with "already taken", so just make it primary again.
        const syncedOk = await applyPrimaryEmail(
          existing.id,
          existing.emailAddress
        );
        resetEmailFlow();
        primaryEmailAlert(existing.emailAddress, syncedOk);
        return;
      }
      const pending = existing ?? (await user.createEmailAddress({ email }));
      setPendingEmail(pending);
      await pending.prepareVerification({ strategy: "email_code" });
      setEmailStep("verify");
    } catch (error) {
      Alert.alert(
        "Could not send code",
        errorMessage(error, "Please try again.")
      );
    } finally {
      setBusyEmail(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!pendingEmail) return;
    setBusyEmail(true);
    try {
      await pendingEmail.attemptVerification({ code: emailCode.trim() });
      const changedTo = pendingEmail.emailAddress;
      const pendingId = pendingEmail.id;
      resetEmailFlow();
      const syncedOk = await applyPrimaryEmail(pendingId, changedTo);
      primaryEmailAlert(changedTo, syncedOk);
    } catch (error) {
      Alert.alert(
        "Could not change email",
        errorMessage(error, "Check the code and try again.")
      );
    } finally {
      setBusyEmail(false);
    }
  };

  const handleExportData = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const [{ data: profileRow }, { data: saved }] = await Promise.all([
        supabase
          .from("users")
          .select("*")
          .eq("clerk_id", user.id)
          .maybeSingle(),
        supabase
          .from("saved_properties")
          .select(
            "property_id, created_at, property:properties(title, price, type, address, city)"
          )
          .eq("user_clerk_id", user.id),
      ]);

      const payload = {
        exportedAt: new Date().toISOString(),
        account: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          emailAddresses: user.emailAddresses.map((e) => e.emailAddress),
          primaryEmailId: user.primaryEmailAddressId,
          imageUrl: user.imageUrl,
          createdAt: user.createdAt?.toISOString() ?? null,
        },
        profile: profileRow ?? null,
        savedProperties: saved ?? [],
      };

      const file = new File(
        Paths.cache,
        `kribb-my-data-${Date.now()}.json`
      );
      file.create();
      await file.write(JSON.stringify(payload, null, 2));

      if (!(await Sharing.isAvailableAsync())) {
        throw new Error("Sharing is not available on this device.");
      }
      await Sharing.shareAsync(file.uri, {
        mimeType: "application/json",
        dialogTitle: "Export my data",
      });
    } catch (error) {
      Alert.alert(
        "Could not export data",
        errorMessage(error, "Please try again.")
      );
    } finally {
      setExporting(false);
    }
  };

  const handleConfirmDeleteAccount = async () => {
    setDeletingAccount(true);
    try {
      // Bail out before deleting anything if Clerk self-delete is off.
      if (!user.deleteSelfEnabled) {
        Alert.alert(
          "Deletion isn't enabled",
          "Account deletion is not switched on yet. Please contact support and we'll delete your account manually."
        );
        return;
      }

      const { error: savedError } = await supabase
        .from("saved_properties")
        .delete()
        .eq("user_clerk_id", user.id);
      if (savedError) throw savedError;

      // RLS can silently delete 0 rows, so verify the users row went.
      const { data: existing } = await supabase
        .from("users")
        .select("clerk_id")
        .eq("clerk_id", user.id)
        .maybeSingle();
      if (existing) {
        const { data: deleted, error: userError } = await supabase
          .from("users")
          .delete()
          .eq("clerk_id", user.id)
          .select("clerk_id");
        if (userError) throw userError;
        if (!deleted?.length) {
          throw new Error(
            "We couldn't delete your profile data. Please try again or contact support."
          );
        }
      }

      await user.delete();
      await signOut();
      router.replace("/sign-in");
    } catch (error) {
      Alert.alert(
        "Could not delete account",
        errorMessage(error, "Please try again or contact support.")
      );
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete your account?",
      "This permanently deletes your account, profile and saved properties. Listings you posted will remain visible. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete account",
          style: "destructive",
          onPress: handleConfirmDeleteAccount,
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View className="flex-row items-center mb-6">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-11 h-11 bg-white rounded-full items-center justify-center border border-gray-100"
          >
            <Ionicons name="arrow-back" size={20} color="#111827" />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-gray-900 ml-4">
            Settings
          </Text>
        </View>

        {/* Account */}
        <Text className={sectionClass}>Account</Text>
        <View className={cardClass}>
          <TextInput
            className={inputClass}
            value={firstName}
            onChangeText={setFirstName}
            placeholder="First name"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="words"
          />
          <TextInput
            className={inputClass}
            value={lastName}
            onChangeText={setLastName}
            placeholder="Last name"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="words"
          />
          <TouchableOpacity
            onPress={handleSaveName}
            disabled={!canSaveName}
            className={`rounded-xl py-3.5 items-center ${
              canSaveName ? "bg-blue-600" : "bg-blue-300"
            }`}
          >
            {savingName ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-bold text-base">Save name</Text>
            )}
          </TouchableOpacity>
          <Text className="text-xs text-gray-400 mt-4 mb-1">EMAIL</Text>
          <Text className="text-gray-700">{primaryEmail}</Text>

          {emailStep === "idle" && (
            <TouchableOpacity
              onPress={() => setEmailStep("enter")}
              hitSlop={8}
              className="py-2 mt-1 self-start"
            >
              <Text className="text-blue-600 font-semibold">Change email</Text>
            </TouchableOpacity>
          )}

          {emailStep === "enter" && (
            <>
              <TextInput
                className={`${inputClass} mt-4`}
                value={newEmailAddress}
                onChangeText={setNewEmailAddress}
                placeholder="New email address"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                onPress={handleSendEmailCode}
                disabled={busyEmail || newEmailAddress.trim() === ""}
                className={`rounded-xl py-3.5 items-center ${
                  busyEmail || newEmailAddress.trim() === ""
                    ? "bg-blue-300"
                    : "bg-blue-600"
                }`}
              >
                {busyEmail ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-bold text-base">
                    Send verification code
                  </Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={resetEmailFlow}
                disabled={busyEmail}
                hitSlop={8}
                className="py-2 mt-1 self-start"
              >
                <Text className="text-gray-500 font-semibold">Cancel</Text>
              </TouchableOpacity>
            </>
          )}

          {emailStep === "verify" && (
            <>
              <Text className="text-gray-500 text-sm mt-4 mb-3">
                We sent a verification code to {newEmailAddress.trim()}.
              </Text>
              <TextInput
                className={inputClass}
                value={emailCode}
                onChangeText={setEmailCode}
                placeholder="Verification code"
                placeholderTextColor="#9CA3AF"
                keyboardType="number-pad"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                onPress={handleVerifyEmail}
                disabled={busyEmail || emailCode.trim() === ""}
                className={`rounded-xl py-3.5 items-center ${
                  busyEmail || emailCode.trim() === ""
                    ? "bg-blue-300"
                    : "bg-blue-600"
                }`}
              >
                {busyEmail ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-bold text-base">
                    Verify &amp; change email
                  </Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={resetEmailFlow}
                disabled={busyEmail}
                hitSlop={8}
                className="py-2 mt-1 self-start"
              >
                <Text className="text-gray-500 font-semibold">Cancel</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Security */}
        <Text className={sectionClass}>Security</Text>
        <View className={cardClass}>
          {user.passwordEnabled ? (
            <>
              <TextInput
                className={inputClass}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="Current password"
                placeholderTextColor="#9CA3AF"
                secureTextEntry
              />
              <TextInput
                className={inputClass}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="New password"
                placeholderTextColor="#9CA3AF"
                secureTextEntry
              />
              <TextInput
                className={inputClass}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm new password"
                placeholderTextColor="#9CA3AF"
                secureTextEntry
              />
              <TouchableOpacity
                onPress={handleChangePassword}
                disabled={!canChangePassword}
                className={`rounded-xl py-3.5 items-center ${
                  canChangePassword ? "bg-blue-600" : "bg-blue-300"
                }`}
              >
                {savingPassword ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-bold text-base">
                    Change password
                  </Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <Text className="text-gray-500 text-sm">
              No password is set for this account, so there is nothing to
              change here.
            </Text>
          )}
        </View>

        {/* Profile photo */}
        <Text className={sectionClass}>Profile photo</Text>
        <View className={cardClass}>
          {user.hasImage ? (
            <View className="flex-row items-center">
              <Image
                source={{ uri: user.imageUrl }}
                className="w-12 h-12 rounded-full mr-4"
              />
              <TouchableOpacity
                onPress={handleRemovePhoto}
                disabled={removingPhoto}
                hitSlop={8}
                className="py-2"
              >
                {removingPhoto ? (
                  <ActivityIndicator color="#EF4444" />
                ) : (
                  <Text className="text-red-500 font-semibold">
                    Remove photo
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <Text className="text-gray-500 text-sm">
              No custom photo set. Upload one from the Profile tab.
            </Text>
          )}
        </View>

        {/* Data */}
        <Text className={sectionClass}>Data</Text>
        <MenuItem
          icon="download-outline"
          label={exporting ? "Preparing your data…" : "Export my data"}
          onPress={exporting ? undefined : handleExportData}
        />

        {/* Support */}
        <Text className={`${sectionClass} mt-6`}>Support</Text>
        <MenuItem
          icon="help-circle-outline"
          label="Help & Support"
          onPress={() =>
            Linking.openURL(
              `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
                "Help & Support - Kribb App"
              )}`
            )
          }
        />
        <View className="flex-row items-center justify-between bg-gray-50 px-4 py-4 rounded-2xl mt-2">
          <Text className="text-gray-700 font-medium text-base">Version</Text>
          <Text className="text-gray-400">{VERSION}</Text>
        </View>

        <TouchableOpacity
          onPress={handleDeleteAccount}
          disabled={deletingAccount}
          className={`rounded-xl py-4 items-center mt-6 ${
            deletingAccount ? "bg-red-300" : "bg-red-600"
          }`}
        >
          {deletingAccount ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-base">
              Delete account
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
