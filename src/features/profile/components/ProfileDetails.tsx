import { AppText } from '@/components/AppText';
import { Colors, Fonts, Spacing, Typography } from '@/constants';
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
      <View style={{ alignItems: 'center', gap: Spacing.s02 }}>
        <AppText style={styles.trailName}>{trailName}</AppText>
        <AppText style={styles.summaryBlurb}>{blurb}</AppText>
      </View>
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
    paddingBottom: Spacing.s06,
    paddingTop: 0,
    paddingHorizontal: Spacing.s10,
    alignItems: 'center',
    gap: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral.W400,
  },
  trailName: {
    ...Typography.heading.h3,
    marginBottom: Spacing.s02,
  },
  summaryBlurb: {
    ...Typography.body.p2Reg,
    fontSize: 12,
    color: Colors.neutral.B700,
    // TODO(figma): 20 is off the Spacing scale (s05 = 16, s06 = 24)
    marginBottom: 20,
  },
  buttonHolder: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    // TODO(figma): 20 is off the Spacing scale (s05 = 16, s06 = 24)
    gap: 20,
  },
  button: {
    flex: 1,
    backgroundColor: Colors.neutral.W100,
    borderWidth: 1,
    borderColor: Colors.neutral.W400,
    borderRadius: 12,
    paddingVertical: Spacing.s02,
    alignItems: 'center',
  },
  label: {
    color: Colors.neutral.B900,
    fontSize: 12,
    fontFamily: Fonts.semibold,
  },
});
