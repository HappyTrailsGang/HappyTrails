import type { Profile } from './types';

// Sample profiles for previewing the profile screen until real data is wired up.

export const sam: Profile = {
  trailName: 'samwiseTheBrave',
  blurb: 'Wanderer * Dreamer * Gardener',
  avatar: require('../../../assets/images/goofsandgaffes/sam.jpg'),
  banner: require('../../../assets/images/goofsandgaffes/caradhras.jpg'),
  stats: { posts: 12, treks: 5, tramilies: 3, friends: 8 },
};

export const dora: Profile = {
  trailName: 'backpack',
  blurb: '¡Hola! Soy Dora!',
  avatar: require('../../../assets/images/goofsandgaffes/dora.png'),
  banner: require('../../../assets/images/goofsandgaffes/doraback.jpg'),
  stats: { posts: 0, treks: 1, tramilies: 0, friends: 1 },
};

export const nimrod: Profile = {
  trailName: 'Nimrod',
  blurb: 'Huh-uh-uh-uh-uh...',
  avatar: require('../../../assets/images/goofsandgaffes/Elmer_fudd.jpg'),
  banner: require('../../../assets/images/goofsandgaffes/wabbitseason.jpg'),
  stats: { posts: 56, treks: 12, tramilies: 0, friends: 0 },
};

export const mockProfiles = { sam, dora, nimrod };
