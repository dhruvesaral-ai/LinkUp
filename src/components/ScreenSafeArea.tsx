import React, { PropsWithChildren } from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import {
  SafeAreaView,
  type Edge,
} from 'react-native-safe-area-context';
import { colors } from '../theme/tokens';

type Props = PropsWithChildren<{
  edges?: Edge[];
  style?: ViewStyle;
}>;

const defaultEdges: Edge[] = ['top', 'left', 'right'];

export function ScreenSafeArea({
  children,
  edges = defaultEdges,
  style,
}: Props) {
  return (
    <SafeAreaView edges={edges} style={[styles.base, style]}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  base: {
    flex: 1,
    backgroundColor: colors.paper,
  },
});