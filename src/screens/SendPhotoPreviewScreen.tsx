import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { InsufficientCoinsSheet } from '../components/chat/InsufficientCoinsSheet';
import { PhotoAttachmentSheet } from '../components/chat/PhotoAttachmentSheet';
import { IconCircleButton } from '../components/IconCircleButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { useChatContext } from '../context/ChatContext';
import { useWallet } from '../context/WalletContext';
import type { RootStackParamList } from '../navigation/types';
import { colors, radii, space, typography } from '../theme/tokens';
import { pickProfilePhoto, takeProfilePhoto } from '../utils/profileMedia';

type Props = NativeStackScreenProps<RootStackParamList, 'SendPhotoPreview'>;

export function SendPhotoPreviewScreen({ navigation, route }: Props) {
  const { chatId, peerName, photoUri: initialUri, photoCoins } = route.params;
  const insets = useSafeAreaInsets();
  const { balance } = useWallet();
  const { sendPhotoMessage } = useChatContext();

  const [photoUri, setPhotoUri] = useState(initialUri);
  const [caption, setCaption] = useState('');
  const [focused, setFocused] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const [insufficientOpen, setInsufficientOpen] = useState(false);

  const firstName = peerName.split(' ')[0] || peerName;

  const replaceFrom = async (source: 'camera' | 'gallery') => {
    setAttachOpen(false);
    const next =
      source === 'camera' ? await takeProfilePhoto() : await pickProfilePhoto();
    if (next) setPhotoUri(next);
  };

  const handleSend = () => {
    const result = sendPhotoMessage(chatId, photoUri, caption, photoCoins);
    if (!result.ok) {
      setInsufficientOpen(true);
      return;
    }
    navigation.goBack();
  };

  return (
    <ScreenSafeArea edges={['top', 'left', 'right']} style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.header}>
          <IconCircleButton
            icon="x"
            accessibilityLabel="Cancel and return to chat"
            onPress={() => navigation.goBack()}
          />

          <Text style={[typography.labelLg, styles.headerTitle]}>
            Send to {firstName}
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Replace photo"
            onPress={() => setAttachOpen(true)}
            style={({ pressed }) => [
              styles.replacePill,
              pressed && styles.replacePillPressed,
            ]}>
            <MaterialIcons
              name="swap-horiz"
              size={16}
              color={colors.onSurfaceSecondary}
            />
            <Text style={[typography.labelSm, styles.replaceText]}>
              Replace
            </Text>
          </Pressable>
        </View>

        <View style={styles.body}>
          <View style={styles.previewCard}>
            <Image
              source={{ uri: photoUri }}
              style={styles.previewImage}
              resizeMode="cover"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Remove photo"
              onPress={() => navigation.goBack()}
              style={({ pressed }) => [
                styles.removePill,
                pressed && styles.removePillPressed,
              ]}>
              <MaterialIcons
                name="delete-outline"
                size={16}
                color={colors.onSurface}
              />
              <Text style={[typography.labelSm, styles.removeText]}>Remove</Text>
            </Pressable>
          </View>

          <View style={styles.captionWrap}>
            <Text style={[typography.labelMd, styles.captionLabel]}>
              Add a caption (optional)
            </Text>
            <TextInput
              value={caption}
              onChangeText={setCaption}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Write something nice..."
              placeholderTextColor={colors.muted}
              maxLength={240}
              style={[styles.captionInput, focused && styles.captionInputFocused]}
            />
          </View>
        </View>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, space.lg) },
          ]}>
          <View style={styles.costRow}>
            <Text style={[typography.bodySm, styles.costLabel]}>
              Photo sharing cost
            </Text>
            <Text style={[typography.labelMd, styles.costValue]}>
              {photoCoins} coins · Balance {balance}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Send Photo for ${photoCoins} coins`}
            onPress={handleSend}
            style={({ pressed }) => [
              styles.sendBtn,
              pressed && styles.sendBtnPressed,
            ]}>
            <Feather name="send" size={20} color={colors.onPrimary} />
            <Text style={[typography.labelLg, styles.sendBtnText]}>
              Send Photo · {photoCoins} coins
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <PhotoAttachmentSheet
        visible={attachOpen}
        photoCost={photoCoins}
        onTakePhoto={() => {
          void replaceFrom('camera');
        }}
        onChooseGallery={() => {
          void replaceFrom('gallery');
        }}
        onCancel={() => setAttachOpen(false)}
      />

      <InsufficientCoinsSheet
        visible={insufficientOpen}
        currentBalance={balance}
        requiredCoins={photoCoins}
        context="photo"
        onRecharge={() => {
          setInsufficientOpen(false);
          navigation.navigate('BuyCoins', { returnOrigin: 'chat' });
        }}
        onCancel={() => setInsufficientOpen(false)}
      />
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: 12,
    backgroundColor: colors.surfaceCard,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    color: colors.onSurface,
  },
  replacePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
  },
  replacePillPressed: {
    backgroundColor: colors.primaryLight,
  },
  replaceText: {
    color: colors.onSurfaceSecondary,
  },
  body: {
    flex: 1,
    paddingHorizontal: space.pageMargin,
    paddingVertical: 20,
    gap: space.md,
  },
  previewCard: {
    flex: 1,
    minHeight: 300,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  removePill: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  removePillPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  removeText: {
    color: colors.onSurface,
  },
  captionWrap: {
    gap: 6,
  },
  captionLabel: {
    color: colors.onSurface,
  },
  captionInput: {
    minHeight: 48,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.onSurface,
    ...typography.bodyMd,
  },
  captionInputFocused: {
    borderColor: colors.primaryDark,
  },
  footer: {
    paddingHorizontal: space.pageMargin,
    gap: 10,
  },
  costRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.sm,
  },
  costLabel: {
    color: colors.onSurfaceVariant,
  },
  costValue: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  sendBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  sendBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
  sendBtnText: {
    color: colors.onPrimary,
  },
});
