import { AppText } from '@/components/AppText';
import { Colors, Shadows, Spacing, Typography } from '@/constants';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { SubjectHeader } from './SubjectHeader';

export function CurrentTreksDisplay() {
  return (
    <View style={{ gap: Spacing.s02 }}>
      {/* TODO: linkTo the treks screen once it's designed */}
      <SubjectHeader title="Current Treks" />
      <View style={styles.trekContainer}>
        <View style={styles.currentTrekCard}>
          <Image
            source={require('@/assets/images/goofsandgaffes/caradhras.jpg')}
            style={styles.image}
            contentFit="contain"
          />
          <View style={styles.currentTrekInfo}>
            <View style={styles.progressBadge}>
              <AppText style={styles.progressBadgeText}>In Progress</AppText>
            </View>
            <AppText style={styles.microheader}>Pacific Crest Trail</AppText>
            <AppText style={styles.traildeets}>2,650 mi • Started April 18, 2025</AppText>
          </View>
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  trekContainer: {
    width: '100%',
    display: 'flex',
    padding: Spacing.s03,
    gap: Spacing.s02,
    //TODO: Figma Check, this is listed as 10 in the design spec
    alignSelf: 'stretch',
    borderRadius: Spacing.s03,
    borderWidth: 1,
    borderColor: Colors.neutral.W400,
    backgroundColor: Colors.neutral.W900,
    ...Shadows.medium,
  },
  textContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  microheader: {
    ...Typography.heading.h6,
  },
  link: {
    ...Typography.body.p2Reg,
    color: Colors.primary[700],
  },
  image: {
    width: 96,
    height: 69,
    borderRadius: Spacing.s02,
  },
  currentTrekCard: {
    display: 'flex',
    flexDirection: 'row',
    gap: Spacing.s06,
  },
  currentTrekInfo: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'flex-start',
    //Figma Todo Check-- six is not a real number in our system!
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
  traildeets: {
    ...Typography.body.p2Reg,
    color: Colors.neutral.B700,
  },
});
