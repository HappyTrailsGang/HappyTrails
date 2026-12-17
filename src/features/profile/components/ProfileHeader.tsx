import { AppText } from '@/components/AppText';
import { Colors, Fonts, Spacing } from '@/constants';
import type { TrekUser } from '@/types/types';
import { imageSource } from '@/utils/imageSource';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CURVE_HEIGHT, HeaderCurve } from './HeaderCurve';

const BANNER_HEIGHT = 240;
const AVATAR_SIZE = 120;

// Puts the avatar's centre (and the curve's peak) CURVE_HEIGHT above the banner's
// bottom edge, so the whole curve sits on the image rather than on the page below.
const AVATAR_OFFSET = CURVE_HEIGHT + AVATAR_SIZE / 2;

type ProfileHeaderProps = Pick<TrekUser, 'avatarLink' | 'bannerLink'>;

export function ProfileHeader({ avatarLink, bannerLink }: ProfileHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <Image
        source={imageSource(bannerLink)}
        style={styles.banner}
        contentFit="cover"
        accessibilityLabel="Profile banner"
      />

      {/* Offset by the top inset so the logo clears the status bar / notch / Dynamic Island */}
      <View style={[styles.logoGroup, { top: insets.top + Spacing.s02 }]}>
        <Image
          source={require('@/assets/images/goofsandgaffes/trail.svg')}
          style={styles.logo}
          contentFit="contain"
        />
        <AppText style={styles.logoText}>HappyTrails</AppText>
      </View>

      <View style={styles.avatarSection}>
        {/* Starts at the avatar's vertical center, so the curve's peak passes through it */}
        <View style={styles.curveContainer}>
          <HeaderCurve />
          <View style={styles.whiteFill} />
        </View>

        <Image
          source={imageSource(avatarLink)}
          style={styles.avatar}
          contentFit="cover"
          accessibilityLabel="Profile picture"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingBottom: 9,
  },
  banner: {
    width: '100%',
    height: BANNER_HEIGHT,
  },
  logoGroup: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: Spacing.s01,
  },
  logoText: {
    fontSize: 28,
    fontFamily: Fonts.bold,
    color: Colors.neutral.W900,
    marginTop: -Spacing.s03,
  },
  logo: {
    width: 24,
    height: 24,
  },
  avatarSection: {
    width: '100%',
    alignItems: 'center',
    marginTop: -AVATAR_OFFSET,
  },
  curveContainer: {
    position: 'absolute',
    top: AVATAR_SIZE / 2,
    left: 0,
    right: 0,
    bottom: 0,
  },
  whiteFill: {
    flex: 1,
    backgroundColor: Colors.neutral.W900,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    borderWidth: 2,
    borderColor: Colors.neutral.W900,
  },
});
