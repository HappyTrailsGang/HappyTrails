import { AppText } from '@/components/AppText';
import { Colors, Fonts, Spacing } from '@/constants';
import type { TrekUser } from '@/types/types';
import { imageSource } from '@/utils/imageSource';
import { Image as ExpoImage } from 'expo-image';
import { Image, StyleSheet, View } from 'react-native';
import HeaderCurve, { CURVE_HEIGHT } from './HeaderCurve';

const BANNER_HEIGHT = 240;
const AVATAR_SIZE = 120;

// Puts the avatar's centre (and the curve's peak) CURVE_HEIGHT above the banner's
// bottom edge, so the whole curve sits on the image rather than on the page below.
const AVATAR_OFFSET = CURVE_HEIGHT + AVATAR_SIZE / 2;

type ProfileHeaderProps = Pick<TrekUser, 'avatarLink' | 'bannerLink'>;

export default function ProfileHeader({ avatarLink, bannerLink }: ProfileHeaderProps) {
  return (
    <View style={styles.container}>
      <Image source={imageSource(bannerLink)} style={styles.banner} />

      <View style={styles.logoGroup}>
        <ExpoImage
          source={require('../../../../assets/images/goofsandgaffes/trail.svg')}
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

        <Image source={imageSource(avatarLink)} style={styles.avatar} />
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
    resizeMode: 'cover',
  },
  logoGroup: {
    position: 'absolute',
    top: Spacing.s10,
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
    resizeMode: 'cover',
  },
});
