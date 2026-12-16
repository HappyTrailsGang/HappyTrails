import { Colors, Spacing } from '@/constants';
import { StyleSheet, View } from 'react-native';
import CurrentTreksDisplay from './components/CurrentTreksDisplay';
import ProfileDetails from './components/ProfileDetails';
import ProfileHeader from './components/ProfileHeader';
import SubjectHeader from './components/SubjectHeader';
import type { Profile } from './types';

type ProfileScreenProps = {
  profile: Profile;
};

export default function ProfileScreen({ profile }: ProfileScreenProps) {
  return (
    <View style={styles.container}>
      <ProfileHeader avatar={profile.avatar} banner={profile.banner} />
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
