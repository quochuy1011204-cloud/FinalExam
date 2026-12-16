
import React, { useState, useEffect } from 'react';

import {
  View,
  ActivityIndicator
} from 'react-native';

import { StatusBar } from 'expo-status-bar';
import * as SecureStore from 'expo-secure-store';

import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import CourtScreen from './src/screens/CourtScreen';

import {
  BookingScreen,
  BookingsScreen,
  ReviewScreen,
  ProfileScreen
} from './src/screens/ArenaScreens';

import { COLORS } from './src/config/theme';

const Stack = createNativeStackNavigator();

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkLogin() {
      try {
        const token = await SecureStore.getItemAsync('token');
        setLoggedIn(Boolean(token));
      } catch (error) {
        console.log(error.message);
      } finally {
        setLoading(false);
      }
    }

    checkLogin();
  }, []);

  async function handleLogout() {
    await SecureStore.deleteItemAsync('token');
    await SecureStore.deleteItemAsync('user');
    setLoggedIn(false);
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light"/>

      {loading ? (
        <View style={{
          flex: 1,
          backgroundColor: COLORS.background,
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
          />
        </View>
      ) : (
        <NavigationContainer>
          <Stack.Navigator screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: COLORS.background
            }
          }}>
            {!loggedIn ? (
              <Stack.Screen name="Login">
                {() => (
                  <LoginScreen
                    onLogin={() => setLoggedIn(true)}
                  />
                )}
              </Stack.Screen>
            ) : (
              <>
                <Stack.Screen name="Home">
                  {props => (
                    <HomeScreen
                      {...props}
                      onLogout={handleLogout}
                    />
                  )}
                </Stack.Screen>

                <Stack.Screen
                  name="Courts"
                  component={CourtScreen}
                />

                <Stack.Screen
                  name="Booking"
                  component={BookingScreen}
                />

                <Stack.Screen
                  name="Bookings"
                  component={BookingsScreen}
                />

                <Stack.Screen
                  name="Review"
                  component={ReviewScreen}
                />

                <Stack.Screen name="Profile">
                  {props => (
                    <ProfileScreen
                      {...props}
                      onLogout={handleLogout}
                    />
                  )}
                </Stack.Screen>
              </>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      )}
    </SafeAreaProvider>
  );
}
