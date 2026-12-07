import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, radii, space, type } from '../theme/tokens';
import { ChatMessage } from '../types';
import { isPhotoMessage } from '../utils/chatMessage';

type Props = {
  message: ChatMessage;
};

export function ChatMessageBubble({ message }: Props) {
  const mine = message.fromMe;

  if (isPhotoMessage(message)) {
    return (
      <View style={[styles.photoBubble, mine ? styles.mine : styles.theirs]}>
        <Image
          source={{ uri: message.imageUri }}
          style={styles.photo}
          accessibilityLabel={mine ? 'Photo you sent' : 'Photo received'}
        />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.bubble,
        mine ? styles.mine : styles.theirs,
        mine && styles.sentBubble,
      ]}>
      <Text style={[styles.body, mine ? styles.bodyMine : styles.bodyTheirs]}>
        {message.body}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    maxWidth: '82%',
    padding: space.md,
    borderRadius: radii.card,
    borderWidth: 4,
    borderColor: colors.white,
    backgroundColor: colors.paper3,
  },
  sentBubble: {
    backgroundColor: colors.accent,
  },
  photoBubble: {
    maxWidth: '78%',
    borderRadius: radii.card,
    borderWidth: 4,
    borderColor: colors.white,
    overflow: 'hidden',
    backgroundColor: colors.paper3,
  },
  photo: {
    width: 220,
    height: 220,
    backgroundColor: colors.paper2,
  },
  mine: {
    alignSelf: 'flex-end',
  },
  theirs: {
    alignSelf: 'flex-start',
  },
  body: {
    fontFamily: type.body,
    fontSize: 16,
    lineHeight: 22,
  },
  bodyMine: {
    color: colors.accentInk,
  },
  bodyTheirs: {
    color: colors.ink,
  },
});
