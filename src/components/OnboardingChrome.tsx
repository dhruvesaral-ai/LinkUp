import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, space, type } from '../theme/tokens';
import { VibeloLogo } from './VibeloLogo';

type Props = {
  step: number;
  total: number;
};

export function OnboardingChrome({ step, total }: Props) {
  return (
    <View style={styles.row}>
      <VibeloLogo variant="compact" width={120} />
      <Text style={styles.step}>
        {step} of {total}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  step: {
    fontFamily: type.body,
    fontSize: 14,
    color: colors.muted,
  },
});