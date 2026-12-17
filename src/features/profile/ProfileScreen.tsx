import { Colors, Spacing } from '@/constants';
import type { TrekUser } from '@/types/types';
import { StyleSheet, View } from 'react-native';
import CurrentTreksDisplay from './components/CurrentTreksDisplay';
import ProfileDetails from './components/ProfileDetails';
import ProfileHeader from './components/ProfileHeader';
import SubjectHeader from './components/SubjectHeader';

type ProfileScreenProps = {
  profile: TrekUser;
};

export default function ProfileScreen({ profile }: ProfileScreenProps) {
  return (
    <View style={styles.container}>
      <ProfileHeader avatarLink={profile.avatarLink} bannerLink={profile.bannerLink} />
      <View style={styles.scrollContainer}>
        <ProfileDetails trailName={profile.trailName} blurb={profile.blurb} stats={profile.stats} />
        <CurrentTreksDisplay />
        <SubjectHeader title="Recent Posts" linkTo="./" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    backgroundColor: Colors.neutral.W900,
  },
  scrollContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    gap: 20,
    paddingHorizontal: Spacing.s04,
  },
});
