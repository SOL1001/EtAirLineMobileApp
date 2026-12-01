import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {colors, fonts} from '../theme';
import {RootStackParamList} from '../types';
import {LoginPromptGate} from './LoginPromptGate';
import {navigationRef} from './navigationRef';
import {MainTabs} from './MainTabs';
import {SplashScreen} from '../screens/SplashScreen';
import {LoginScreen} from '../screens/auth/LoginScreen';
import {RegisterScreen} from '../screens/auth/RegisterScreen';
import {ForgotPasswordScreen} from '../screens/auth/ForgotPasswordScreen';
import {CareerSetupScreen} from '../screens/CareerSetupScreen';
import {PracticeSessionScreen} from '../screens/practice/PracticeSessionScreen';
import {ExamModeScreen} from '../screens/exam/ExamModeScreen';
import {StudyQuestionTypeScreen} from '../screens/exam/StudyQuestionTypeScreen';
import {MockSetupScreen} from '../screens/exam/MockSetupScreen';
import {MockExamScreen} from '../screens/exam/MockExamScreen';
import {ExamResultsScreen} from '../screens/exam/ExamResultsScreen';
import {AnswerReviewScreen} from '../screens/exam/AnswerReviewScreen';
import {InterviewScreen} from '../screens/interview/InterviewScreen';
import {InterviewCategoryScreen} from '../screens/interview/InterviewCategoryScreen';
import {BookmarksScreen} from '../screens/BookmarksScreen';
import {NotificationsScreen} from '../screens/NotificationsScreen';
import {EditProfileScreen} from '../screens/profile/EditProfileScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

function AppNavigation() {
  return (
    <>
      <LoginPromptGate />
      <Stack.Navigator
        initialRouteName="MainTabs"
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: colors.primary,
          headerTitleStyle: {
            fontFamily: fonts.semiBold,
            color: colors.text,
          },
          contentStyle: {backgroundColor: colors.background},
          navigationBarColor: '#FFFFFF',
        }}>
        <Stack.Screen
          name="Splash"
          component={SplashScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="ForgotPassword"
          component={ForgotPasswordScreen}
          options={{title: 'Forgot password'}}
        />
        <Stack.Screen
          name="CareerSetup"
          component={CareerSetupScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="PracticeSession"
          component={PracticeSessionScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="ExamMode"
          component={ExamModeScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="StudyQuestionType"
          component={StudyQuestionTypeScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="MockSetup"
          component={MockSetupScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="MockExam"
          component={MockExamScreen}
          options={{headerShown: false, gestureEnabled: false}}
        />
        <Stack.Screen
          name="ExamResults"
          component={ExamResultsScreen}
          options={{headerShown: false, headerBackVisible: false}}
        />
        <Stack.Screen
          name="AnswerReview"
          component={AnswerReviewScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Interview"
          component={InterviewScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="InterviewCategory"
          component={InterviewCategoryScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Bookmarks"
          component={BookmarksScreen}
          options={{title: 'Bookmarks'}}
        />
        <Stack.Screen
          name="Notifications"
          component={NotificationsScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="EditProfile"
          component={EditProfileScreen}
          options={{title: 'Edit profile'}}
        />
      </Stack.Navigator>
    </>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer ref={navigationRef}>
      <AppNavigation />
    </NavigationContainer>
  );
}
