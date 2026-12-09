# Vibelo — Soft Honey Design System & React Native Developer Handoff

## 1. Visual Design System Tokens
Defined centrally in `src/theme/tokens.ts`.

### Color Palette
| Token | Hex | Role |
| :--- | :--- | :--- |
| `primary` | `#FFD66B` | Primary CTAs, active tabs, honey badges, outgoing chat bubbles |
| `primaryLight` | `#FFF3D6` | Highlights, hero banners, confirmation info pills |
| `primaryDark` | `#D4A536` | Pressed primary state, focused input rings (`2px`) |
| `surface` | `#FFFCF7` | App warm cream background |
| `surfaceCard` | `#FFFFFF` | Cards, bottom sheets, text inputs |
| `surfaceSecondary` | `#F3EFE8` | Search pills, disabled states, incoming bubbles, info containers |
| `border` | `#EAE5DD` | Hairline 1px borders and subtle dividers |
| `onSurface` | `#252525` | Primary charcoal ink (`14.8:1` on cream, `13.1:1` on primary) |
| `onSurfaceVariant` | `#756F68` | Secondary captions & timestamps |
| `muted` | `#85817B` | Placeholders & inactive icons |
| `success` | `#36B37E` | Online dot, credited coins, resolved tickets |
| `error` | `#E35D6A` | Destructive actions, failed delivery/upload, missed calls |
| `verified` | `#4285F4` | Verified creator badge |

### Typography (`Plus Jakarta Sans`)
- `displayLg`: 32 / 40 (`Bold`, `-0.5` tracking)
- `headlineLg`: 28 / 34 (`SemiBold`, `-0.25` tracking)
- `headlineMd`: 26 / 32 (`SemiBold`, `-0.25` tracking)
- `titleLg`: 20 / 26 (`SemiBold`, `-0.15` tracking)
- `titleMd`: 18 / 24 (`SemiBold`, `-0.1` tracking)
- `bodyLg`: 16 / 24 (`Regular`)
- `bodyMd`: 14 / 20 (`Regular`)
- `bodySm`: 12 / 16 (`Regular`)
- `labelLg`: 14 / 20 (`SemiBold`)
- `labelMd`: 13 / 18 (`SemiBold`)
- `labelSm`: 12 / 16 (`SemiBold`)

### Spacing, Radii & Layout Rules
- **Spacing**: `4px` (`xs`), `8px` (`sm`), `16px` (`md` / `pageMargin`), `24px` (`lg` / `section`), `32px` (`xl`), `48px`
- **Corner Radii**: `8px` (`sm`), `12px` (`default`), `16px` (`md`), `20px` (`lg`), `24px` (`xl`), `9999` (`pill`)
- **Touch Targets & Controls**: Primary/Secondary buttons `minHeight: 48px` (preserve height on `loading`), icon buttons `40×40px` (`IconCircleButton`), top bar height anchored with `ScreenSafeArea` respecting `top/bottom/left/right` insets.
- **No gradients or heavy shadows**: Elevation relies strictly on clean surface contrast and `1px` `#EAE5DD` borders.
- **Bottom Sheets**: Built via `BottomSheetModal.tsx` with `24px` top radius, top handle pill, backdrop dismiss, and bottom safe-area padding.

---

## 2. Feature Groups & Screen Inventory

### A. Onboarding (`src/screens/onboarding/`)
1. `OnboardingSplashScreen` -> Brand entry
2. `OnboardingWelcomeScreen` -> Google OAuth sign-in (`GoogleSignInButton`) + Legal links + `SystemStateView(sign_in_failed)` modal fallback
3. `OnboardingLocationScreen` -> Location permission explanation (`PermissionPromptView` pattern)
4. `OnboardingGenderScreen` -> Identity selection
5. `OnboardingDateOfBirthScreen` -> 18+ age verification
6. `OnboardingNameScreen` -> Display name input
7. `OnboardingProfilePictureScreen` -> Circular avatar upload (camera/gallery)
8. `OnboardingLanguagesScreen` -> Multi-select language chips
9. `OnboardingCompleteScreen` -> Entry to `Main`

### B. Discovery & Profiles (`src/screens/`)
- `DiscoverScreen` (`Discover` tab) — Filter chips (`For You`, `Online`, `New`, `Popular`, `Languages`), blocked-creator exclusion, `EmptyStateView(no_creators)`
- `CreatorProfileScreen` — Gallery, voice intro playback, transparent rates, `VerifiedBadge` -> `CreatorVerificationSheet`, `CreatorAvailabilityReminderSheet`, `ReportCreatorSheet`, `BlockConfirmationSheet`, and `SystemStateView(profile_unavailable)` fallback

