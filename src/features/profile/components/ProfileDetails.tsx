import { AppText } from '@/components/AppText';
import { fonts } from '@/constants/fonts';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Profile } from '../types';
import { ProfileStats } from './ProfileStats';

type ProfileDetailsProps = Pick<Profile, 'trailName' | 'blurb' | 'stats'>;

export default function ProfileDetails({ trailName, blurb, stats }: ProfileDetailsProps) {
  function onEdit() {
    alert('Edit profile button pressed');
  }

  function onShare() {
    alert('Share profile button pressed');
  }
  return (
    <View style={styles.container}>
      <AppText style={styles.trailName}>{trailName}</AppText>
      <AppText style={styles.summaryBlurb}>{blurb}</AppText>
      <View style={styles.buttonHolder}>
        <Pressable style={styles.button} onPress={onEdit} accessibilityRole="button">
          <AppText style={styles.label}>Edit Profile</AppText>
        </Pressable>
        <Pressable style={styles.button} onPress={onShare} accessibilityRole="button">
          <AppText style={styles.label}>Share Profile</AppText>
        </Pressable>
      </View>
      <ProfileStats {...stats} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E1E8F0',
  },
  trailName: {
    fontSize: 24,
    fontFamily: fonts.bold,
    marginBottom: 10,
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
  },
  summaryBlurb: {
    fontSize: 12,
    fontFamily: fonts.regular,
    marginBottom: 20,
  },
  buttonHolder: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    gap: 20,
  },
  button: {
    flex: 1,
    backgroundColor: '#FAFBFF',
    borderWidth: 1,
    borderColor: '#E1E8F0',
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  label: {
    color: '#000000',
    fontSize: 12,
    fontFamily: fonts.semibold,
  },
});
