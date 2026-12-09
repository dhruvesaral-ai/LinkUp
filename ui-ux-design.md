# Vibelo — Mobile App UI/UX Design

Design a complete, production-ready mobile application called **Vibelo**, a premium social companionship platform where users can discover verified creators and connect with them through private text messages, voice calls, video calls and photo sharing.

All communication services are paid using an in-app coin wallet. The application should feel like a friendly social networking platform rather than a transactional calling application.

## 1. Design Direction

Take inspiration from Bumble's soft, modern, minimalistic and welcoming design language, while maintaining a unique brand identity for Vibelo.

The application should feel:
- Warm and welcoming
- Premium and trustworthy
- Youthful and sophisticated
- Clean and minimalistic
- Personal and emotionally engaging
- Safe and comfortable

Avoid:
- Gradients
- Neon colours
- Glassmorphism
- Excessive shadows
- Unnecessary decorative elements
- Overly romantic or sexual imagery
- Cluttered interfaces
- Aggressive payment popups
- Generic dashboard-style designs

Use natural profile photography featuring diverse Indian adults.

## 2. Design System

### Colour Palette — Soft Honey

- Primary: #FFD66B
- Primary Light: #FFF3D6
- Primary Dark: #D4A536
- App Background: #FFFCF7
- Card Background: #FFFFFF
- Secondary Surface: #F3EFE8
- Border: #EAE5DD
- Primary Text: #252525
- Secondary Text: #756F68
- Muted Text: #85817B
- Success: #36B37E
- Error: #E35D6A
- Verified Badge: #4285F4
- White: #FFFFFF

Use dark charcoal text on yellow buttons for accessibility.

### Typography

Use Plus Jakarta Sans throughout the application.

- Display headings: 32px, bold
- Screen headings: 26–28px, semi-bold
- Section headings: 18–20px, semi-bold
- Body text: 14–16px
- Supporting text: 12–14px

### Components

- Large rounded cards with 20–24px corner radius
- Pill-shaped primary buttons
- Rounded input fields
- Minimal Lucide-style outline icons
- Generous whitespace
- Subtle borders instead of heavy shadows
- Consistent 8px spacing system
- Minimum 48px touch targets
- Native mobile bottom sheets
- Edge-to-edge layouts with safe area support

Design for both Android and iOS using a reference mobile viewport of approximately 390 × 844 pixels.

## 3. Branding

Brand name: **vibelo.**

Tagline: **Good conversations. Better connections.**

Use the provided Vibelo logo as the brand reference. Maintain its friendly rounded visual identity and warm yellow colour direction.

## 4. Splash and Authentication Screens

### Screen 01 — Splash Screen

- Warm cream background
- Vibelo logo centered
- Minimal branding
- Small loading indicator
- No unnecessary content

### Screen 02 — Welcome Screen

Create a beautiful, emotionally engaging welcome screen with a natural photo collage of smiling people.

Headline:
"Good conversations start here."

Supporting text:
"Meet new people, share your thoughts and find someone who gets your vibe."

Primary button:
"Continue with Google"

Include Google branding, Terms of Service and Privacy Policy links.

Keep authentication simple and frictionless.

### Screen 03 — Location Permission

Headline:
"Connections feel closer."

Explain that location helps personalize recommendations and discover relevant creators.

Include:
- Minimal location illustration
- Allow location access button
- Not now option
- Privacy reassurance

Do not display exact user locations publicly.

### Screen 04 — Location Permission Denied

Allow users to continue without location permission or manually select their city.

## 5. Profile Onboarding

Create individual onboarding screens with a consistent progress indicator, back navigation and a sticky bottom Continue button.

Ask only one primary question per screen.

### Screen 05 — Gender Selection

Headline:
"How do you identify?"

Options:
- Man
- Woman
- Non-binary
- Other
- Prefer not to say

Use large rounded selectable cards with subtle illustrations or icons.

### Screen 06 — Date of Birth

Headline:
"When's your birthday?"

Use a beautiful native-style date picker.

Display the calculated age and explain that Vibelo is exclusively for adults aged 18 and above.

Date of birth should remain private.

### Screen 07 — Age Restriction

Create an age restriction screen for users below 18 years old.

Explain the eligibility requirement clearly and prevent them from accessing the platform.

