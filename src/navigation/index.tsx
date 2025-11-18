import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../hooks/useAuth";
import { AuthStack } from "./AuthStack";
import { AppTabs } from "./AppTabs";
import { Loading } from "../components/Loading";
import ChatScreen from "../screens/ChatScreen";
import SetupProfileScreen from "../screens/SetupProfileScreen";
import { isProfileIncomplete } from "../utils/profileUtils";

export type RootStackParamList = {
  Auth: undefined;
  SetupProfile: undefined;
  App: undefined;
  Chat: { conversationId: number; participantName: string };
  VideoCall: {
    conversationId: number;
    participantId: number;
    participantName: string;
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator = () => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return <Loading />;
  }

  const needsProfileSetup = isAuthenticated && isProfileIncomplete(user);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthStack} />
        ) : needsProfileSetup ? (
          <Stack.Screen
            name="SetupProfile"
            component={SetupProfileScreen}
            options={{ gestureEnabled: false }}
          />
        ) : (
          <>
            <Stack.Screen name="App" component={AppTabs} />
            <Stack.Screen
              name="Chat"
              component={ChatScreen}
              options={{
                headerShown: true,
                title: "Chat",
                headerStyle: {
                  backgroundColor: "#111827",
                },
                headerTintColor: "#f9fafb",
                headerTitleStyle: {
                  color: "#f9fafb",
                  fontWeight: "700",
                },
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
