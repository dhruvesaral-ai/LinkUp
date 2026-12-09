import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { VerifiedBadge } from '../../components/VerifiedBadge';
import { findMockCreator } from '../../data/mockCreators';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'IncomingVoiceCall'>;

export function IncomingVoiceCallScreen({ navigation, route }: Props) {
  const { creatorId, peerName, creator: routeCreator } = route.params;
  const creator = routeCreator ?? findMockCreator(creatorId, peerName);

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.topRow}>
        <View style={styles.statusPill}>
          <MaterialIcons name="call" size={18} color={colors.onPrimaryLight} />
          <Text style={[typography.labelMd, styles.statusText]}>
            Incoming voice call
          </Text>
        </View>
      </View>

      <View style={styles.center}>
        <View style={styles.ringWrap}>
          <Image
            source={{ uri: creator.photos[0] }}
            style={styles.avatar}
            resizeMode="cover"
          />
        </View>

        <View style={styles.identity}>
          <View style={styles.nameRow}>
            <Text style={[typography.headlineLg, styles.name]}>
              {creator.fullName}
            </Text>
            {creator.isVerified ? <VerifiedBadge size={22} /> : null}
          </View>

          <View style={styles.ratePill}>
            <MaterialIcons
              name="monetization-on"
              size={16}
              color={colors.primaryDark}
            />
            <Text style={[typography.labelMd, styles.rateText]}>
              {creator.rates.voiceCoinsPerMin} coins/min · Charged when accepted
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.controlsRow}>
        <View style={styles.controlItem}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Decline voice call"
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.circleBtn,
              styles.declineBtn,
              pressed && styles.btnPressed,
            ]}>
            <MaterialIcons name="call-end" size={28} color={colors.onError} />
          </Pressable>
          <Text style={[typography.labelMd, styles.declineLabel]}>Decline</Text>
        </View>

        <View style={styles.controlItem}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Accept voice call"
            onPress={() =>
              navigation.replace('VoiceCall', {
                callId: `call-${creator.id}`,
                peerName: creator.fullName,
                creatorId: creator.id,
                creator,
                initialPhase: 'active',
              })
            }
            style={({ pressed }) => [
              styles.circleBtn,
              styles.acceptBtn,
              pressed && styles.btnPressed,
            ]}>
            <MaterialIcons name="call" size={28} color={colors.onSuccess} />
          </Pressable>
          <Text style={[typography.labelMd, styles.acceptLabel]}>Accept</Text>
        </View>
      </View>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    justifyContent: 'space-between',
    paddingHorizontal: space.pageMargin,
    paddingTop: 40,
    paddingBottom: 48,
  },
  topRow: {
    alignItems: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusText: {
    color: colors.onPrimaryLight,
  },
  center: {
    alignItems: 'center',
    gap: space.lg,
  },
  ringWrap: {
    width: 208,
    height: 208,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 160,
    height: 160,
    borderRadius: radii.pill,
    borderWidth: 4,
    borderColor: colors.surfaceCard,
    backgroundColor: colors.surfaceSecondary,
  },
  identity: {
    alignItems: 'center',
    gap: space.sm,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    color: colors.onSurface,
  },
  ratePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rateText: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: space.lg,
  },
  controlItem: {
    alignItems: 'center',
    gap: space.sm,
  },
  circleBtn: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineBtn: {
    backgroundColor: colors.error,
  },
  acceptBtn: {
    backgroundColor: colors.success,
  },
  btnPressed: {
    opacity: 0.88,
  },
  declineLabel: {
    color: colors.onSurfaceVariant,
  },
  acceptLabel: {
    color: colors.onSurface,
  },
});
