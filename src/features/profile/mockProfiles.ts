import type { TrekUser } from '@/types/types';

// Sample profiles for previewing the profile screen until real data is wired up.

export const sam: TrekUser = {
  email: 'sample@example.edu',
  userID: 1,
  trailName: 'samwiseTheBrave',
  blurb: 'Wanderer * Dreamer * Gardener',
  avatarLink: 'mock://sam',
  bannerLink: 'mock://caradhras',
  stats: { posts: 12, treks: 5, tramilies: 3, friends: 8 },
};

export const dora: TrekUser = {
  email: 'sample@example.edu',
  userID: 2,
  trailName: 'backpack',
  blurb: '¡Hola! Soy Dora!',
  avatarLink: 'mock://dora',
  bannerLink: 'mock://doraback',
  stats: { posts: 0, treks: 1, tramilies: 0, friends: 1 },
};

export const nimrod: TrekUser = {
  email: 'sample@example.edu',
  userID: 3,
  trailName: 'Nimrod',
  blurb: 'Huh-uh-uh-uh-uh...',
  avatarLink: 'mock://elmerFudd',
  bannerLink: 'mock://wabbitseason',
  stats: { posts: 56, treks: 12, tramilies: 0, friends: 0 },
};

export const mockProfiles = { sam, dora, nimrod };
