import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { fonts } from '@/constants/fonts';

export default function Index() {
  return (
    <View style={styles.container}>
      <AppText>Edit src/app/index.tsx to edit this screen.</AppText>
      <Link href="/profile" style={styles.link}>
        Go to Profile
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  link: {
    fontFamily: fonts.regular,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
