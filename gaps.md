1. Existing Database & Backend Overview

Your current backend (Express 5 + Prisma 7 + PostgreSQL + Socket.IO + Firebase Admin + Agora Token) has 10 tables and 5 route groups:

Existing Table	Current Purpose	Where Used
User	Basic profile (displayName, dateOfBirth, gender, avatarUrl, vibe, onboardingCompletedAt)	account.controller.ts
AuthIdentity	Google OAuth providerSubject link	account.controller.ts
AuthSession	Opaque access/refresh token hashes (15m / 30d), revocation	require-session.ts
PushToken	Android/iOS FCM tokens (registerPushToken, unregisterPushToken)	notification.controller.ts, push.ts
CreatorProfile	Self-service creator flag (isActive) + UPI/bank payout columns	account.controller.ts
PricingOffer	Global or per-creator offers in paise (CHAT 10-msg pass, VOICE, VIDEO, PHOTO_PACK)	pricing.ts
Conversation	1:1 DIRECT or CREATOR thread with lastSequence	chat.ts
Message	Text-only messages (clientMessageId, sequence, text) + Socket.IO push	chat.ts, realtime/chat.ts
ChatPass	Prepaid messageLimit / messagesUsed / expiresAt per conversation	chat.ts
VoiceCall	Ringing/Accepted/Declined/Ended call state + Agora token (voice-{id})	voice-call.ts, voice-call.controller.ts
2. Key Architectural Gaps vs. Redesigned Frontend & Website Flow
Creator Onboarding Flow Changed:
Current: PUT /api/me/creator lets any app user toggle isActive and enter UPI/bank details inside the consumer app.
Needed: Disable self-promotion (PUT /api/me/creator) from the consumer app. Creators apply on the Vibelo website, an admin verifies them via call, and an admin approval action enables CreatorProfile + creator access.
Billing Model Shifted (ChatPass → Coin Wallet Ledger):
Current: Per-conversation ChatPass (10 messages in paise) and unbilled VoiceCall tokens.
Needed: In-app Coin Wallet + atomic double-entry Coin Transaction Ledger (PURCHASE, CHAT, PHOTO, VOICE, VIDEO, REFUND), INR coin packages (100–5,000 coins), payment order verification (UPI/Play Billing), and per-minute server-authoritative call billing with pause-on-reconnect and automatic cutoff on exhaustion.
Voice + Video Calling + Call History:
Current: Voice only, no missed/busy status tracking, no duration/coins tracking, no feedback ratings.
Needed: Unified Call model (VOICE | VIDEO), missed/busy/no-answer/insufficient-balance outcomes, per-minute coin tick settlement, Agora video channel tokens, and post-call feedback.
Consumer Profile, Discovery & Rich Creator Assets:
Current: listPeople only returns { id, displayName, avatarUrl, vibe, hasMessaged }.
Needed: Multiple creator photos, voice intro clip + duration, languages, city, ONLINE | ON_CALL | OFFLINE presence, isVerified status, coin rates, user favourites, creator online reminders, user city/languages/shortBio/email, privacy toggles, and 18+ age check enforcement in updateMe.
Chat Media, Statuses & Moderation Controls:
Current: Text-only Message, no read receipts, no photos, no mute/clear/block.
Needed: Image attachments (signed upload URLs + sensitive-photo blur metadata), delivered/read timestamps, mute/clear thread state, plus Block enforcement across Discovery, Chat, and Calls.
Notifications, Support Tickets, Trust & Safety:
Current: Only PushToken registration and FCM push helper (push.ts).
Needed: Persistent in-app Notification inbox, per-category NotificationPreference, SupportTicket + threaded messages, CreatorReport + AccountRestriction + RestrictionReviewRequest, AccountDeletionRequest, and AppFeedback.
3. Database Schema Changes Needed (prisma/schema.prisma)
A. Updates to Existing Models
User:
Add email String?, city String?, latitude Float?, longitude Float?, shortBio String? @db.VarChar(300), languages String[], role (CONSUMER | CREATOR | ADMIN), restrictionStatus (ACTIVE | RESTRICTED | DELETION_PENDING).
CreatorProfile:
Replace/augment payout-only fields with verification & discovery fields: isVerified Boolean @default(false), verifiedAt DateTime?, applicationId String? @db.Uuid, status (ONLINE | ON_CALL | OFFLINE), languages String[], city String?, photos Json (ordered array of photo URLs), voiceIntroUrl String?, voiceIntroDuration String?, chatCoins Int @default(5), photoCoins Int @default(20), voiceCoinsPerMin Int @default(30), videoCoinsPerMin Int @default(80), isNew Boolean @default(false), isPopular Boolean @default(false).
Conversation:
Add participant state (or a ConversationMemberState table): mutedByFirst/Second, clearedBeforeSeqFirst/Second, lastReadSeqFirst/Second so mute/clear/unread badges work cleanly per user.
Message:
Add kind (TEXT | PHOTO), mediaUrl String?, caption String?, coinsCharged Int @default(0), deliveredAt DateTime?, readAt DateTime?.
VoiceCall → evolve into CallSession (or extend VoiceCall):
Add mediaType (VOICE | VIDEO), status (RINGING | ACCEPTED | DECLINED | MISSED | BUSY | ENDED), ratePerMinCoins Int, durationSeconds Int @default(0), coinsSpent Int @default(0), billedThroughMinute Int @default(0), endReason (USER_ENDED | CREATOR_ENDED | INSUFFICIENT_COINS | DISCONNECTED), lastHeartbeatAt DateTime?.
B. New Tables to Add
Creator Onboarding Website & Verification:
CreatorApplication (id, fullName, phone, email, city, languages, bio, sampleIntroUrl, status PENDING | CALL_SCHEDULED | VERIFIED | REJECTED, reviewerNotes, approvedUserId)
Wallet, Packages & Payments:
CoinPackage (id, coins, amountPaise, badge e.g. "Popular" / "Best value", isActive, sortOrder)
WalletAccount (userId, coinBalance Int @default(0), updatedAt)
PaymentOrder (id, reference e.g. VBL-PAY-..., userId, packageId, amountPaise, coins, gateway / storeReceipt, gatewayOrderId, status PENDING | SUCCEEDED | FAILED)
CoinTransaction (id, reference e.g. VBL-TXN-..., userId, type PURCHASE | CHAT | PHOTO | VOICE | VIDEO | REFUND, coinsDelta, balanceAfter, creatorId?, serviceRefId?, metadata Json, status, createdAt)
Discovery, Engagement & Calling:
FavouriteCreator (userId, creatorId, createdAt)
CreatorAvailabilityReminder (userId, creatorId, isActive, createdAt)
CallFeedback (id, callId, userId, creatorId, rating, tags String[], comment)
Notifications:
NotificationItem (id, userId, kind MESSAGE | MISSED_VOICE | MISSED_VIDEO | CREATOR_ONLINE | COIN_PURCHASE | REFUND | PAYMENT_STATUS | SUPPORT_REPLY | ANNOUNCEMENT, title, body, targetRoute, targetParams Json, isRead Boolean @default(false), createdAt)
NotificationPreference (userId, toggles for messages, voiceCalls, videoCalls, missedCalls, favouriteOnline, availabilityReminders, coinPurchases, refunds, lowBalance, announcements, promotions)
Privacy, Moderation & Safety:
UserPrivacySettings (userId, showOnlineStatus, showLastSeen, allowIncomingVoiceCalls, allowIncomingVideoCalls, showReadReceipts)
BlockedUser (blockerId, blockedId, createdAt)
CreatorReport (id, reference e.g. VBL-REP-..., reporterId, reportedCreatorId, category, details, relatedSession, attachmentUrl, status OPEN | UNDER_REVIEW | CLOSED, createdAt)
AccountRestriction (id, reference e.g. VBL-RES-..., userId, reason, affectedFeatures, durationLabel, expiresAt, isActive)
AccountReviewRequest (id, restrictionId, userId, explanation, attachmentUrl, status PENDING | REVIEWED)
AccountDeletionRequest (id, userId, reason, scheduledFor, status)
Support, Help & Feedback:
SupportTicket (id, reference e.g. VBL-SUP-..., userId, category, subject, relatedRef, status OPEN | IN_PROGRESS | RESOLVED, hasUnreadSupportReply)
SupportTicketMessage (id, ticketId, senderRole USER | SUPPORT, senderId?, body, attachmentUrl)
AppFeedback (id, userId, rating, categories String[], notes, createdAt)
4. New Backend Modules & Endpoints Needed

