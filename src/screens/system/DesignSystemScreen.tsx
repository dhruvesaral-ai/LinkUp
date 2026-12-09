import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FilterChip } from '../../components/FilterChip';
import {
  FormCheckboxRow,
  FormMultilineInput,
  FormRadioRow,
  FormSearchInput,
  FormSelectorField,
  FormTextInput,
  FormToggleRow,
} from '../../components/forms/FormComponents';
import { IconCircleButton } from '../../components/IconCircleButton';
import { MessageDeliveryBadge } from '../../components/chat/MessageDeliveryBadge';
import { PhotoMessageStateCard } from '../../components/chat/PhotoMessageStateCard';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { EmptyStateView, type EmptyVariant } from '../../components/system/EmptyStateView';
import { OfflineBanner } from '../../components/system/OfflineBanner';
import { OptionalUpdateSheet } from '../../components/system/OptionalUpdateSheet';
import {
  PermissionPromptView,
  type PermissionKind,
} from '../../components/system/PermissionPromptView';
import {
  ScreenSkeleton,
  type SkeletonVariant,
} from '../../components/system/ScreenSkeletons';
import { SessionExpiredSheet } from '../../components/system/SessionExpiredSheet';
import { TOAST_DEFAULTS, type ToastVariant, useToast } from '../../context/ToastContext';
import { MOCK_CREATORS } from '../../data/mockCreators';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'DesignSystem'>;

const COLOR_SWATCHES = [
  { name: 'Primary', hex: '#FFD66B' },
  { name: 'Honey Tint', hex: '#FFF3D6' },
  { name: 'Primary Dark', hex: '#D4A536' },
  { name: 'Surface', hex: '#FFFCF7' },
  { name: 'Secondary', hex: '#F3EFE8' },
  { name: 'Charcoal', hex: '#252525' },
  { name: 'Success', hex: '#36B37E' },
  { name: 'Error', hex: '#E35D6A' },
  { name: 'Verified', hex: '#4285F4' },
];

const SKELETON_TABS: Array<{ key: SkeletonVariant; label: string }> = [
  { key: 'discover', label: 'Discover' },
  { key: 'creator_profile', label: 'Creator' },
  { key: 'chats_inbox', label: 'Chats' },
  { key: 'private_chat', label: 'Thread' },
  { key: 'call_history', label: 'Calls' },
  { key: 'wallet', label: 'Wallet' },
  { key: 'transactions', label: 'Transactions' },
  { key: 'notifications', label: 'Notifications' },
  { key: 'user_profile', label: 'Profile' },
  { key: 'support_tickets', label: 'Tickets' },
];

const EMPTY_TABS: Array<{ key: EmptyVariant; label: string }> = [
  { key: 'no_creators', label: 'Discover' },
  { key: 'search_creators', label: 'Creators' },
  { key: 'search_chats', label: 'Chats' },
  { key: 'search_calls', label: 'Calls' },
  { key: 'search_transactions', label: 'Transactions' },
  { key: 'search_tickets', label: 'Tickets' },
];

const PERM_TABS: Array<{ key: PermissionKind; label: string }> = [
  { key: 'camera', label: 'Camera' },
  { key: 'microphone', label: 'Mic' },
  { key: 'notifications', label: 'Alerts' },
  { key: 'location', label: 'Location' },
  { key: 'photos', label: 'Photos' },
];

