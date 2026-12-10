import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { IconCircleButton } from '../components/IconCircleButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import type { RootStackParamList } from '../navigation/types';
import { colors, radii, space, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'DiscoveryCreatorProfile'
>;

export function DiscoveryCreatorProfileScreen({ navigation, route }: Props) {
  const { creator } = route.params;
  const name = creator.displayName?.trim() || 'Creator';
  return (
    <ScreenSafeArea style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.back}>
          <IconCircleButton
            icon="arrow-left"
            accessibilityLabel="Back to Discover"
            onPress={() => navigation.goBack()}
          />
        </View>
        {creator.avatarUrl && (
          <Image source={{ uri: creator.avatarUrl }} style={styles.avatar} />
        )}
        <Text style={[typography.headlineLg, styles.title]}>
          {name}
          {creator.age === null ? '' : `, ${creator.age}`}
        </Text>
        {creator.languages.length > 0 && (
          <Text style={[typography.bodyMd, styles.body]}>
            {creator.languages.join(', ')}
          </Text>
        )}
        {creator.vibe && (
          <Text style={[typography.labelMd, styles.body]}>{creator.vibe}</Text>
        )}
        {creator.shortBio && (
          <Text style={[typography.bodyMd, styles.body]}>
            {creator.shortBio}
          </Text>
        )}
      </ScrollView>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  content: { padding: space.pageMargin, gap: space.md },
  back: { alignSelf: 'flex-start' },
  avatar: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceSecondary,
  },
  title: { color: colors.onSurface },
  body: { color: colors.onSurfaceVariant },
});
