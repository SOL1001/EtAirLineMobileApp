export {colors} from './colors';
export {spacing, radius} from './spacing';
export {typography} from './typography';
export {fonts} from './fonts';

import {colors} from './colors';
import {spacing, radius} from './spacing';
import {typography} from './typography';
import {fonts} from './fonts';

export const theme = {colors, spacing, radius, typography, fonts} as const;
