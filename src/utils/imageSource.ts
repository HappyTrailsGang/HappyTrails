import type { ImageSourcePropType } from 'react-native';

// Metro resolves require() at build time, so it only accepts string literals —
// require(someVariable) won't bundle. Bundled images therefore live in this
// static table, and data refers to them by a "mock://<key>" link instead.
const MOCK_PREFIX = 'mock://';

const mockImages = {
  sam: require('../../assets/images/goofsandgaffes/sam.jpg'),
  caradhras: require('../../assets/images/goofsandgaffes/caradhras.jpg'),
  dora: require('../../assets/images/goofsandgaffes/dora.png'),
  doraback: require('../../assets/images/goofsandgaffes/doraback.jpg'),
  elmerFudd: require('../../assets/images/goofsandgaffes/Elmer_fudd.jpg'),
  wabbitseason: require('../../assets/images/goofsandgaffes/wabbitseason.jpg'),
} satisfies Record<string, ImageSourcePropType>;

/**
 * Turn a stored image link into something an <Image source={...}> accepts.
 * - "mock://<key>" -> the bundled asset from the table above
 * - anything else (https://..., file://...) -> { uri: link }
 */
export function imageSource(link: string): ImageSourcePropType {
  if (link.startsWith(MOCK_PREFIX)) {
    const key = link.slice(MOCK_PREFIX.length) as keyof typeof mockImages;
    const asset = mockImages[key];
    if (asset) return asset;
    console.warn(`imageSource: unknown mock image "${key}"`);
  }
  return { uri: link };
}
