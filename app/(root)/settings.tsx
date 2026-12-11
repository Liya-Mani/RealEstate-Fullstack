import MenuItem from "../../components/MenuItem";
import { useUser } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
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
  return clerkError ?? fallback;
}

export default function SettingsScreen() {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [removingPhoto, setRemovingPhoto] = useState(false);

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

  const handleSaveName = async () => {
    setSavingName(true);
    try {
      await user.update({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });
      Alert.alert("Success", "Your name has been updated.");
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
          <Text className="text-gray-700">
            {user.emailAddresses[0]?.emailAddress}
          </Text>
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

        {/* Support */}
        <Text className={sectionClass}>Support</Text>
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
      </ScrollView>
    </SafeAreaView>
  );
}
