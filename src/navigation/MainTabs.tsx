import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {BottomTabBarProps, createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Icon} from '../components';
import {useAuth} from '../context/AuthContext';
import {HomeScreen} from '../screens/home/HomeScreen';
import {LearnScreen} from '../screens/learn/LearnScreen';
import {PracticeHubScreen} from '../screens/practice/PracticeHubScreen';
import {ProgressScreen} from '../screens/progress/ProgressScreen';
import {ProfileScreen} from '../screens/profile/ProfileScreen';
import {colors, fonts, spacing} from '../theme';
import {MainTabParamList, RootStackParamList} from '../types';
import {AppIconName} from '../components/Icon';

const Tab = createBottomTabNavigator<MainTabParamList>();

const visibleTabs: (keyof MainTabParamList)[] = [
  'Home',
  'Practice',
  'Progress',
  'Profile',
];

const tabIcons: Record<(typeof visibleTabs)[number], AppIconName> = {
  Home: 'home',
  Practice: 'practice',
  Progress: 'heart',
  Profile: 'grid',
};

const tabLabels: Record<(typeof visibleTabs)[number], string> = {
  Home: 'Home',
  Practice: 'Practice',
  Progress: 'Progress',
  Profile: 'Profile',
};

function FloatingTabBar({state, descriptors, navigation}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const {isAuthenticated} = useAuth();
  const rootNavigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const routes = state.routes.filter(route =>
    visibleTabs.includes(route.name as keyof MainTabParamList),
  );

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrap,
        {paddingBottom: Math.max(insets.bottom, spacing.sm) + spacing.xl},
      ]}>
      <View style={styles.pill}>
        {routes.map(route => {
          const index = state.routes.findIndex(r => r.key === route.key);
          const focused = state.index === index;
          const {options} = descriptors[route.key];
          const name = route.name as keyof typeof tabLabels;
          const label = tabLabels[name] ?? route.name;

          const onPress = () => {
            if (name === 'Profile' && !isAuthenticated) {
              rootNavigation.navigate('Login');
              return;
            }
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={focused ? {selected: true} : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              onPress={onPress}
              style={styles.item}>
              <View
                style={[
                  styles.iconWrap,
                  focused ? styles.iconWrapActive : styles.iconWrapIdle,
                ]}>
                <Icon
                  name={tabIcons[name]}
                  size={16}
                  color={focused ? colors.primary : 'rgba(255,255,255,0.85)'}
                  strokeWidth={focused ? 2.2 : 2}
                />
              </View>
              <Text
                style={[
                  styles.label,
                  focused ? styles.labelActive : styles.labelIdle,
                ]}
                numberOfLines={1}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={props => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: styles.scene,
      }}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Practice" component={PracticeHubScreen} />
      <Tab.Screen name="Progress" component={ProgressScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      <Tab.Screen
        name="Learn"
        component={LearnScreen}
        options={{tabBarButton: () => null}}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    borderRadius: 28,
    height: 56,
    width: '86%',
    maxWidth: 380,
    paddingHorizontal: spacing.xs,
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: {width: 0, height: 6},
    elevation: 10,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    paddingVertical: 2,
  },
  iconWrap: {
    width: 28,
    height: 28,
    aspectRatio: 1,
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    flexGrow: 0,
    flexShrink: 0,
  },
  iconWrapIdle: {
    backgroundColor: 'transparent',
  },
  iconWrapActive: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 9,
  },
  labelActive: {
    color: colors.white,
  },
  labelIdle: {
    color: 'rgba(255,255,255,0.75)',
  },
  scene: {
    backgroundColor: '#FFFFFF',
  },
});
