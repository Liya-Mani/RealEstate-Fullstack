import { useAuth } from "@clerk/expo";
import { Redirect, Stack } from "expo-router";
import{Text, View} from "react-native";

export default function AuthRoutesLayout(){
    const{isSignedIn, isLoaded} = useAuth();
    
    if(!isLoaded) {
        return null;

    }

    //Redirect based on auth state
    if (isSignedIn) {
    return <Redirect href="/(root)/(tabs)" />;
     }

    return (
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "fade_from_bottom",
          animationDuration: 350,
        }}
      />
    );
 
}