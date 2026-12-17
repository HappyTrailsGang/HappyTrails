import type { Trail } from '@/types/types';

// Display info that belongs to the trail itself, not to any one trek, so the API
// only needs to send `whichTrail`. Mileage is the official full-length figure and
// shifts slightly year to year with reroutes.
export const TRAIL_INFO = {
  PCT: { name: 'Pacific Crest Trail', miles: 2650 },
  AT: { name: 'Appalachian Trail', miles: 2197 },
} as const satisfies Record<Trail, { name: string; miles: number }>;
