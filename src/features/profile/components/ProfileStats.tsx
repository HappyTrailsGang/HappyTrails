import { AppText } from '@/components/AppText';
import { Colors, Fonts, Spacing } from '@/constants';
import { StyleSheet, View } from 'react-native';
import type { ProfileStatCounts } from '../types';

export function ProfileStats({ posts, treks, tramilies, friends }: ProfileStatCounts) {
  const stats = [
    { label: 'Posts', value: posts },
    { label: 'Treks', value: treks },
    { label: 'Tramilies', value: tramilies },
    { label: 'Friends', value: friends },
  ];

  return (
    <View style={styles.container}>
      {stats.map((stat, index) => (
        <View key={stat.label} style={styles.statContainer}>
          {index > 0 && <View style={styles.divider} />}

          <AppText style={styles.value}>{stat.value}</AppText>
          <AppText style={styles.label}>{stat.label}</AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.s10,
  },
  statContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    color: Colors.neutral.B800,
  },
  label: {
    fontFamily: Fonts.regular,
    color: Colors.neutral.B600,
  },
  divider: {
    position: 'absolute',
    left: 0,
    width: 1,
    height: 34,
    backgroundColor: Colors.neutral.W400,
  },
});