Organize src/routes/ into clear domain modules:

creator-onboarding + admin module (/api/applications, /api/admin/...):
Public website form POST /api/creator-applications (stores applicant info for phone verification).
Admin endpoints (requireAdmin) to review applicants, mark call verified, promote/create a User + verified CreatorProfile, and toggle moderation restrictions/support replies.
discover & creators module (/api/creators, /api/favourites):
GET /api/creators (filters: for_you | online | new | popular, language, search q, excludes BlockedUser).
GET /api/creators/:id (profile + rates + unavailable handling when blocked/suspended).
POST/DELETE /api/creators/:id/favourite & GET /api/favourites.
PUT/DELETE /api/creators/:id/availability-reminder (triggers CREATOR_ONLINE push + notification item when creator goes online).
wallet & payments module (/api/wallet, /api/payments):
GET /api/wallet (balance + recent transactions).
GET /api/wallet/packages (INR coin packs).
POST /api/payments/orders & POST /api/payments/verify / webhook (idempotent coin credit + receipt + COIN_PURCHASE notification).
GET /api/wallet/transactions & GET /api/wallet/transactions/:id (with filters + refund details).
Upgraded calls module (/api/calls) (replaces/extends /api/voice-calls):
POST /api/calls (calleeId, media: "VOICE" | "VIDEO", checks coin balance >= 1 minute + allowIncomingVoiceCalls/allowIncomingVideoCalls privacy + blocks).
GET /api/calls (call history grouped/filterable by all | voice | video | missed, delete history entry, call details).
POST /api/calls/:id/accept | decline | end | reconnect-pause | heartbeat | token (server-side 1-minute coin deduction ticks + Agora RTC token for voice/video).
POST /api/calls/:id/feedback (5-star rating + tags + comment).
Upgraded chats & media modules (/api/chats, /api/media):
Pre-signed S3/GCS/R2 upload URLs (POST /api/media/upload-url) for profile avatars, shared chat photos, and support/report screenshots.
POST /api/chats/:id/messages upgraded to deduct chatCoins or photoCoins atomically from WalletAccount + record CoinTransaction (never double-charging on clientMessageId idempotency retry!).
POST /api/chats/:id/read, PUT /api/chats/:id/mute, DELETE /api/chats/:id/messages (clear history for user).
notifications module (/api/notifications):
GET /api/notifications, POST /api/notifications/:id/read, POST /api/notifications/read-all.
GET / PATCH /api/me/notification-preferences.
privacy, safety & account-lifecycle modules (/api/safety, /api/me/privacy, /api/me/blocked):
GET / PATCH /api/me/privacy, GET / POST / DELETE /api/me/blocked/:creatorId.
POST /api/safety/reports (9 categories, optional block, logs moderation case without needing coins).
GET /api/me/restriction, POST /api/me/restriction/appeal.
POST /api/me/delete-request (soft-hide profile + schedule deletion).
support & feedback module (/api/support, /api/feedback):
GET /api/support/tickets, POST /api/support/tickets, GET /api/support/tickets/:id, POST /api/support/tickets/:id/messages, POST /api/support/tickets/:id/resolve.
POST /api/feedback (optional app rating & categories).
System Status / Config endpoint (GET /api/system/status):
Returns { maintenance, minSupportedVersion, latestVersion, releaseNotes } for Maintenance Mode, Optional Update Sheet, and Required Update screens.