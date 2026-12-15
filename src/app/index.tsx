import { AppText } from '@/components/AppText';
import { Colors, Fonts, Typography } from '@/constants';
import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

export default function Index() {
  return (
    <View style={styles.container}>
      <AppText style={Typography.heading.h3}>Edit src/app/index.tsx to edit this screen.</AppText>
      <Link href="/profile" style={styles.link}>
        Go to Profile
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  link: {
    fontFamily: Fonts.regular,
    color: Colors.primary[900],
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