### Screen 08 — Name

Headline:
"What should we call you?"

Include a large, clean name input field.

Supporting text:
"This is how people will see you on Vibelo."

### Screen 09 — Profile Picture

Headline:
"Let's put a face to your name."

Include:
- Large circular photo upload placeholder
- Upload from gallery
- Take a photo
- Photo preview
- Change photo option

Keep the interface simple and welcoming.

### Screen 10 — Language Preferences

Headline:
"Let's speak your language."

Allow multiple language selections using rounded chips.

Include Hindi, English, Punjabi, Marathi, Bengali, Gujarati, Tamil, Telugu and other Indian languages.

### Screen 11 — Interests

Headline:
"What do you love talking about?"

Use selectable interest chips:
- Music
- Movies
- Travel
- Relationships
- Gaming
- Career
- Fitness
- Life
- Technology
- Food
- Everyday conversations

Make this step optional.

### Screen 12 — Profile Complete

Headline:
"You're all set!"

Supporting text:
"Your next great conversation is just a tap away."

Primary button:
"Explore Vibelo"

Use a minimal celebratory illustration.

## 6. Main Application Navigation

Use a persistent bottom navigation bar with four tabs:

1. Discover
2. Chats
3. Calls
4. Profile

Use outline icons for inactive tabs and soft yellow pill-shaped backgrounds for active tabs.

Keep the wallet accessible through a coin balance button in the top-right corner of the main screens.

Do not include creator earnings, creator registration or creator mode in the consumer-facing app.

## 7. Discover and Creator Exploration

### Screen 13 — Discover Homepage

This is the most important screen of the application.

Design a premium, visually engaging creator discovery experience.

Header:
- Vibelo wordmark
- Coin balance with recharge button
- Notification icon

Headline:
"Find your vibe."

Supporting text:
"Good conversations start here."

Include horizontal filter chips:
- For You
- Online
- New
- Popular
- Languages

Display verified creators in a two-column grid with large natural profile photographs.

Each creator card should include:
- Profile photo
- Name and age
- Verified badge
- Online availability
- Languages
- Starting price
- Small chat or call action

Include sections such as:
- Available now
- Recommended for you
- New on Vibelo
- Popular creators

Avoid dating-style swipe cards. Focus on discovering people and initiating conversations.

### Screen 14 — Search Creators

Include:
- Rounded search input
- Recent searches
- Suggested searches
- Creator search results
- Clear search option

### Screen 15 — Filters Bottom Sheet

Include filters for:
- Online availability
- Gender
- Age range
- Language
- Interests
- Communication type
- Price range

Include Reset and Apply Filters buttons.

### Screen 16 — Creator Profile

Design an immersive, premium profile page.

Include:
- Large profile photograph
- Additional photo gallery
- Name and age
- Verified creator badge
- Online or busy status
- Short biography
- Languages spoken
- Interests
- Voice introduction with playback controls
- Available communication services
- Transparent pricing

Primary communication actions:
- Chat
- Voice call
- Video call

Example prices:
- Chat: 5 coins/message
- Voice call: 30 coins/minute
- Video call: 80 coins/minute
- Photo sharing: 20 coins/photo

Use a sticky bottom action area.

Include report and block options in the overflow menu.

### Screen 17 — Creator Photo Gallery

Full-screen photo viewer with swipe navigation, image count and close button.

### Screen 18 — Creator Unavailable

Show the creator's current status, an option to request an availability notification and alternative available creators.

## 8. Chat and Messaging

### Screen 19 — Chats Inbox

Include:
- Search bar
- Creator profile avatars
- Online indicators
- Last message preview
- Message timestamps
- Unread message badges
- All and Unread filters

### Screen 20 — Empty Chats

Headline:
"Every connection starts with hello."

Include an illustration and Explore Creators button.

### Screen 21 — Private Chat

Create a modern, minimal messaging interface.

Header:
- Creator avatar
- Creator name
- Verified badge
- Online status
- Voice call button
- Video call button
- Overflow menu

Chat area:
- Soft yellow outgoing message bubbles
- Neutral cream incoming message bubbles
- Message timestamps
- Delivery and read indicators
- Date separators
- Typing indicators
- Photo messages

Composer:
- Rounded text input
- Photo attachment button
- Send button
- Small transparent pricing indicator

