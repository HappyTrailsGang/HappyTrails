import { AppText } from '@/components/AppText';
import { Colors, Shadows, Spacing, Typography } from '@/constants';
import type { Trek } from '@/types/types';
import { StyleSheet, View } from 'react-native';
import { SubjectHeader } from './SubjectHeader';
import { TrekCard } from './TrekCard';

type CurrentTreksDisplayProps = {
  treks: Trek[];
};

export function CurrentTreksDisplay({ treks }: CurrentTreksDisplayProps) {
  return (
    <View style={styles.section}>
      {/* TODO: linkTo the treks screen once it's designed */}
      <SubjectHeader title="Current Treks" />
      <View style={styles.trekContainer}>
        {treks.length > 0 ? (
          treks.map((trek) => <TrekCard key={trek.trekID} trek={trek} />)
        ) : (
          <AppText style={styles.emptyText}>No treks in progress</AppText>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.s02,
  },
  trekContainer: {
    width: '100%',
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
  emptyText: {
    ...Typography.body.p2Reg,
    color: Colors.neutral.B400,
  },
});
