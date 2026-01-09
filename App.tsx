/**
 * SADDLE AdPulse Mobile App
 * Read-only mobile companion for PPC insights
 *
 * IMPORTANT: This is a THIN PRESENTATION LAYER
 * All business logic lives in the Python backend
 * This app only displays data - NO optimization logic
 */

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/contexts/AuthContext';
import { RootNavigator } from './src/navigation';
import { ErrorBoundary } from './src/components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <AuthProvider>
          <RootNavigator />
          <StatusBar style="light" />
        </AuthProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
