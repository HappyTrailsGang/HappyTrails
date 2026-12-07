import { mockProfiles } from '../features/profile/mockProfiles';
import ProfileScreen from '../features/profile/ProfileScreen';

export default function Profile() {
  // Swap in a different mock (e.g. mockProfiles.newbie) to preview another profile.
  return <ProfileScreen profile={mockProfiles.yunggaffer} />;
}
