import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { LogoutConfirmationSheet } from '../../components/profile/LogoutConfirmationSheet';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { useProfileContext } from '../../context/ProfileContext';
import { useProfileSettings } from '../../context/ProfileSettingsContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'AccountSettings'>;

/** Account management screen displaying Google sign-in details, logout, and permanent deletion entry. */
export function AccountSettingsScreen({ navigation }: Props) {
  const { clearProfile } = useProfileContext();
  const { email, memberSinceLabel } = useProfileSettings();
  const [logoutOpen, setLogoutOpen] = useState(false);

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back to Profile"
          onPress={() => navigation.goBack()}
        />
        <Text style={[typography.headlineMd, styles.headerTitle]}>
          Account settings
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            Sign-in details
          </Text>
          <View style={styles.card}>
            <View style={styles.googleRow}>
              <View style={styles.googleLeft}>
                <View style={styles.googleIconCircle}>
                  <MaterialIcons
                    name="verified-user"
                    size={20}
                    color={colors.onSurfaceSecondary}
                  />
                </View>
                <View style={styles.googleCopy}>
                  <Text style={[typography.labelMd, styles.rowTitle]}>
                    Connected Google account
                  </Text>
                  <Text numberOfLines={1} style={[typography.bodySm, styles.rowSub]}>
                    {email}
                  </Text>
                </View>
              </View>
              <View style={styles.connectedBadge}>
                <Text style={[typography.labelSm, styles.connectedText]}>
                  Connected
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.metaRow}>
              <Text style={[typography.bodyMd, styles.metaLabel]}>
                Registered email
              </Text>
              <Text numberOfLines={1} style={[typography.labelMd, styles.metaVal]}>
                {email}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.metaRow}>
              <Text style={[typography.bodyMd, styles.metaLabel]}>
                Member since
              </Text>
              <Text style={[typography.labelMd, styles.metaVal]}>
                {memberSinceLabel}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            Account management
          </Text>
          <View style={styles.card}>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('EditProfile')}
              style={({ pressed }) => [
                styles.actionRow,
                pressed && styles.actionRowPressed,
              ]}>
              <View style={styles.actionLeft}>
                <MaterialIcons
                  name="person-outline"
                  size={20}
                  color={colors.onSurfaceVariant}
                />
                <Text style={[typography.labelMd, styles.rowTitle]}>
                  Manage account information
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={colors.onSurfaceVariant}
              />
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              accessibilityRole="button"
              onPress={() => setLogoutOpen(true)}
              style={({ pressed }) => [
                styles.actionRow,
                pressed && styles.actionRowPressed,
              ]}>
              <View style={styles.actionLeft}>
                <MaterialIcons
                  name="logout"
                  size={20}
                  color={colors.onSurfaceVariant}
                />
                <Text style={[typography.labelMd, styles.rowTitle]}>
                  Log out
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={colors.onSurfaceVariant}
              />
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('DeleteAccount')}
              style={({ pressed }) => [
                styles.actionRow,
                pressed && styles.actionRowPressed,
              ]}>
              <View style={styles.actionLeft}>
                <View style={styles.deleteCircle}>
                  <MaterialIcons
                    name="delete-forever"
                    size={16}
                    color={colors.onError}
                  />
                </View>
                <Text style={[typography.labelMd, styles.deleteLabel]}>
                  Delete account
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={colors.onSurfaceVariant}
              />
            </Pressable>
          </View>
        </View>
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

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
    paddingTop: space.md,
    paddingBottom: space.xl,
    gap: space.section,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: colors.onSurface,
  },
  card: {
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
  googleRow: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  googleLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  googleIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleCopy: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    color: colors.onSurface,
  },
  rowSub: {
    color: colors.onSurfaceVariant,
  },
  connectedBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.success,
  },
  connectedText: {
    color: colors.onSuccess,
  },
  metaRow: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  metaLabel: {
    color: colors.onSurfaceVariant,
  },
  metaVal: {
    color: colors.onSurface,
    flexShrink: 1,
    fontVariant: ['tabular-nums'],
  },
  actionRow: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionRowPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  deleteCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteLabel: {
    color: colors.error,
  },
});
