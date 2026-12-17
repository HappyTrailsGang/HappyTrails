import { AppText } from '@/components/AppText';
import { Colors, Typography } from '@/constants';
import { Href, Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

type SubjectHeaderProps = {
  title: string;
  // Omit until the target screen exists; "View All" then renders as plain text.
  linkTo?: Href;
};

export function SubjectHeader({ title, linkTo }: SubjectHeaderProps) {
  return (
    <View style={styles.textContainer}>
      <AppText style={styles.microheader}>{title}</AppText>
      {linkTo ? (
        <Link href={linkTo} style={styles.link}>
          {'View All >'}
        </Link>
      ) : (
        <AppText style={styles.link}>{'View All >'}</AppText>
      )}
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
