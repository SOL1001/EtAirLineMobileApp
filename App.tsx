/**
 * Ethio Exam Prep
 * Independent exam preparation app (not affiliated with Ethiopian Airlines).
 */

import React from 'react';
import {StatusBar, StyleSheet, Text, TextInput} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {AuthProvider} from './src/context/AuthContext';
import {ProgressProvider} from './src/context/ProgressContext';
import {QuestionsProvider} from './src/context/QuestionsContext';
import {RootNavigator} from './src/navigation/RootNavigator';
import {fonts} from './src/theme';

// Apply Outfit across all Text / TextInput by default.
const textDefaults = Text as typeof Text & {
  defaultProps?: {style?: object};
};
const inputDefaults = TextInput as typeof TextInput & {
  defaultProps?: {style?: object};
};

textDefaults.defaultProps = {
  ...textDefaults.defaultProps,
  style: [{fontFamily: fonts.regular}, textDefaults.defaultProps?.style],
};

inputDefaults.defaultProps = {
  ...inputDefaults.defaultProps,
  style: [{fontFamily: fonts.regular}, inputDefaults.defaultProps?.style],
};

function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar
          barStyle="light-content"
          backgroundColor="#08a36e"
          translucent={false}
        />
        <AuthProvider>
          <QuestionsProvider>
            <ProgressProvider>
              <RootNavigator />
            </ProgressProvider>
          </QuestionsProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export default App;