Display the cost per message before sending.

Include a low coin balance state and a recharge action.

### Screen 22 — First Paid Message Confirmation

Create a lightweight bottom sheet explaining message pricing before the user's first paid message.

Include current balance, message cost and confirmation button.

### Screen 23 — Photo Sharing

Include:
- Camera option
- Gallery option
- Photo preview
- Remove or replace photo
- Coin cost
- Send Photo button

Include consent and community safety messaging.

### Screen 24 — Received Photo Viewer

Display the shared photo in a full-screen viewer with sender information, close button and reporting options.

### Screen 25 — Chat Options

Include:
- View creator profile
- Mute notifications
- Clear conversation
- Block creator
- Report creator

## 9. Voice Calling

### Screen 26 — Voice Call Confirmation

Create a bottom sheet showing:
- Creator avatar and name
- Cost per minute
- Current coin balance
- Estimated available calling time
- Start Voice Call button

### Screen 27 — Outgoing Voice Call

Include:
- Large centered creator avatar
- Creator name
- Calling status
- Subtle animated rings
- Cancel call button

### Screen 28 — Active Voice Call

Include:
- Large creator avatar
- Creator name
- Call duration
- Remaining coin balance
- Remaining estimated call time
- Mute microphone
- Speaker toggle
- End call button

Use a clean cream background and large rounded controls.

### Screen 29 — Incoming Call

Include creator information, call type, applicable pricing and clear Accept and Decline buttons.

### Screen 30 — Call Not Answered / Busy

Include a friendly explanation, Retry button and Send Message option.

### Screen 31 — Call Ended Summary

Show:
- Creator information
- Call duration
- Coins spent
- Remaining balance
- Call Again button
- Send Message button
- Optional conversation rating

## 10. Video Calling

### Screen 32 — Camera and Microphone Permission

Explain why camera and microphone access is required.

Include permission button and cancel option.

### Screen 33 — Video Call Confirmation

Show:
- Creator information
- Video call price per minute
- Current balance
- Estimated available calling time
- Camera preview
- Start Video Call button

### Screen 34 — Connecting Video Call

Show creator information and a minimal connecting state.

### Screen 35 — Active Video Call

Create a full-screen video calling experience.

Include:
- Remote video occupying most of the screen
- Small movable local camera preview
- Call duration
- Remaining coin balance
- Microphone toggle
- Camera toggle
- Switch camera
- Speaker control
- End call button
- Report or safety control

Keep overlays minimal and unobtrusive.

### Screen 36 — Low Balance During Call

Display a clear, non-intrusive warning with remaining call time and a recharge option.

Explain that the call will end when the available balance is exhausted.

### Screen 37 — Video Call Ended

Show duration, coins spent, remaining balance and feedback options.

## 11. Wallet and Payments

### Screen 38 — Coin Wallet

Design a premium wallet screen without making it look like a banking dashboard.

Include:
- Large available coin balance
- Recharge button
- Recent transactions
- Purchased coins
- Coins spent
- Transaction history

### Screen 39 — Buy Coins

Create attractive rounded coin package cards.

Use illustrative packages:
- 100 coins — ₹99
- 250 coins — ₹199
- 600 coins — ₹399
- 1,200 coins — ₹699
- 2,500 coins — ₹1,299

Clearly display the actual price and total coins received.

Highlight one package as Popular.

Include secure payment messaging and a purchase button.

### Screen 40 — Purchase Confirmation

Show selected package, total price, applicable charges and total coins.

Use native platform-compliant purchase flows for digital coins.

### Screen 41 — Payment Processing

Minimal loading state with payment processing information.

### Screen 42 — Payment Successful

Show a soft success illustration, coins credited, updated balance and Continue button.

### Screen 43 — Payment Failed

Show a friendly error message, Retry button and Back to Wallet option.

### Screen 44 — Insufficient Balance

Create a reusable bottom sheet showing:
- Required coins
- Available coins
- Shortfall
- Recommended recharge package
- Recharge button
- Cancel option

### Screen 45 — Transaction History

Include filters for:
- All
- Purchases
- Messages
- Voice calls
- Video calls
- Photos
- Refunds

Show transaction amount, date, status and relevant creator information.

### Screen 46 — Transaction Details