/** Visual reference board for Vibelo's Soft Honey tokens, interactive form & button states, skeletons, and system states. */
export function DesignSystemScreen({ navigation }: Props) {
  const { showToast } = useToast();
  const [skeletonTab, setSkeletonTab] = useState<SkeletonVariant>('discover');
  const [emptyTab, setEmptyTab] = useState<EmptyVariant>('search_creators');
  const [permTab, setPermTab] = useState<PermissionKind>('camera');
  const [permDenied, setPermDenied] = useState(false);

  const [searchValue, setSearchValue] = useState('');
  const [nameValue, setNameValue] = useState('Rohan Kulkarni');
  const [checked, setChecked] = useState(true);
  const [radioMode, setRadioMode] = useState<'voice' | 'video'>('voice');
  const [toggleOn, setToggleOn] = useState(true);

  const [updateSheetOpen, setUpdateSheetOpen] = useState(false);
  const [sessionSheetOpen, setSessionSheetOpen] = useState(false);

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
        />
        <View style={styles.headerCopy}>
          <Text style={[typography.titleMd, styles.headerTitle]}>
            Soft Honey System
          </Text>
          <Text style={[typography.bodySm, styles.headerSub]}>
            Design tokens, components &amp; system states
          </Text>
        </View>
        <View style={styles.badgePill}>
          <Text style={[typography.labelSm, styles.badgeText]}>v1.0</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* 1. Color Palette */}
        <View style={styles.section}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            1. Color palette
          </Text>
          <View style={styles.swatchGrid}>
            {COLOR_SWATCHES.map(swatch => (
              <View key={swatch.name} style={styles.swatchCard}>
                <View
                  style={[
                    styles.swatchColor,
                    { backgroundColor: swatch.hex },
                    (swatch.hex === '#FFFCF7' || swatch.hex === '#FFF3D6') &&
                      styles.swatchBorder,
                  ]}
                />
                <Text style={[typography.labelSm, styles.swatchName]}>
                  {swatch.name}
                </Text>
                <Text style={[typography.bodySm, styles.swatchHex]}>
                  {swatch.hex}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* 2. Typography & Specs */}
        <View style={styles.card}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            2. Plus Jakarta Sans &amp; Specs
          </Text>
          <View style={styles.divider} />
          <Text style={[typography.displayLg, styles.darkText]}>Display 32/40</Text>
          <Text style={[typography.headlineLg, styles.darkText]}>Headline Lg 28/34</Text>
          <Text style={[typography.titleLg, styles.darkText]}>Title Lg 20/26</Text>
          <Text style={[typography.bodyMd, styles.darkText]}>Body Md 14/20 Regular</Text>
          <Text style={[typography.labelMd, styles.darkText]}>Label Md 13/18 SemiBold</Text>
          <View style={styles.specGrid}>
            <Text style={[typography.bodySm, styles.specChip]}>Spacing: 4 · 8 · 16 · 24 · 32 · 48</Text>
            <Text style={[typography.bodySm, styles.specChip]}>Touch targets: ≥ 48px height</Text>
            <Text style={[typography.bodySm, styles.specChip]}>
              WCAG AA: #252525 on #FFD66B (13.1:1)
            </Text>
          </View>
        </View>

        {/* 3. Button & Loading States */}
        <View style={styles.card}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            3. Button &amp; loading states
          </Text>
          <SoftButton label="Primary — Start voice call" variant="primary" />
          <SoftButton label="Loading — Connecting..." variant="primary" loading />
          <SoftButton label="Disabled — Continue" variant="primary" disabled />
          <SoftButton label="Secondary / Outline" variant="secondary" />
          <SoftButton label="Selected state" variant="secondary" selected />
          <SoftButton label="Destructive — Block creator" variant="destructive" />
          <SoftButton label="Text button — Maybe later" variant="text" />
        </View>

        {/* 4. Form Components */}
        <View style={styles.card}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            4. Form components
          </Text>
          <FormSearchInput
            value={searchValue}
            onChangeText={setSearchValue}
            onClear={() => setSearchValue('')}
            placeholder="Search creators or languages"
          />
          <FormTextInput
            label="Full name"
            value={nameValue}
            onChangeText={setNameValue}
            helperText="This name appears on your profile."
          />
          <FormTextInput
            label="Error validation state"
            value="rohan@"
            errorText="Please enter a valid email address."
          />
          <FormTextInput
            label="Disabled email"
            value="rohan.kulkarni@gmail.com"
            disabled
          />
          <FormSelectorField
            label="City dropdown"
            value="Bengaluru"
            onPress={() => showToast({ variant: 'preferences_saved' })}
          />
          <FormMultilineInput
            label="Multiline notes"
            placeholder="Tell us what happened..."
          />
          <FormCheckboxRow
            label="Save language filter"
            checked={checked}
            onToggle={() => setChecked(v => !v)}
          />
          <FormRadioRow
            label="Voice calls only"
            selected={radioMode === 'voice'}
            onSelect={() => setRadioMode('voice')}
          />
          <FormToggleRow
            label="Creator online alerts"
            value={toggleOn}
            onValueChange={setToggleOn}
          />
        </View>

        {/* 5. Message & Photo Upload States */}
        <View style={styles.card}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            5. Message &amp; photo states
          </Text>
          <MessageDeliveryBadge status="sending" />
          <MessageDeliveryBadge status="sent" timeLabel="6:40 PM" />
          <MessageDeliveryBadge status="delivered" timeLabel="6:41 PM" />
          <MessageDeliveryBadge status="read" timeLabel="6:42 PM" />
          <MessageDeliveryBadge
            status="failed"
            onRetry={() => showToast({ variant: 'message_failed' })}
          />
          <View style={styles.photoGrid}>
            <View style={styles.photoCol}>
              <PhotoMessageStateCard
                status="uploading"
                photoUri={MOCK_CREATORS[0].photos[0]}
              />
            </View>
            <View style={styles.photoCol}>
              <PhotoMessageStateCard
                status="failed"
                photoUri={MOCK_CREATORS[0].photos[0]}
                onRetry={() => showToast({ variant: 'connection_restored' })}
              />
            </View>
            <View style={styles.photoCol}>
              <PhotoMessageStateCard status="processing" />
            </View>
            <View style={styles.photoCol}>
              <PhotoMessageStateCard status="unavailable" />
            </View>
          </View>
        </View>

        {/* 6. System Screens & Modals */}
        <View style={styles.card}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            6. System states &amp; sheets
          </Text>
          <OfflineBanner onRetry={() => showToast({ variant: 'connection_restored' })} />
          <View style={styles.twoCol}>
            <SoftButton
              label="No Internet"
              variant="secondary"
              style={styles.flex1}
              onPress={() =>
                navigation.navigate('SystemState', { kind: 'offline' })
              }
            />
            <SoftButton
              label="Error Screen"
              variant="secondary"
              style={styles.flex1}
              onPress={() =>
                navigation.navigate('SystemState', { kind: 'error' })
              }
            />
          </View>
          <View style={styles.twoCol}>
            <SoftButton
              label="Server Down"
              variant="secondary"
              style={styles.flex1}
              onPress={() =>
                navigation.navigate('SystemState', {
                  kind: 'server_unavailable',
                })
              }
            />
            <SoftButton
              label="Maintenance"
              variant="secondary"
              style={styles.flex1}
              onPress={() =>
                navigation.navigate('SystemState', {
                  kind: 'maintenance',
                  estimatedBackText: 'Expected back by 4:30 PM IST',
                })
              }
            />
          </View>
          <View style={styles.twoCol}>
            <SoftButton
              label="Required Update"
              variant="secondary"
              style={styles.flex1}
              onPress={() =>
                navigation.navigate('SystemState', { kind: 'required_update' })
              }
            />
            <SoftButton
              label="Sign-In Failed"
              variant="secondary"
              style={styles.flex1}
              onPress={() =>
                navigation.navigate('SystemState', { kind: 'sign_in_failed' })
              }
            />
          </View>
          <View style={styles.twoCol}>
            <SoftButton
              label="Profile Missing"
              variant="secondary"
              style={styles.flex1}
              onPress={() =>
                navigation.navigate('SystemState', {
                  kind: 'profile_unavailable',
                })
              }
            />
            <SoftButton
              label="Optional Update"
              variant="secondary"
              style={styles.flex1}
              onPress={() => setUpdateSheetOpen(true)}
            />
          </View>
          <SoftButton
            label="Session Expired Sheet"
            variant="primary"
            onPress={() => setSessionSheetOpen(true)}
          />
        </View>

        {/* 7. Toast Gallery */}
        <View style={styles.card}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            7. Toasts &amp; snackbars (tap to preview)
          </Text>
          <View style={styles.chipsWrap}>
            {(Object.keys(TOAST_DEFAULTS) as ToastVariant[]).map(variant => (
              <FilterChip
                key={variant}
                label={TOAST_DEFAULTS[variant].message}
                active={false}
                onPress={() =>
                  showToast({
                    variant,
                    onAction: () => {},
                  })
                }
              />
            ))}
          </View>
        </View>

        {/* 8. Skeleton States Switcher */}
        <View style={styles.card}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            8. Skeleton loading states (10 screens)
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hScroll}>
            {SKELETON_TABS.map(tab => (
              <FilterChip
                key={tab.key}
                label={tab.label}
                active={skeletonTab === tab.key}
                onPress={() => setSkeletonTab(tab.key)}
              />
            ))}
          </ScrollView>
          <View style={styles.previewBox}>
            <ScreenSkeleton variant={skeletonTab} />
          </View>
        </View>

        {/* 9. Empty States Switcher */}
        <View style={styles.card}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            9. Empty search &amp; filter states
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hScroll}>
            {EMPTY_TABS.map(tab => (
              <FilterChip
                key={tab.key}
                label={tab.label}
                active={emptyTab === tab.key}
                onPress={() => setEmptyTab(tab.key)}
              />
            ))}
          </ScrollView>
          <View style={styles.previewBox}>
            <EmptyStateView
              variant={emptyTab}
              onPrimaryAction={() =>
                showToast({ variant: 'preferences_saved', message: 'Filters reset' })
              }
              onSecondaryAction={() => navigation.navigate('Main')}
            />
          </View>
        </View>

        {/* 10. Permission Prompt Switcher */}
        <View style={styles.card}>
          <View style={styles.spaceBetween}>
            <Text style={[typography.titleMd, styles.sectionTitle]}>
              10. Permission management
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setPermDenied(v => !v)}
              style={styles.togglePill}>
              <Text style={[typography.labelSm, styles.badgeText]}>
                {permDenied ? 'Denied' : 'Ask'}
              </Text>
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hScroll}>
            {PERM_TABS.map(tab => (
              <FilterChip
                key={tab.key}
                label={tab.label}
                active={permTab === tab.key}
                onPress={() => setPermTab(tab.key)}
              />
            ))}
          </ScrollView>
          <View style={styles.previewBox}>
            <PermissionPromptView
              kind={permTab}
              permanentlyDenied={permDenied}
              onEnableOrSettings={() =>
                showToast({ variant: 'preferences_saved', message: 'Permission action triggered' })
              }
              onNotNow={() => setPermDenied(false)}
            />
          </View>
        </View>
      </ScrollView>

      <OptionalUpdateSheet
        visible={updateSheetOpen}
        onUpdateNow={() => {
          setUpdateSheetOpen(false);
          showToast({ variant: 'preferences_saved', message: 'Opening store...' });
        }}
        onMaybeLater={() => setUpdateSheetOpen(false)}
      />

      <SessionExpiredSheet
        visible={sessionSheetOpen}
        destinationHint="Discover"
        onContinueWithGoogle={() => {
          setSessionSheetOpen(false);
          showToast({ variant: 'connection_restored', message: 'Signed back in' });
        }}
        onDismiss={() => setSessionSheetOpen(false)}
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
    gap: 12,
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerCopy: {
    flex: 1,
  },
  headerTitle: {
    color: colors.onSurface,
  },
  headerSub: {
    color: colors.onSurfaceVariant,
  },
  badgePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeText: {
    color: colors.onPrimaryLight,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.xl,
    gap: space.lg,
  },
  section: {
    gap: space.sm,
  },
  sectionTitle: {
    color: colors.onSurface,
  },
  swatchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  swatchCard: {
    width: '31%',
    borderRadius: radii.default,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 8,
  },
  swatchColor: {
    height: 36,
    borderRadius: radii.sm,
    marginBottom: 6,
  },
  swatchBorder: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  swatchName: {
    color: colors.onSurface,
  },
  swatchHex: {
    color: colors.onSurfaceVariant,
  },
  card: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: space.sm,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  darkText: {
    color: colors.onSurface,
  },
  specGrid: {
    gap: 6,
    marginTop: 6,
  },
  specChip: {
    backgroundColor: colors.surfaceSecondary,
    color: colors.onSurfaceSecondary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  photoCol: {
    width: '48%',
  },
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  flex1: {
    flex: 1,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  hScroll: {
    gap: 8,
    paddingVertical: 4,
  },
  previewBox: {
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.sm,
  },
  spaceBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  togglePill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
