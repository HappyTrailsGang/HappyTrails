import { AppText } from '@/components/AppText';
import { Colors, Typography } from '@/constants';
import { Link, RelativePathString } from 'expo-router';
import { StyleSheet, View } from 'react-native';

type SubjectHeaderProps = {
  title: string;
  linkTo: RelativePathString;
};

export default function SubjectHeader({ title, linkTo }: SubjectHeaderProps) {
  return (
    <View style={styles.textContainer}>
      <AppText style={styles.microheader}>{title}</AppText>
      {/* TODO: point to the treks screen once it's designed */}
      <Link href={linkTo} style={styles.link}>
        {'View All >'}
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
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
});
