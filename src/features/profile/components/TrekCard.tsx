import { AppText } from '@/components/AppText';
import { Colors, Spacing, TRAIL_INFO, Typography } from '@/constants';
import type { Trek } from '@/types/types';
import { formatCalendarDate } from '@/utils/formatDate';
import { imageSource } from '@/utils/imageSource';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

type TrekCardProps = {
  trek: Trek;
};

// One in-progress trek row: cover photo, status badge, trail name, length and start date.
export function TrekCard({ trek }: TrekCardProps) {
  const trail = TRAIL_INFO[trek.whichTrail];

  return (
    <View style={styles.card}>
      <Image
        source={imageSource(trek.coverImageLink)}
        style={styles.image}
        contentFit="contain"
        accessibilityLabel={`${trail.name} cover photo`}
      />
      <View style={styles.info}>
        <View style={styles.progressBadge}>
          <AppText style={styles.progressBadgeText}>In Progress</AppText>
        </View>
        <AppText style={styles.trailName}>{trail.name}</AppText>
        <AppText style={styles.details}>
          {trail.miles.toLocaleString('en-US')} mi • Started {formatCalendarDate(trek.startDate)}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: Spacing.s06,
  },
  image: {
    width: 96,
    height: 69,
    borderRadius: Spacing.s02,
  },
  info: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'flex-start',
    //Figma Todo Check
    gap: 6,
  },
  progressBadge: {
    padding: Spacing.s01,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 35,
    backgroundColor: Colors.semantic.G100,
  },
  progressBadgeText: {
    ...Typography.label.l1Reg,
    color: Colors.semantic.G700,
    fontSize: 8,
  },
  trailName: {
    ...Typography.heading.h6,
  },
  details: {
    ...Typography.body.p2Reg,
    color: Colors.neutral.B700,
  },
});
