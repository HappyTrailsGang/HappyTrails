import { AppText } from '@/components/AppText';
import { Colors, Fonts, Spacing, Typography } from '@/constants';
import type { TrekUser } from '@/types/types';
import { Pressable, StyleSheet, View } from 'react-native';
import { ProfileStats } from './ProfileStats';

type ProfileDetailsProps = Pick<TrekUser, 'trailName' | 'blurb' | 'stats'> & {
  onEditPress: () => void;
  onSharePress: () => void;
};

export function ProfileDetails({
  trailName,
  blurb,
  stats,
  onEditPress,
  onSharePress,
}: ProfileDetailsProps) {
  return (
    <View style={styles.container}>
      <View style={{ alignItems: 'center', gap: Spacing.s02 }}>
        <AppText style={styles.trailName}>{trailName}</AppText>
        <AppText style={styles.summaryBlurb}>{blurb}</AppText>
      </View>
      <View style={styles.buttonHolder}>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          onPress={onEditPress}
          accessibilityRole="button"
        >
          <AppText style={styles.label}>Edit Profile</AppText>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          onPress={onSharePress}
          accessibilityRole="button"
        >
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
    gap: Spacing.s05,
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
    marginBottom: Spacing.s05,
  },
  buttonHolder: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    gap: Spacing.s05,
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
  buttonPressed: {
    backgroundColor: Colors.neutral.W300,
  },
  label: {
    color: Colors.neutral.B900,
    fontSize: 12,
    fontFamily: Fonts.semibold,
  },
});
