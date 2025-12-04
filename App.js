import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";

import MyTrailsScreen from "./src/screens/MyTrailsScreen";
import TrailDetailScreen from "./src/screens/TrailDetailScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      {/* StatusBar */}
      <StatusBar style="dark" />
      
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: "#FFFFFF" },
          headerTintColor: "#0F172A", 
          headerTitleStyle: { fontWeight: "700" },
          headerShadowVisible: false, 
          headerBackTitleVisible: false, 
        }}
      >
        {/*Home*/}
        <Stack.Screen 
          name="Home" 
          component={MyTrailsScreen} 
          options={{ 
            headerShown: false 
          }} 
        />
        
        {/* Màn hình Chi tiết */}
        <Stack.Screen 
          name="Details" 
          component={TrailDetailScreen} 
          options={{ 
            title: "Adventure Details",
            presentation: 'card' 
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}