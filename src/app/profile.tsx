import { mockCurrentTreks, mockProfiles } from '@/features/profile/mockProfiles';
import { ProfileScreen } from '@/features/profile/ProfileScreen';

// Swap to 'sam' or 'dora' to preview another profile ('dora' shows the empty Current Treks state).
const PREVIEW_PROFILE: keyof typeof mockProfiles = 'sam';

export default function Profile() {
  return (
    <ProfileScreen
      profile={mockProfiles[PREVIEW_PROFILE]}
      currentTreks={mockCurrentTreks[PREVIEW_PROFILE]}
    />
  );
}