Show transaction ID, service type, creator, date, coin amount, payment status and support option.

## 12. Call History

### Screen 47 — Calls Tab

Include:
- Recent voice and video calls
- Creator avatars
- Incoming, outgoing and missed indicators
- Call duration
- Date and time
- Redial button

### Screen 48 — Empty Call History

Headline:
"Someone's waiting to hear your hello."

Include a Discover Creators button.

### Screen 49 — Call Details

Show call information, duration, coins charged and transaction details.

## 13. Notifications

### Screen 50 — Notifications

Group notifications into Today and Earlier.

Include:
- New messages
- Missed calls
- Creator availability
- Wallet updates
- Payment confirmations
- Platform announcements

### Screen 51 — Empty Notifications

Create a minimal empty state.

### Screen 52 — Notification Permission

Explain how notifications help users receive messages and incoming calls.

Include Enable Notifications and Not Now buttons.

## 14. User Profile and Settings

### Screen 53 — My Profile

Include:
- Profile photo
- Name and age
- Edit Profile button
- Coin balance
- Wallet
- Personal preferences
- Notification settings
- Privacy and safety
- Help and support
- Terms and conditions
- Privacy policy
- Logout

Keep the profile organized using clean grouped sections.

### Screen 54 — Edit Profile

Allow users to update:
- Name
- Profile photo
- Gender
- Languages
- Interests
- City

### Screen 55 — Notification Settings

Include toggles for messages, calls, creator availability, promotions and platform updates.

### Screen 56 — Privacy and Safety

Include:
- Profile visibility
- Photo sharing preferences
- Location permissions
- Blocked accounts
- Community guidelines
- Report a problem

### Screen 57 — Blocked Accounts

Show blocked creator profiles and Unblock actions.

### Screen 58 — Account Settings

Include connected Google account, account information, logout and delete account.

### Screen 59 — Logout Confirmation

Use a simple confirmation bottom sheet.

### Screen 60 — Delete Account

Explain account deletion consequences, remaining coin balance implications and confirmation requirements.

## 15. Help, Support and Safety

### Screen 61 — Help Centre

Include searchable FAQs and categories:
- Account
- Payments and coins
- Messages
- Voice and video calls
- Privacy and safety

### Screen 62 — Contact Support

Include issue category, description field, optional attachment and Submit button.

### Screen 63 — Support Tickets

Display submitted support requests and their current status.

### Screen 64 — Report Creator

Include reporting reasons:
- Harassment
- Inappropriate behaviour
- Fake profile
- Scam or fraud
- Inappropriate photos
- Other

Allow an optional description and evidence attachment.

### Screen 65 — Report Submitted

Show confirmation and explain that the moderation team will review the report.

### Screen 66 — Block Confirmation

Explain that blocking prevents further communication.

### Screen 67 — Community Guidelines

Create a readable, well-organized guidelines screen focused on respectful conversations, consent, privacy and user safety.

### Screen 68 — Conversation Feedback

Allow users to rate their conversation and optionally provide feedback.

## 16. System States

Design reusable states for:

- No internet connection
- Server error
- Session expired
- Loading skeletons
- Empty search results
- No creators available
- Permission denied
- App maintenance
- Mandatory app update
- Account suspended
- Service temporarily unavailable
- Microphone or camera unavailable
- Call disconnected
- Message sending failed

## 17. Final Design Requirements

Generate all screens as individual, high-fidelity mobile application designs, not as a single combined presentation image.

Maintain a consistent design system across every screen.

Create reusable components for:
- Primary and secondary buttons
- Input fields
- Creator cards
- Verified badges
- Online indicators
- Coin balance indicators
- Bottom navigation
- Message bubbles
- Call controls
- Filter chips
- Bottom sheets
- Dialogs
- Empty states
- Loading skeletons

Use realistic sample content and fictional creator profiles instead of lorem ipsum.

Prioritize the Discover homepage, Creator Profile, Private Chat, Voice Call, Video Call and Coin Wallet screens.

The overall experience should feel as polished and thoughtfully designed as Bumble, with a unique Vibelo identity.

Do not design a dating matchmaking system, swipe-to-match functionality, creator earnings dashboard or creator application flow.

Vibelo is a consumer-facing paid social companionship platform where users discover verified creators and initiate conversations through transparent, coin-based communication services.