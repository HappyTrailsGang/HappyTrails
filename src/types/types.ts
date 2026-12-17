// Ari 'ere. I done nicked this from the API repo. Document what changes well, as there may need to be more information that gets exchanged than we originally thought.

export const Trail = {
  PCT: 'PCT',
  AT: 'AT',
} as const;

export type Trail = (typeof Trail)[keyof typeof Trail];
export const trails = Object.values(Trail);

export const SupportedMap = {
  NPS: 'NPS',
} as const;

export type SupportedMap = (typeof SupportedMap)[keyof typeof SupportedMap];
export const supportedMaps = Object.values(SupportedMap);

export const PrivacyLevel = {
  Self: 'self',
  Tramily: 'tramily',
  Friends: 'friends',
  Public: 'public',
} as const;

export type PrivacyLevel = (typeof PrivacyLevel)[keyof typeof PrivacyLevel];
export const privacyLevels = Object.values(PrivacyLevel);

export interface Trek {
  trekID: number;
  trekLocalID?: number;
  userID: number;
  whichTrail: Trail;
  whichStyle: SupportedMap;
  privacy: PrivacyLevel;
  // Adding new fields for frontend use (raise with the API team; assertTrek doesn't validate these yet).
  // Trail name and total miles are NOT stored here; they're derived from whichTrail via TRAIL_INFO.
  startDate: string; // ISO calendar date, e.g. '2025-04-18'
  coverImageLink: string; // same link format as TrekUser.avatarLink (mock://, https://)
}

export interface TrekUser {
  userID: number;
  email: string;
  trailName: string;
  // Adding new fields for frontend use
  blurb: string;
  avatarLink: string;
  bannerLink: string;
  //This last field is VERY temporary. It will be used until we can find counts of these stats from our database
  stats: { posts: number; treks: number; tramilies: number; friends: number };
}

export interface Picture {
  link: string;
  date: string;
  picID: number;
}

export interface Caption {
  text: string;
  picID: number;
}

export interface Post {
  postID: number;
  trekID: number;
  pictures: Array<number>;
}
