import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { VerifiedBadge } from '../../components/VerifiedBadge';
import { useSupportSafety } from '../../context/SupportSafetyContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'SupportTicketDetails'>;

export function SupportTicketDetailsScreen({ navigation, route }: Props) {
  const { tickets, replyToTicket, markTicketResolved } = useSupportSafety();
  const ticket =
    tickets.find(t => t.id === route.params.ticketId) ?? tickets[0];
  const [replyText, setReplyText] = useState('');
  const [attachedLabel, setAttachedLabel] = useState<string | null>(null);

  if (!ticket) {
    return (
      <ScreenSafeArea edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.header}>
          <IconCircleButton
            icon="arrow-left"
            accessibilityLabel="Back"
            onPress={() => navigation.goBack()}
          />
          <Text style={[typography.headlineMd, styles.headerTitle]}>
            Ticket not found
          </Text>
        </View>
      </ScreenSafeArea>
    );
  }

  const resolved = ticket.status === 'resolved';
  const statusLabel =
    ticket.status === 'in_progress'
      ? 'In Progress'
      : ticket.status === 'resolved'
      ? 'Resolved'
      : 'Open';

  const handleSend = () => {
    if (!replyText.trim() && !attachedLabel) {
      return;
    }
    replyToTicket(ticket.id, replyText, attachedLabel ?? undefined);
    setReplyText('');
    setAttachedLabel(null);
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <IconCircleButton
              icon="arrow-left"
              accessibilityLabel="Back to Support Tickets"
              onPress={() => navigation.goBack()}
            />
            <View style={styles.titleCopy}>
              <Text
                numberOfLines={1}
                style={[typography.titleMd, styles.headerTitle]}>
                {ticket.subject}
              </Text>
              <Text style={[typography.labelSm, styles.headerRef]}>
                {ticket.reference}
              </Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            disabled={resolved}
            onPress={() => markTicketResolved(ticket.id)}
            style={[styles.resolveBtn, resolved && styles.resolveBtnDone]}>
            <Text style={[typography.labelSm, styles.resolveText]}>
              {resolved ? 'Resolved' : 'Mark resolved'}
            </Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.thread}
          showsVerticalScrollIndicator={false}>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusPill,
                resolved ? styles.statusResolved : styles.statusActive,
              ]}>
              <Text
                style={[
                  typography.labelSm,
                  resolved
                    ? styles.statusTextResolved
                    : styles.statusTextActive,
                ]}>
                {statusLabel}
              </Text>
            </View>
          </View>

          {ticket.relatedRef ? (
            <View style={styles.relatedCard}>
              <MaterialIcons
                name="receipt-long"
                size={16}
                color={colors.onSurfaceVariant}
              />
              <Text style={[typography.bodySm, styles.relatedText]}>
                {ticket.relatedRef}
              </Text>
            </View>
          ) : null}

          {ticket.messages.map(msg => {
            if (msg.sender === 'user') {
              return (
                <View key={msg.id} style={styles.userBubbleWrap}>
                  <View style={styles.userBubble}>
                    <Text style={[typography.bodyMd, styles.userMsgText]}>
                      {msg.body}
                    </Text>
                    {msg.attachmentLabel ? (
                      <Text style={[typography.labelSm, styles.attachNote]}>
                        Attachment: {msg.attachmentLabel}
                      </Text>
                    ) : null}
                    <Text style={[typography.labelSm, styles.userTime]}>
                      {msg.timestamp}
                    </Text>
                  </View>
                </View>
              );
            }

            return (
              <View key={msg.id} style={styles.supportRow}>
                <View style={styles.supportAvatar}>
                  <MaterialIcons
                    name="support-agent"
                    size={18}
                    color={colors.onPrimary}
                  />
                </View>
                <View style={styles.supportBubble}>
                  <View style={styles.supportHead}>
                    <Text style={[typography.labelSm, styles.supportName]}>
                      Vibelo Support
                    </Text>
                    <VerifiedBadge size={14} />
                  </View>
                  <Text style={[typography.bodyMd, styles.supportBody]}>
                    {msg.body}
                  </Text>
                  <Text style={[typography.labelSm, styles.supportTime]}>
                    {msg.timestamp}
                  </Text>
                </View>
              </View>
            );
          })}
        </ScrollView>

        <View style={styles.composer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Attach screenshot"
            onPress={() =>
              setAttachedLabel(prev => (prev ? null : 'screenshot.png'))
            }
            style={[
              styles.attachIconBtn,
              attachedLabel && styles.attachIconBtnActive,
            ]}>
            <MaterialIcons
              name={attachedLabel ? 'check' : 'attach-file'}
              size={20}
              color={colors.onSurface}
            />
          </Pressable>

          <TextInput
            value={replyText}
            onChangeText={setReplyText}
            placeholder={
              attachedLabel
                ? `Add note (${attachedLabel})...`
                : 'Write a reply...'
            }
            placeholderTextColor={colors.onSurfaceVariant}
            style={[typography.bodyMd, styles.composerInput]}
            onSubmitEditing={handleSend}
          />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send Reply"
            onPress={handleSend}
            style={({ pressed }) => [styles.sendBtn, pressed && styles.pressed]}>
            <Text style={[typography.labelMd, styles.sendBtnText]}>Send</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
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
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  titleCopy: {
    flex: 1,
    minWidth: 0,
  },
  headerTitle: {
    color: colors.onSurface,
  },
  headerRef: {
    color: colors.onSurfaceVariant,
  },
  resolveBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  resolveBtnDone: {
    backgroundColor: colors.primaryLight,
  },
  resolveText: {
    color: colors.onSurface,
  },
  thread: {
    paddingHorizontal: space.pageMargin,
    paddingVertical: space.md,
    gap: space.md,
  },
  statusRow: {
    alignItems: 'center',
  },
  statusPill: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  statusActive: {
    backgroundColor: colors.primaryLight,
  },
  statusResolved: {
    backgroundColor: colors.success,
  },
  statusTextActive: {
    color: colors.onPrimaryLight,
  },
  statusTextResolved: {
    color: colors.onSuccess,
  },
  relatedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: space.md,
    paddingVertical: 10,
  },
  relatedText: {
    flex: 1,
    color: colors.onSurfaceSecondary,
  },
  userBubbleWrap: {
    alignItems: 'flex-end',
  },
  userBubble: {
    maxWidth: '85%',
    borderRadius: radii.xl,
    backgroundColor: colors.primary,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    gap: 4,
  },
  userMsgText: {
    color: colors.onPrimary,
  },
  attachNote: {
    color: colors.onPrimary,
  },
  userTime: {
    color: colors.onPrimary,
    textAlign: 'right',
    opacity: 0.78,
  },
  supportRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  supportAvatar: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  supportBubble: {
    flex: 1,
    maxWidth: '82%',
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    gap: 4,
  },
  supportHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  supportName: {
    color: colors.onSurface,
  },
  supportBody: {
    color: colors.onSurface,
  },
  supportTime: {
    color: colors.onSurfaceVariant,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  attachIconBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachIconBtnActive: {
    backgroundColor: colors.primaryLight,
  },
  composerInput: {
    flex: 1,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    minHeight: 42,
    color: colors.onSurface,
  },
  sendBtn: {
    paddingHorizontal: 18,
    minHeight: 42,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnText: {
    color: colors.onPrimary,
  },
  pressed: {
    opacity: 0.85,
  },
});
