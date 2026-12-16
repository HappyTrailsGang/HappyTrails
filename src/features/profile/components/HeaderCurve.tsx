import { Colors } from '@/constants';
import Svg, { Path } from 'react-native-svg';

export const CURVE_HEIGHT = 56;

export default function HeaderCurve() {
  return (
    <Svg width="100%" height={CURVE_HEIGHT} viewBox="0 0 390 56" preserveAspectRatio="none">
      <Path
        d="M195 0C276.461 0 349.475 11.5419 383.389 26.3223C384.294 26.5709 385.142 26.9575 385.909 27.458C385.939 27.4722 385.97 27.4858 386 27.5H385.975C388.4 29.1122 390 31.8689 390 35V56H0V35C0 31.8689 1.59954 29.1122 4.02539 27.5H4C4.02989 27.486 4.05988 27.472 4.08984 27.458C4.85708 26.9575 5.70496 26.571 6.61035 26.3223C40.5237 11.5417 113.538 2.88205e-06 195 0Z"
        fill={Colors.neutral.W900}
      />
    </Svg>
  );
}
