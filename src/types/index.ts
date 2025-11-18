export enum Language {
  ENGLISH = "ENGLISH",
  TURKISH = "TURKISH",
  SPANISH = "SPANISH",
  FRENCH = "FRENCH",
  GERMAN = "GERMAN",
  ITALIAN = "ITALIAN",
  PORTUGUESE = "PORTUGUESE",
  RUSSIAN = "RUSSIAN",
  CHINESE = "CHINESE",
  JAPANESE = "JAPANESE",
  KOREAN = "KOREAN",
  ARABIC = "ARABIC",
  HINDI = "HINDI",
  URDU = "URDU",
  SWAHILI = "SWAHILI",
  HUNGARIAN = "HUNGARIAN",
  POLISH = "POLISH",
  DUTCH = "DUTCH",
  GREEK = "GREEK",
  CZECH = "CZECH",
  ROMANIAN = "ROMANIAN",
  BULGARIAN = "BULGARIAN",
  CROATIAN = "CROATIAN",
  SERBIAN = "SERBIAN",
  NORWEGIAN = "NORWEGIAN",
  DANISH = "DANISH",
  SWEDISH = "SWEDISH",
  FINNISH = "FINNISH",
  ICELANDIC = "ICELANDIC",
  HEBREW = "HEBREW",
  THAI = "THAI",
  VIETNAMESE = "VIETNAMESE",
  INDONESIAN = "INDONESIAN",
  MALAY = "MALAY",
  FILIPINO = "FILIPINO",
  SLOVAK = "SLOVAK",
  UKRAINIAN = "UKRAINIAN",
  ESTONIAN = "ESTONIAN",
  LATVIAN = "LATVIAN",
  LITHUANIAN = "LITHUANIAN",
}

export enum Proficiency {
  BEGINNER = "BEGINNER",
  ELEMENTARY = "ELEMENTARY",
  INTERMEDIATE = "INTERMEDIATE",
  ADVANCED = "ADVANCED",
  NATIVE = "NATIVE",
}

export enum Nationality {
  TURKEY = "TURKEY",
  USA = "USA",
  UK = "UK",
  GERMANY = "GERMANY",
  FRANCE = "FRANCE",
  ITALY = "ITALY",
  SPAIN = "SPAIN",
  CANADA = "CANADA",
  RUSSIA = "RUSSIA",
  CHINA = "CHINA",
  JAPAN = "JAPAN",
  SOUTH_KOREA = "SOUTH_KOREA",
  INDIA = "INDIA",
  PAKISTAN = "PAKISTAN",
  BRAZIL = "BRAZIL",
  ARGENTINA = "ARGENTINA",
  MEXICO = "MEXICO",
  AUSTRALIA = "AUSTRALIA",
  SAUDI_ARABIA = "SAUDI_ARABIA",
  UAE = "UAE",
  EGYPT = "EGYPT",
  MOROCCO = "MOROCCO",
  TUNISIA = "TUNISIA",
  NIGERIA = "NIGERIA",
  KENYA = "KENYA",
  SOUTH_AFRICA = "SOUTH_AFRICA",
  TANZANIA = "TANZANIA",
  POLAND = "POLAND",
  NETHERLANDS = "NETHERLANDS",
  BELGIUM = "BELGIUM",
  SWITZERLAND = "SWITZERLAND",
  AUSTRIA = "AUSTRIA",
  SWEDEN = "SWEDEN",
  NORWAY = "NORWAY",
  DENMARK = "DENMARK",
  FINLAND = "FINLAND",
  HUNGARY = "HUNGARY",
  OTHER = "OTHER",
}

export interface User {
  id: number;
  email: string;
  displayName: string;
  knownLanguages: Language[];
  knownLanguageProficiencies?: Record<Language, Proficiency>;
  learningLanguages: Language[];
  proficiency: Proficiency;
  age?: number;
  nationality?: Nationality;
  profilePhotoUrl?: string;
  bio?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  displayName: string;
  password: string;
  knownLanguages: Language[];
  learningLanguages: Language[];
  proficiency: Proficiency;
  nationality?: Nationality;
  age?: number;
}

export interface JwtResponse {
  tokenType: string;
  accessToken: string;
  expiresAtEpochSeconds: number;
}

export interface Conversation {
  id: number;
  participantId: number;
  participantName: string;
  participantProfilePhotoUrl?: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
}

export interface CreateConversationRequest {
  participantId: number;
}

export interface Message {
  id: number;
  conversationId: number;
  senderId: number;
  text: string;
  createdAt: string;
}

export interface SendMessageRequest {
  conversationId: number;
  text: string;
}

export interface Match {
  matchId: number | null;
  otherUserId: number;
  otherDisplayName: string;
  otherProfilePhotoUrl?: string;
  lastMessagePreview?: string;
  matchedAt: string | null;
}

export interface LikeRequest {
  targetUserId: number;
}

export interface PassRequest {
  targetUserId: number;
}

export interface DiscoveryParams {
  limit?: number;
  known?: Language[];
  learning?: Language[];
  minLevel?: Proficiency;
  maxLevel?: Proficiency;
}
