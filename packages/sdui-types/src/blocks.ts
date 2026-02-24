import type { SduiAction } from './actions';

export interface BannerBlock {
  type: 'banner';
  id: string;
  props: {
    title: string;
    subtitle?: string;
    backgroundColor: string;
    textColor?: string;
    emoji?: string;
    action?: SduiAction;
  };
}

export interface TipCardBlock {
  type: 'tip_card';
  id: string;
  props: {
    icon: string;
    title: string;
    body: string;
    action?: SduiAction;
  };
}

export interface PromoCardBlock {
  type: 'promo_card';
  id: string;
  props: {
    title: string;
    subtitle?: string;
    badgeText?: string;
    badgeColor?: string;
    action?: SduiAction;
  };
}

export interface SpacerBlock {
  type: 'spacer';
  id: string;
  props: {
    height: number;
  };
}

export type SduiBlock = BannerBlock | TipCardBlock | PromoCardBlock | SpacerBlock;
