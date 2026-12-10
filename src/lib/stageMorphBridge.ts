/**
 * Lightweight 60fps bridge between the 2D Stage Competition card in 02. CREDIBILITY
 * and the fixed 3D Canvas in Hero3DScene, avoiding React state re-renders on scroll.
 */
export interface StageCardViewportMetrics {
  /** Normalized horizontal center in viewport [0..1] */
  normX: number;
  /** Normalized vertical center in viewport [0..1] */
  normY: number;
  /** Normalized height relative to viewport height */
  normHeight: number;
}

export const stageMorphBridge: {
  /** 0 = normal 3D presence, 1 = morphed into 2D card */
  morphAmount: number;
  cardMetrics: StageCardViewportMetrics | null;
  /** Timestamp (performance.now()) when Home 3D showcase animation was triggered */
  homeShowcaseStartTime: number | null;
} = {
  morphAmount: 0,
  cardMetrics: null,
  homeShowcaseStartTime: null,
};
