export type CreatorStatus = 'online' | 'on_call' | 'offline';

export type CreatorRates = {
  chatCoins: number;
  voiceCoinsPerMin: number;
  videoCoinsPerMin: number;
  photoCoins: number;
};

export type DiscoverCreator = {
  id: string;
  firstName: string;
  fullName: string;
  age: number;
  isVerified: boolean;
  status: CreatorStatus;
  languages: string[];
  interests: string[];
  bio: string;
  voiceIntroDuration: string;
  photos: string[];
  rates: CreatorRates;
  quickAction: 'chat' | 'call';
  section: 'available' | 'recommended';
  isNew?: boolean;
  isPopular?: boolean;
};

export type ChatBubbleItem = {
  id: string;
  sender: 'creator' | 'user';
  text?: string;
  photoUri?: string;
  timeLabel: string;
  read?: boolean;
};

const ANANYA_PHOTO_1 =
  'https://lh3.googleusercontent.com/aida/ALJJyrDhQ6wbYZX8TIa6WrL4Gic566prtBZ9RGylIhW61FRyrehXN2UtX1rR4wVAlVDzxONUNNnnKb09azNw5WxJj9_PtJXULm4I8mMpGEUfZ3dStAckpDd2V5oz_iiSZMxsNbkNjkYZ-PvjLNLocdrF-n8WewhFBcDRf4cdLfViLWmEzUqTS0HUhzrqI02jKomM3gcbsLwunJGiVxKjZhuLju508EUmnX8GPl7vGIA8_95G9dTW0drHOtKmwA';
const ANANYA_PHOTO_2 =
  'https://lh3.googleusercontent.com/aida/ALJJyrCt4x2pySOp-l_BpyNPY0mWFNNCAdRCwuOQYsJ6AAz1BpQ-jSbIFIaynKsZN9Mz4nUP19w1_3FWv2qNtrOUVyQLBByVAfEBVy2zWyjH1SwM6124T8kn0NzrBbAVban9fvxtnmGo_cIHw_eggAhu9X0hL3sL0X392JFZOQo05LhwazMhqeGy6xHS59-upIO8RFkeWoIbjI2hBMJYJFF_RQdhG5je-da854TAAJSqurXA_nultguAlFRn6mY';
const ANANYA_PHOTO_3 =
  'https://lh3.googleusercontent.com/aida/ALJJyrD255jRgqTXXazuJBCnmsR6uYe5TkQeQRR5M6Tad_Lapht2UMWQhBwrFRUkTMxGbjl-7SPWgoe52_AcSQaFQVp-kK1HuDz2SG1EUzKbUemfdzywbhyHn6v21o7dvhvUHDQ4_3G_egf6G6IhcUsYzCeRfAsphK8gw8hvaLdWEfWtEz8lNvleYXG5Jj2AHS2DwoclJ3HjIbjnu2n2Iz8ayIJSp2GEnaAZTOVXb3e_2yaRec8C24R6GinSnuk';
const AARAV_PHOTO =
  'https://lh3.googleusercontent.com/aida/ALJJyrC4hDBm-OE7mB4Xt6vXZgBNIO101KOotKvhYuy68BBvl6gplDzcREfv4EkmaDhLG817z6MuUHESeNdV-DrWiAo978Fz2Qnab_1VpHD6PGpgcwbWO9Z1NgCAgK-TQcUfRW-VogFaKOAU8sgP0YAioPWgFqKgrFpaPndTpJfb4TB3-RxmvY23V6FcKLW9W2ye6kvs8ChuWXwguGs6B78fkytQUV6ZXlvO72ZI0YQpL-lFeVE9WOii0iH7';
const MEERA_PHOTO =
  'https://lh3.googleusercontent.com/aida/ALJJyrAI6enX3eoWbR4yB7pJQGWWLFVNvu42TvsBFBOgnjWC44xE9rEyciL7cuhTN1iwosg7S7hN0O636Get-CQXr2vgjKzIK4YP65aU9CPKRwL5YaZQumspAqU9AnHhN94OpTRSkp85CT24qTaCcph5tVy8N7lU_gdSOhpYI0wE6f2jHHNV8Cli6Ez93UZO4SRNn_kjwn8UUGT8scN6KibeFMMDJ4shJU_zIzVmz-rIoegcUlIzsLQgi_w';
const KABIR_PHOTO =
  'https://lh3.googleusercontent.com/aida/ALJJyrARLrx6nauBKRxN3lnROqN59kNt2tJG9ai0SJJkqIn32T5mwB8d7QVYsedIKk8-l1dmCkBXLaDgYBDX5AoPf3cRxlOAjMa5tHiDeu3NEd0g2TMqtPV1Mk2U-c5JJl0LY6fakQLNUZyxDbTgRmB4SvOjUCJ6D5LI5nWnpEQwPHrlC2sN5KuL5SaHms6FmOUSWMx5s2r-EjaPC8c5Ap_Xg2IYp-_rOLxbCqNpG1UAkeaMxWYZzrMXFZQ';
export const CHAT_CAFE_PHOTO =
  'https://lh3.googleusercontent.com/aida/ALJJyrDXGfTMbnr6mbg4qTGCrb5Eh1pfG584AON60Eo5OTJoEhpr6JhLuAX0DuRdCLWF4CaFw0pYGXMB784VOlxrFSHysXc5PfbfEl9N_vQmn917YDeex7LR34wiyd2CxHTTRk9TnsPNiny1NWEBKwD8K2D-n2UEc_8Lrq-Bax46sZrrbg2u2Kwwoy0_LN0gK_oNgqxmwMpyn5L64qr4HiAmTSoiIr0EnDEO5rGemexO0m4ZQ5m5gfpoxMZ3GJX2Ag';
