import type { ImageSourcePropType } from 'react-native';

export type ProfileStatCounts = {
  posts: number;
  treks: number;
  tramilies: number;
  friends: number;
};

export type Profile = {
  trailName: string;
  blurb: string;
  // ImageSourcePropType accepts both local assets (require('...')) and remote images ({ uri: 'https://...' }).
  avatar: ImageSourcePropType;
  banner: ImageSourcePropType;
  stats: ProfileStatCounts;
};