### C. Chat & Photo Sharing (`src/screens/`)
- `ChatsScreen` (`Chats` tab) — Search shortcut, `All`/`Unread` chips, empty inbox state
- `ChatSearchScreen` — Real-time thread search
- `ChatThreadScreen` — `FirstPaidMessageSheet`, `PhotoAttachmentSheet`, `InsufficientCoinsSheet`, `ChatOptionsSheet`, `ReportCreatorSheet`, `BlockConfirmationSheet`, offline/retry states
- `SendPhotoPreviewScreen` — Pre-send photo review & coin disclosure
- `ReceivedPhotoViewerScreen` — Wrapped with `SensitivePhotoWarning` (blurred until revealed, `Keep Hidden`, `Report Photo`)

### D. Voice & Video Calling (`src/screens/`, `src/screens/voice/`, `src/screens/video/`)
- **Voice**: `MicrophonePermissionScreen`, `IncomingVoiceCallScreen`, `VoiceCallScreen` (outgoing/active/reconnecting/low-balance + `AudioOutputSheet`, `QuickRechargeSheet`, `VideoSafetyOptionsSheet`), `CallOutcomeScreen`
- **Video**: `CameraMicPermissionScreen`, `PreCallCameraPreviewScreen`, `IncomingVideoCallScreen`, `VideoCallScreen` (edge-to-edge video, controls auto-hide, camera-off variants, PiP minimize overlay `MinimizedVideoCallOverlay`, `VideoSafetyOptionsSheet`), `CallOutcomeScreen`

### E. Wallet & Coin Purchases (`src/screens/wallet/`)
- `MyWalletScreen`, `BuyCoinsScreen`, `PaymentProcessingScreen`, `PaymentSuccessfulScreen`, `PaymentFailedScreen`, `PaymentPendingScreen`, `TransactionHistoryScreen`, `TransactionDetailsScreen`, `RefundDetailsScreen`, `HowCoinsWorkScreen`, `PaymentSupportScreen`

### F. Calls & Notifications (`src/screens/calls/`, `src/screens/notifications/`)
- `CallsScreen` (`Calls` tab), `CallDetailsScreen`, `SearchCallHistoryScreen`
- `NotificationCentreScreen`, `NotificationPermissionScreen`, `NotificationPreferencesScreen`
- Global top banner overlay `NotificationBanner.tsx`

### G. User Profile & Settings (`src/screens/profile/`)
- `ProfileScreen` (`Profile` tab), `EditProfileScreen`, `PhotoCropPreviewScreen`, `FavouriteCreatorsScreen`, `LanguagePreferencesProfileScreen`, `LocationPreferencesScreen`, `PrivacySafetyScreen`, `BlockedAccountsScreen`, `AccountSettingsScreen`, `DeleteAccountScreen`, `AccountDeletionSubmittedScreen`, `AboutVibeloScreen`

### H. Customer Support, Trust & Safety (`src/screens/support/`, `src/screens/safety/`)
- **Support**: `HelpSupportCentreScreen`, `FaqScreen`, `HelpArticleScreen`, `ContactSupportScreen`, `SupportRequestSubmittedScreen`, `MySupportTicketsScreen`, `SupportTicketDetailsScreen`, `AppFeedbackScreen`
- **Safety**: `ReportCreatorSheet`, `ReportDetailsScreen`, `ReportSubmittedScreen`, `SafetyCentreScreen`, `CommunityGuidelinesScreen`, `AccountRestrictedScreen`, `RequestAccountReviewScreen`

### I. System States & Design Kit (`src/screens/system/`)
- `SystemStateScreen` (`offline`, `error`, `server_unavailable`, `maintenance`, `required_update`, `sign_in_failed`, `profile_unavailable`)
- `DesignSystemScreen` (accessible via **Profile → About Vibelo → Design system & component kit**)

---

## 3. Navigation & Consistency Audit Results
1. **Bottom Navigation Bar (`src/navigation/MainTabs.tsx`)**: Strictly 4 consumer tabs (`Discover`, `Chats`, `Calls`, `Profile`).
2. **Wallet Access**: Accessible via `CoinBalancePill` in tab headers (`Discover`, `Chats`, `Calls`) and the Wallet card / menu inside `ProfileScreen`.
3. **Removed Disconnected Flows**: Removed legacy `CreatorPayout` / `CreatorPayoutScreen` from `types.ts` and `RootNavigator.tsx` so the app remains 100% consumer-focused with zero creator registration/payout flows.
4. **Return & Dismissal Paths**: Every pushed stack screen provides a back header button (`IconCircleButton`), full-screen calls return cleanly via `CallOutcome` (`navigation.replace` / `popToTop`), and `ToastHost` renders feedback pills globally above the tab bar and safe area.
5. **Reusable Component Barrel (`src/components/index.ts`)**: Exports Soft Honey UI primitives, Forms (`src/components/forms/FormComponents.tsx`), Skeletons (`SkeletonBox`, `ScreenSkeleton`), `EmptyStateView`, `OfflineBanner`, `PermissionPromptView`, `OptionalUpdateSheet`, `SessionExpiredSheet`, `MessageDeliveryBadge`, `PhotoMessageStateCard`, and `ToastHost`.
