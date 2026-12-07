import { AppText } from '@/components/AppText';
import { fonts } from '@/constants/fonts';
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
    paddingVertical: 40,
  },
  statContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: 16,
    fontFamily: fonts.bold,
    color: '#27364B',
  },
  label: {
    fontFamily: fonts.regular,
    color: '#4B5668',
  },
  divider: {
    position: 'absolute',
    left: 0,
    width: 1,
    height: 34,
    backgroundColor: '#DCE0E6',
  },
});
