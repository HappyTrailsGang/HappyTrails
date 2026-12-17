import { Colors, Spacing } from '@/constants';
import type { Trek, TrekUser } from '@/types/types';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CurrentTreksDisplay } from './components/CurrentTreksDisplay';
import { ProfileDetails } from './components/ProfileDetails';
import { ProfileHeader } from './components/ProfileHeader';
import { SubjectHeader } from './components/SubjectHeader';

type ProfileScreenProps = {
  profile: TrekUser;
  currentTreks: Trek[];
};

export function ProfileScreen({ profile, currentTreks }: ProfileScreenProps) {
  const insets = useSafeAreaInsets();

  // TODO: navigate to the edit-profile screen once it exists
  function handleEditPress() {
    alert('Edit profile button pressed');
  }

  // TODO: open the share sheet (react-native Share API)
  function handleSharePress() {
    alert('Share profile button pressed');
  }

  // TODO: status bar should be light over the banner, dark once scrolled past it
  // TODO: switch to FlatList (header as ListHeaderComponent) once Recent Posts is real data
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom }]}
    >
      <ProfileHeader avatarLink={profile.avatarLink} bannerLink={profile.bannerLink} />
      <View style={styles.body}>
        <ProfileDetails
          trailName={profile.trailName}
          blurb={profile.blurb}
          stats={profile.stats}
          onEditPress={handleEditPress}
          onSharePress={handleSharePress}
        />
        <CurrentTreksDisplay treks={currentTreks} />
        {/* TODO: linkTo the posts screen once it's designed */}
        <SubjectHeader title="Recent Posts" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral.W900,
  },
  content: {
    flexGrow: 1,
  },
  body: {
    gap: Spacing.s05,
    paddingHorizontal: Spacing.s04,
  },
});
