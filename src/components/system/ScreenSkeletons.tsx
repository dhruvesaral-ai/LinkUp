import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radii, space } from '../../theme/tokens';
import { SkeletonBox } from './SkeletonBox';

export type SkeletonVariant =
  | 'discover'
  | 'creator_profile'
  | 'chats_inbox'
  | 'private_chat'
  | 'call_history'
  | 'wallet'
  | 'transactions'
  | 'notifications'
  | 'user_profile'
  | 'support_tickets';

/** Matches exact dimensions of loaded Discover homepage cards and sections. */
export function DiscoverSkeleton({
  contentOnly = false,
}: {
  contentOnly?: boolean;
}) {
  return (
    <View style={styles.discoverContainer}>
      {!contentOnly && (
        <>
          <View style={styles.discoverHeader}>
            <SkeletonBox width={96} height={28} />
            <View style={styles.rowGapSm}>
              <SkeletonBox width={80} height={40} borderRadius={radii.pill} />
              <SkeletonBox width={40} height={40} borderRadius={radii.pill} />
            </View>
          </View>

          <View style={styles.heroGap}>
            <SkeletonBox width={196} height={32} />
            <SkeletonBox width={220} height={18} />
          </View>

          <View style={styles.chipRow}>
            <SkeletonBox width={80} height={40} borderRadius={radii.pill} />
            <SkeletonBox width={96} height={40} borderRadius={radii.pill} />
            <SkeletonBox width={68} height={40} borderRadius={radii.pill} />
            <SkeletonBox width={84} height={40} borderRadius={radii.pill} />
          </View>
        </>
      )}

      <View
        accessibilityRole="progressbar"
        accessible
        accessibilityLabel="Loading creators"
        accessibilityState={{ busy: true }}
        style={styles.discoverContainer}
      >
        <View style={styles.sectionHeader}>
          <View style={styles.rowGapSm}>
            <SkeletonBox width={128} height={22} />
            <SkeletonBox width={64} height={20} borderRadius={radii.pill} />
          </View>
          <SkeletonBox width={48} height={18} />
        </View>

        <View style={styles.cardGrid}>
          {[0, 1].map(idx => (
            <View key={idx} style={styles.creatorCard}>
              <View style={styles.creatorPhoto}>
                <SkeletonBox height="100%" borderRadius={0} />
              </View>
              <View style={styles.creatorCardBody}>
                <SkeletonBox width={96} height={18} />
                <SkeletonBox width={76} height={14} />
                <View style={styles.creatorCardFooter}>
                  <SkeletonBox width={64} height={14} />
                  <SkeletonBox
                    width={36}
                    height={36}
                    borderRadius={radii.pill}
                  />
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

/** Matching skeleton layouts for the remaining 9 secondary & tab screens. */
export function ScreenSkeleton({
  variant,
  contentOnly = false,
}: {
  variant: SkeletonVariant;
  contentOnly?: boolean;
}) {
  if (variant === 'discover') {
    return <DiscoverSkeleton contentOnly={contentOnly} />;
  }

  if (variant === 'creator_profile') {
    return (
      <View style={styles.colGapMd}>
        <SkeletonBox height={290} borderRadius={radii.xl} />
        <View style={styles.spaceBetween}>
          <View style={styles.colGapXs}>
            <SkeletonBox width={160} height={26} />
            <SkeletonBox width={110} height={16} />
          </View>
          <SkeletonBox width={80} height={32} borderRadius={radii.pill} />
        </View>
        <View style={styles.rowGapSm}>
          <SkeletonBox width={80} height={32} borderRadius={radii.pill} />
          <SkeletonBox width={96} height={32} borderRadius={radii.pill} />
          <SkeletonBox width={80} height={32} borderRadius={radii.pill} />
        </View>
        <View style={styles.cardBox}>
          <SkeletonBox width={96} height={16} />
          <SkeletonBox height={14} />
          <SkeletonBox width="80%" height={14} />
        </View>
        <View style={styles.threeCol}>
          <SkeletonBox
            height={48}
            borderRadius={radii.pill}
            style={styles.flex1}
          />
          <SkeletonBox
            height={48}
            borderRadius={radii.pill}
            style={styles.flex1}
          />
          <SkeletonBox
            height={48}
            borderRadius={radii.pill}
            style={styles.flex1}
          />
        </View>
      </View>
    );
  }

  if (variant === 'chats_inbox') {
    return (
      <View style={styles.colGapMd}>
        <SkeletonBox height={48} borderRadius={radii.pill} />
        <View style={styles.rowGapSm}>
          <SkeletonBox width={68} height={36} borderRadius={radii.pill} />
          <SkeletonBox width={84} height={36} borderRadius={radii.pill} />
        </View>
        {[0, 1, 2].map(idx => (
          <View key={idx} style={styles.listCardRow}>
            <SkeletonBox width={54} height={54} borderRadius={radii.pill} />
            <View style={[styles.flex1, styles.colGapXs]}>
              <View style={styles.spaceBetween}>
                <SkeletonBox width={110} height={16} />
                <SkeletonBox width={46} height={12} />
              </View>
              <SkeletonBox width="85%" height={14} />
            </View>
          </View>
        ))}
      </View>
    );
  }

  if (variant === 'private_chat') {
    return (
      <View style={styles.colGapMd}>
        {!contentOnly && (
          <View style={styles.chatHeader}>
            <SkeletonBox width={40} height={40} borderRadius={radii.pill} />
            <View style={[styles.flex1, styles.colGapXs]}>
              <SkeletonBox width={116} height={16} />
              <SkeletonBox width={64} height={12} />
            </View>
            <SkeletonBox width={36} height={36} borderRadius={radii.pill} />
            <SkeletonBox width={36} height={36} borderRadius={radii.pill} />
          </View>
        )}
        <View
          accessible={contentOnly}
          accessibilityRole={contentOnly ? 'progressbar' : undefined}
          accessibilityLabel={contentOnly ? 'Loading messages' : undefined}
          accessibilityState={contentOnly ? { busy: true } : undefined}
          style={styles.colGapSm}
        >
          <SkeletonBox width="72%" height={56} borderRadius={radii.xl} />
          <SkeletonBox
            width="62%"
            height={48}
            borderRadius={radii.xl}
            style={styles.alignEnd}
          />
          <SkeletonBox width="78%" height={64} borderRadius={radii.xl} />
          <SkeletonBox
            width="56%"
            height={44}
            borderRadius={radii.xl}
            style={styles.alignEnd}
          />
        </View>
        {!contentOnly && <SkeletonBox height={48} borderRadius={radii.pill} />}
      </View>
    );
  }

  if (variant === 'call_history') {
    return (
      <View style={styles.colGapMd}>
        <SkeletonBox height={48} borderRadius={radii.pill} />
        <View style={styles.rowGapSm}>
          <SkeletonBox width={56} height={36} borderRadius={radii.pill} />
          <SkeletonBox width={68} height={36} borderRadius={radii.pill} />
          <SkeletonBox width={68} height={36} borderRadius={radii.pill} />
          <SkeletonBox width={80} height={36} borderRadius={radii.pill} />
        </View>
        <SkeletonBox width={64} height={14} />
        {[0, 1].map(idx => (
          <View key={idx} style={styles.listCardRow}>
            <SkeletonBox width={48} height={48} borderRadius={radii.pill} />
            <View style={[styles.flex1, styles.colGapXs]}>
              <SkeletonBox width={116} height={16} />
              <SkeletonBox width={144} height={12} />
            </View>
            <SkeletonBox width={40} height={40} borderRadius={radii.pill} />
          </View>
        ))}
      </View>
    );
  }

  if (variant === 'wallet') {
    return (
      <View style={styles.colGapMd}>
        <View style={styles.cardBox}>
          <SkeletonBox width={110} height={16} />
          <SkeletonBox width={144} height={40} />
          <SkeletonBox height={48} borderRadius={radii.pill} />
        </View>
        <View style={styles.spaceBetween}>
          <SkeletonBox width={144} height={18} />
          <SkeletonBox width={64} height={14} />
        </View>
        {[0, 1].map(idx => (
          <View key={idx} style={styles.listCardRow}>
            <SkeletonBox width={40} height={40} borderRadius={radii.pill} />
            <SkeletonBox width={128} height={16} style={styles.flex1} />
            <SkeletonBox width={64} height={16} />
          </View>
        ))}
      </View>
    );
  }

  if (variant === 'transactions') {
    return (
      <View style={styles.colGapMd}>
        <View style={styles.rowGapSm}>
          <SkeletonBox width={56} height={36} borderRadius={radii.pill} />
          <SkeletonBox width={96} height={36} borderRadius={radii.pill} />
          <SkeletonBox width={80} height={36} borderRadius={radii.pill} />
        </View>
        <SkeletonBox width={80} height={14} />
        {[0, 1, 2].map(idx => (
          <View key={idx} style={styles.listCardRow}>
            <SkeletonBox width={40} height={40} borderRadius={radii.pill} />
            <View style={[styles.flex1, styles.colGapXs]}>
              <SkeletonBox width={144} height={16} />
              <SkeletonBox width={96} height={12} />
            </View>
            <SkeletonBox width={60} height={16} />
          </View>
        ))}
      </View>
    );
  }

  if (variant === 'notifications') {
    return (
      <View style={styles.colGapMd}>
        <SkeletonBox width={64} height={14} />
        {[0, 1, 2].map(idx => (
          <View key={idx} style={styles.listCardRow}>
            <SkeletonBox width={44} height={44} borderRadius={radii.pill} />
            <View style={[styles.flex1, styles.colGapXs]}>
              <SkeletonBox width="85%" height={16} />
              <SkeletonBox width="52%" height={12} />
            </View>
          </View>
        ))}
      </View>
    );
  }

  if (variant === 'user_profile') {
    return (
      <View style={[styles.colGapMd, styles.centerItems]}>
        <SkeletonBox width={96} height={96} borderRadius={radii.pill} />
        <SkeletonBox width={144} height={24} />
        <SkeletonBox width={112} height={16} />
        <SkeletonBox height={96} borderRadius={radii.xl} />
        <View style={[styles.cardBox, styles.fullWidth]}>
          <SkeletonBox height={40} />
          <SkeletonBox height={40} />
          <SkeletonBox height={40} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.colGapMd}>
      {[0, 1].map(idx => (
        <View key={idx} style={styles.cardBox}>
          <View style={styles.spaceBetween}>
            <SkeletonBox width={88} height={14} />
            <SkeletonBox width={80} height={24} borderRadius={radii.pill} />
          </View>
          <SkeletonBox width={200} height={18} />
          <SkeletonBox width={120} height={12} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  discoverContainer: {
    gap: space.md,
  },
  discoverHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  heroGap: {
    gap: 8,
  },
  chipRow: {
    flexDirection: 'row',
    gap: space.sm,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space.xs,
  },
  cardGrid: {
    flexDirection: 'row',
    gap: space.md,
  },
  creatorCard: {
    flex: 1,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  creatorPhoto: { aspectRatio: 4 / 5 },
  creatorCardBody: {
    padding: 12,
    gap: 8,
  },
  creatorCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  colGapMd: {
    gap: space.md,
  },
  colGapSm: {
    gap: space.sm,
  },
  colGapXs: {
    gap: 6,
  },
  rowGapSm: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  spaceBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  cardBox: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: 10,
  },
  listCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: 12,
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  threeCol: {
    flexDirection: 'row',
    gap: space.sm,
  },
  flex1: {
    flex: 1,
  },
  alignEnd: {
    alignSelf: 'flex-end',
  },
  centerItems: {
    alignItems: 'center',
  },
  fullWidth: {
    width: '100%',
  },
});
