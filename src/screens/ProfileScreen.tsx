import {
  useNavigation,
  type CompositeNavigationProp,
} from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../components/IconCircleButton';
import { LogoutConfirmationSheet } from '../components/profile/LogoutConfirmationSheet';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { useProfileContext } from '../context/ProfileContext';
import {
  APP_VERSION,
  useProfileSettings,
} from '../context/ProfileSettingsContext';
import { useWallet } from '../context/WalletContext';
import type { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors, radii, space, typography } from '../theme/tokens';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Profile'>,
  NativeStackNavigationProp<RootStackParamList>
>;

function calculateAge(dobIso: string): number {
  const birth = new Date(dobIso);
  if (Number.isNaN(birth.getTime())) return 27;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
    age -= 1;
  }
  return Math.max(18, age);
}

/** Main Profile tab with identity summary, Soft Honey wallet banner, and organized settings menu. */
export function ProfileScreen() {
  const navigation = useNavigation<Nav>();
  const { clearProfile, account } = useProfileContext();
  const { displayName, dateOfBirth, avatarUri, city, languages } =
    useProfileSettings();
  const { balance } = useWallet();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const cityShort = city.split(',')[0]?.trim() || city;
  const age = calculateAge(dateOfBirth);

  return (
    <ScreenSafeArea style={styles.screen}>
      <View style={styles.header}>
        <Text style={[typography.headlineLg, styles.headerTitle]}>
          My profile
        </Text>
        <IconCircleButton
          icon="settings"
          accessibilityLabel="Account settings"
          onPress={() => navigation.navigate('AccountSettings')}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* User Identity Summary */}
        <View style={styles.identity}>
          {avatarUri ? (
            <Image
              source={{ uri: avatarUri }}
              style={styles.avatar}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <MaterialIcons
                name="person"
                size={42}
                color={colors.onSurfaceVariant}
              />
            </View>
          )}

          <View style={styles.identityText}>
            <Text style={[typography.headlineMd, styles.name]}>
              {displayName}
            </Text>
            <Text style={[typography.bodyMd, styles.ageCity]}>
              {age} · {cityShort}
            </Text>
          </View>

          <View style={styles.langRow}>
            {languages.slice(0, 4).map(lang => (
              <View key={lang} style={styles.langPill}>
                <Text style={[typography.labelSm, styles.langText]}>{lang}</Text>
              </View>
            ))}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit Profile"
            onPress={() => navigation.navigate('EditProfile')}
            style={({ pressed }) => [
              styles.editBtn,
              pressed && styles.editBtnPressed,
            ]}>
            <MaterialIcons name="edit" size={18} color={colors.onSurface} />
            <Text style={[typography.labelMd, styles.editText]}>
              Edit Profile
            </Text>
          </Pressable>
        </View>

        {/* Compact Soft Honey Wallet Card */}
        <View style={styles.walletCard}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open My Wallet"
            onPress={() => navigation.navigate('MyWallet')}
            style={styles.walletBalanceBlock}>
            <Text style={[typography.labelSm, styles.walletLabel]}>
              Available balance
            </Text>
            <View style={styles.walletRow}>
              <MaterialIcons
                name="monetization-on"
                size={20}
                color={colors.onPrimary}
              />
              <Text style={[typography.titleLg, styles.walletAmount]}>
                {balance.toLocaleString('en-IN')} coins
              </Text>
            </View>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Get More Coins"
            onPress={() => navigation.navigate('BuyCoins', { returnOrigin: 'wallet' })}
            style={({ pressed }) => [
              styles.walletCta,
              pressed && styles.walletCtaPressed,
            ]}>
            <Text style={[typography.labelMd, styles.walletCtaText]}>
              Get More Coins
            </Text>
          </Pressable>
        </View>

        {/* Personal */}
        <MenuSection title="Personal">
          <MenuRow
            icon="person-outline"
            label="Edit profile"
            onPress={() => navigation.navigate('EditProfile')}
          />
          {account?.creatorProfile?.isActive && (
            <>
              <View style={styles.divider} />
              <MenuRow icon="photo-library" label="Creator media" onPress={() => navigation.navigate('CreatorMedia')} />
            </>
          )}
          <View style={styles.divider} />
          <MenuRow
            icon="favorite-border"
            label="Favourite creators"
            onPress={() => navigation.navigate('FavouriteCreators')}
          />
          <View style={styles.divider} />
          <MenuRow
            icon="translate"
            label="Language preferences"
            onPress={() => navigation.navigate('LanguagePreferencesProfile')}
          />
        </MenuSection>

        {/* Preferences */}
        <MenuSection title="Preferences">
          <MenuRow
            icon="notifications-none"
            label="Notifications"
            onPress={() => navigation.navigate('NotificationPreferences')}
          />
          <View style={styles.divider} />
          <MenuRow
            icon="shield"
            label="Privacy & safety"
            onPress={() => navigation.navigate('PrivacySafety')}
          />
          <View style={styles.divider} />
          <MenuRow
            icon="block"
            label="Blocked accounts"
            onPress={() => navigation.navigate('BlockedAccounts')}
          />
        </MenuSection>

        {/* Account */}
        <MenuSection title="Account">
          <MenuRow
            icon="receipt-long"
            label="Transaction history"
            onPress={() => navigation.navigate('TransactionHistory')}
          />
          <View style={styles.divider} />
          <MenuRow
            icon="manage-accounts"
            label="Account settings"
            onPress={() => navigation.navigate('AccountSettings')}
          />
          <View style={styles.divider} />
          <MenuRow
            icon="help-outline"
            label="Help & support"
            onPress={() => navigation.navigate('HelpSupportCentre')}
          />
        </MenuSection>

        {/* Other */}
        <MenuSection title="Other">
          <MenuRow
            icon="info-outline"
            label="About Vibelo"
            onPress={() => navigation.navigate('AboutVibelo')}
          />
          <View style={styles.divider} />
          <MenuRow
            icon="description"
            label="Terms & conditions"
            onPress={() => navigation.navigate('AboutVibelo')}
          />
          <View style={styles.divider} />
          <MenuRow
            icon="policy"
            label="Privacy policy"
            onPress={() => navigation.navigate('AboutVibelo')}
          />
          <View style={styles.divider} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Log out"
            onPress={() => setLogoutOpen(true)}
            style={({ pressed }) => [
              styles.menuRow,
              pressed && styles.menuRowPressed,
            ]}>
            <View style={styles.menuRowLeft}>
              <View style={styles.logoutIconCircle}>
                <MaterialIcons name="logout" size={16} color={colors.onError} />
              </View>
              <Text style={[typography.labelMd, styles.menuLabel]}>
                Log out
              </Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={20}
              color={colors.onSurfaceVariant}
            />
          </Pressable>
        </MenuSection>

        <Text style={[typography.labelSm, styles.versionLabel]}>
          Vibelo v{APP_VERSION}
        </Text>
      </ScrollView>

      <LogoutConfirmationSheet
        visible={logoutOpen}
        onLogout={() => {
          setLogoutOpen(false);
          clearProfile().catch(() => {});
        }}
        onStay={() => setLogoutOpen(false)}
      />
    </ScreenSafeArea>
  );
}

function MenuSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={[typography.labelMd, styles.sectionTitle]}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function MenuRow({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.menuRow,
        pressed && styles.menuRowPressed,
      ]}>
      <View style={styles.menuRowLeft}>
        <MaterialIcons name={icon} size={20} color={colors.onSurfaceVariant} />
        <Text style={[typography.labelMd, styles.menuLabel]}>{label}</Text>
      </View>
      <MaterialIcons
        name="chevron-right"
        size={20}
        color={colors.onSurfaceVariant}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    color: colors.onSurface,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: 20,
    paddingBottom: 28,
    gap: 20,
  },
  identity: {
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
  },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityText: {
    alignItems: 'center',
    gap: 2,
  },
  name: {
    color: colors.onSurface,
  },
  ageCity: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  langRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  langPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
  },
  langText: {
    color: colors.onSurfaceSecondary,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  editBtnPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  editText: {
    color: colors.onSurface,
  },
  walletCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primaryDark,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  walletBalanceBlock: {
    gap: 2,
    flex: 1,
  },
  walletLabel: {
    color: colors.onPrimary,
  },
  walletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  walletAmount: {
    color: colors.onPrimary,
    fontVariant: ['tabular-nums'],
  },
  walletCta: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
  },
  walletCtaPressed: {
    backgroundColor: colors.primaryLight,
  },
  walletCtaText: {
    color: colors.onSurface,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    color: colors.onSurfaceVariant,
  },
  sectionCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  menuRow: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuRowPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  menuRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuLabel: {
    color: colors.onSurface,
  },
  logoutIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  versionLabel: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    paddingVertical: 4,
    fontVariant: ['tabular-nums'],
  },
});
