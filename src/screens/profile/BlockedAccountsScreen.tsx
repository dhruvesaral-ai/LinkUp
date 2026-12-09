import type { NativeStackScreenProps } from '@react-navigation/native-stack';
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
import { IconCircleButton } from '../../components/IconCircleButton';
import { UnblockConfirmationSheet } from '../../components/profile/UnblockConfirmationSheet';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import {
  type BlockedCreatorEntry,
  useProfileSettings,
} from '../../context/ProfileSettingsContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'BlockedAccounts'>;

/** Blocked creators list with unblock confirmation sheet and empty state. */
export function BlockedAccountsScreen({ navigation }: Props) {
  const { blockedAccounts, unblockAccount } = useProfileSettings();
  const [previewEmpty, setPreviewEmpty] = useState(false);
  const [pendingUnblock, setPendingUnblock] =
    useState<BlockedCreatorEntry | null>(null);

  const showingEmpty = blockedAccounts.length === 0 || previewEmpty;

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <IconCircleButton
            icon="arrow-left"
            accessibilityLabel="Back to Privacy & Safety"
            onPress={() => navigation.goBack()}
          />
          <Text style={[typography.headlineMd, styles.headerTitle]}>
            Blocked accounts
          </Text>
        </View>

        {blockedAccounts.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setPreviewEmpty(prev => !prev)}
            style={styles.emptyToggle}>
            <Text style={[typography.labelSm, styles.emptyToggleText]}>
              {previewEmpty ? 'Show list' : 'Empty'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {showingEmpty ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIconCircle}>
            <MaterialIcons
              name="verified-user"
              size={30}
              color={colors.onPrimaryLight}
            />
          </View>
          <View style={styles.emptyCopy}>
            <Text style={[typography.titleLg, styles.emptyTitle]}>
              No blocked accounts
            </Text>
            <Text style={[typography.bodyMd, styles.emptyBody]}>
              People you block will appear here so you can manage them anytime.
            </Text>
          </View>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}>
          <View style={styles.listCard}>
            {blockedAccounts.map((item, idx) => (
              <React.Fragment key={item.creatorId}>
                {idx > 0 ? <View style={styles.divider} /> : null}
                <View style={styles.row}>
                  <View style={styles.left}>
                    <Image
                      source={{ uri: item.creator.photos[0] }}
                      style={styles.avatar}
                      resizeMode="cover"
                    />
                    <View style={styles.meta}>
                      <Text
                        numberOfLines={1}
                        style={[typography.labelLg, styles.name]}>
                        {item.creator.fullName}
                      </Text>
                      <Text style={[typography.bodySm, styles.dateText]}>
                        {item.blockedDateLabel}
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Unblock ${item.creator.fullName}`}
                    onPress={() => setPendingUnblock(item)}
                    style={({ pressed }) => [
                      styles.unblockBtn,
                      pressed && styles.unblockBtnPressed,
                    ]}>
                    <Text style={[typography.labelSm, styles.unblockText]}>
                      Unblock
                    </Text>
                  </Pressable>
                </View>
              </React.Fragment>
            ))}
          </View>
        </ScrollView>
      )}

      <UnblockConfirmationSheet
        visible={pendingUnblock !== null}
        creatorName={pendingUnblock?.creator.fullName ?? ''}
        onConfirmUnblock={() => {
          if (pendingUnblock) unblockAccount(pendingUnblock.creatorId);
          setPendingUnblock(null);
        }}
        onCancel={() => setPendingUnblock(null)}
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
    justifyContent: 'space-between',
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    color: colors.onSurface,
  },
  emptyToggle: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyToggleText: {
    color: colors.onSurface,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.lg,
    paddingBottom: space.xl,
  },
  listCard: {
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
  row: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  meta: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  name: {
    color: colors.onSurface,
  },
  dateText: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  unblockBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
  },
  unblockBtnPressed: {
    backgroundColor: colors.border,
  },
  unblockText: {
    color: colors.onSurfaceSecondary,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.pageMargin,
    gap: 14,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCopy: {
    maxWidth: 260,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  emptyBody: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
});
