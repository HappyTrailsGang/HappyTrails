import type { Profile } from './types';

// Sample profiles for previewing the profile screen until real data is wired up.

export const yunggaffer: Profile = {
  trailName: 'yunggaffer',
  blurb: 'Wanderer * Dreamer * Trailblazer',
  avatar: require('../../../assets/images/goofsandgaffes/sam.jpg'),
  banner: require('../../../assets/images/goofsandgaffes/caradhras.jpg'),
  stats: { posts: 12, treks: 5, tramilies: 3, friends: 8 },
};

export const newbie: Profile = {
  trailName: 'fresh_boots',
  blurb: 'Just getting started',
  avatar: require('../../../assets/images/goofsandgaffes/sam.jpg'),
  banner: require('../../../assets/images/goofsandgaffes/caradhras.jpg'),
  stats: { posts: 0, treks: 0, tramilies: 0, friends: 1 },
};

export const mockProfiles = { yunggaffer, newbie };
