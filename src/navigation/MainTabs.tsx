import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { CallsScreen } from '../screens/CallsScreen';
import { ChatsScreen } from '../screens/ChatsScreen';
import { DiscoverScreen } from '../screens/DiscoverScreen';
import { CreatorHomeScreen } from '../screens/CreatorHomeScreen';
import { useProfileContext } from '../context/ProfileContext';
import { ProfileScreen } from '../screens/ProfileScreen';
import { colors, radii, space, typography } from '../theme/tokens';
import { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const tabIcons: Record<keyof MainTabParamList, string> = {
  Discover: 'compass',
  CreatorHome: 'grid',
  Chats: 'message-circle',
  Calls: 'phone',
  Profile: 'user',
};

function SoftHoneyTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        { paddingBottom: Math.max(insets.bottom, space.sm) },
      ]}>
      <View style={styles.row}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const { options } = descriptors[route.key];
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : options.title ?? route.name;
          const iconName = tabIcons[route.name as keyof MainTabParamList];

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={label}
              onPress={onPress}
              style={[styles.tab, isFocused && styles.tabActive]}>
              <Feather
                name={iconName}
                size={22}
                color={isFocused ? colors.onPrimary : colors.onSurfaceVariant}
              />
              <Text
                style={[
                  typography.labelSm,
                  isFocused ? styles.labelActive : styles.labelInactive,
                ]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const renderTabBar = (props: BottomTabBarProps) => <SoftHoneyTabBar {...props} />;

export function MainTabs() {
  const isCreator = useProfileContext().account?.creatorProfile?.isActive;
  return (
    <Tab.Navigator
      tabBar={renderTabBar}
      screenOptions={{ headerShown: false }}>
      {isCreator
        ? <Tab.Screen name="CreatorHome" component={CreatorHomeScreen} options={{ title: 'Dashboard' }} />
        : <Tab.Screen name="Discover" component={DiscoverScreen} />}
      <Tab.Screen name="Chats" component={ChatsScreen} />
      <Tab.Screen name="Calls" component={CallsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surfaceCard,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 12,
    paddingTop: space.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  tab: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 4,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  labelActive: {
    color: colors.onPrimary,
  },
  labelInactive: {
    color: colors.onSurfaceVariant,
  },
});
