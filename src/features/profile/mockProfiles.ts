import type { Trek, TrekUser } from '@/types/types';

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

// In-progress treks for each mock profile. Dora has none, to preview the empty state.
export const mockCurrentTreks: Record<keyof typeof mockProfiles, Trek[]> = {
  sam: [
    {
      trekID: 101,
      userID: sam.userID,
      whichTrail: 'AT',
      whichStyle: 'NPS',
      privacy: 'public',
      startDate: '2025-03-02',
      coverImageLink: 'mock://caradhras',
    },
  ],
  dora: [],
  nimrod: [
    {
      trekID: 301,
      userID: nimrod.userID,
      whichTrail: 'PCT',
      whichStyle: 'NPS',
      privacy: 'public',
      startDate: '2025-04-18',
      coverImageLink: 'mock://caradhras',
    },
    {
      trekID: 302,
      userID: nimrod.userID,
      whichTrail: 'AT',
      whichStyle: 'NPS',
      privacy: 'friends',
      startDate: '2025-06-01',
      coverImageLink: 'mock://wabbitseason',
    },
  ],
};