export const LOCAL_CAMERA_PREVIEW_URI =
  'https://lh3.googleusercontent.com/aida/ALJJyrAUerL_1iUEEDugOvMwLYslUdWfIHvBLZVC_YhWns26X9LDcPG6IfzGLBOFg-OO-cTipZ8ZrTID-fH5ng5KlD5QT1THqdbl4BPHTKyqz7HDT1vw0QSClubW8mienDPQwizHJjFu_TbqxMypHBxNlwer6QfXCTmfIWW3rI9xGPhEZm0KZ8d3cIPf45bPHxwDhhVdZ-Vddyk0R5BWjtsLglEfkIJfUC2LRLKZiTl_TfGdkrpAc7myMTQkq34';

export const MOCK_CREATORS: DiscoverCreator[] = [
  {
    id: 'creator-ananya',
    firstName: 'Ananya',
    fullName: 'Ananya Sharma',
    age: 26,
    isVerified: true,
    status: 'online',
    languages: ['Hindi', 'English', 'Marathi'],
    interests: ['Music', 'Travel', 'Movies', 'Career', 'Everyday conversations'],
    bio: 'Product designer by day, chai enthusiast and indie music nerd by evening. Always up for thoughtful chats about life, travel stories, or your favourite comfort movies.',
    voiceIntroDuration: '0:28',
    photos: [ANANYA_PHOTO_1, ANANYA_PHOTO_2, ANANYA_PHOTO_3],
    rates: {
      chatCoins: 5,
      voiceCoinsPerMin: 30,
      videoCoinsPerMin: 80,
      photoCoins: 20,
    },
    quickAction: 'chat',
    section: 'available',
    isPopular: true,
  },
  {
    id: 'creator-aarav',
    firstName: 'Aarav',
    fullName: 'Aarav Mehta',
    age: 27,
    isVerified: true,
    status: 'online',
    languages: ['Hindi', 'English'],
    interests: ['Career', 'Technology', 'Fitness', 'Music'],
    bio: 'Startup builder and marathon runner in Bengaluru. Love talking about books, late-night playlists, and figuring out life in your twenties.',
    voiceIntroDuration: '0:22',
    photos: [AARAV_PHOTO, ANANYA_PHOTO_2, ANANYA_PHOTO_3],
    rates: {
      chatCoins: 5,
      voiceCoinsPerMin: 30,
      videoCoinsPerMin: 75,
      photoCoins: 20,
    },
    quickAction: 'call',
    section: 'available',
    isNew: true,
  },
  {
    id: 'creator-meera',
    firstName: 'Meera',
    fullName: 'Meera Nair',
    age: 25,
    isVerified: true,
    status: 'online',
    languages: ['Tamil', 'English'],
    interests: ['Movies', 'Food', 'Travel', 'Everyday conversations'],
    bio: 'Architect and filter-coffee loyalist from Chennai. Always ready for deep conversations on cinema, weekend getaways, and great South Indian food.',
    voiceIntroDuration: '0:31',
    photos: [MEERA_PHOTO, ANANYA_PHOTO_2, ANANYA_PHOTO_3],
    rates: {
      chatCoins: 5,
      voiceCoinsPerMin: 35,
      videoCoinsPerMin: 80,
      photoCoins: 20,
    },
    quickAction: 'chat',
    section: 'recommended',
    isNew: true,
    isPopular: true,
  },
  {
    id: 'creator-kabir',
    firstName: 'Kabir',
    fullName: 'Kabir Verma',
    age: 29,
    isVerified: true,
    status: 'on_call',
    languages: ['Punjabi', 'Hindi'],
    interests: ['Music', 'Travel', 'Relationships', 'Life'],
    bio: 'Radio host and acoustic guitarist from Chandigarh. Easygoing listener who enjoys genuine conversations and sharing travel stories.',
    voiceIntroDuration: '0:25',
    photos: [KABIR_PHOTO, AARAV_PHOTO, ANANYA_PHOTO_3],
    rates: {
      chatCoins: 8,
      voiceCoinsPerMin: 40,
      videoCoinsPerMin: 90,
      photoCoins: 25,
    },
    quickAction: 'chat',
    section: 'recommended',
    isPopular: true,
  },
];

export const INITIAL_CHAT_MESSAGES: Record<string, ChatBubbleItem[]> = {
  'creator-ananya': [
    {
      id: 'm1',
      sender: 'creator',
      text: "Hey! Glad you stopped by. How's your evening going so far?",
      timeLabel: '7:42 PM',
    },
    {
      id: 'm2',
      sender: 'user',
      text: 'Pretty good! Finally wrapped up work and grabbed a coffee. Loved your voice intro about indie music.',
      timeLabel: '7:44 PM',
      read: true,
    },
    {
      id: 'm3',
      sender: 'creator',
      photoUri: CHAT_CAFE_PHOTO,
      text: 'Same here! Just sketching at my favourite corner spot in Bandra.',
      timeLabel: '7:46 PM',
    },
  ],
};

export function findMockCreator(id?: string, fallbackName?: string): DiscoverCreator {
  const match = MOCK_CREATORS.find(item => item.id === id);
  if (match) return match;
  if (fallbackName) {
    const byName = MOCK_CREATORS.find(
      item =>
        item.fullName.toLowerCase() === fallbackName.toLowerCase() ||
        item.firstName.toLowerCase() === fallbackName.toLowerCase(),
    );
    if (byName) return byName;
  }
  return MOCK_CREATORS[0];
}
