import { StyleSheet, View } from 'react-native';
import ProfileDetails from './components/ProfileDetails';
import ProfileHeader from './components/ProfileHeader';
import type { Profile } from './types';

type ProfileScreenProps = {
  profile: Profile;
};

export default function ProfileScreen({ profile }: ProfileScreenProps) {
  return (
    <View style={styles.container}>
      <ProfileHeader avatar={profile.avatar} banner={profile.banner} />
      <ProfileDetails trailName={profile.trailName} blurb={profile.blurb} stats={profile.stats} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    backgroundColor: '#fff',
  },
});
