/** Where the camera stands, how the building is turned and what state it is in. */
export type Pose = {
  yaw?: number;
  pitch?: number;
  /** Zoom, as a power of e: 0 shows the whole building, about 4.3 stands in a window. */
  zoom?: number;
  /** Point of the building to look at, in logo units from the middle of its foot. */
  at?: [x: number, y: number, z: number];
  /** Moves the building right (+) or up (+) on screen, as a share of half the screen. */
  shift?: [x: number, y: number];
  /** 0 to 1 each. */
  night?: number;
  wire?: number;
  burst?: number;
  shade?: number;
  run?: number;
  /** A render: the camera goes through that window until the picture fills the screen. */
  window?: string;
  sky: string;
  /** Changes for upright screens. */
  tall?: Partial<Omit<Pose, "tall" | "window" | "sky">>;
};

export const SKY = {
  vermilion: "#ef4f2a",
  marigold: "#f2a81d",
  petrol: "#14707a",
  rose: "#eda593",
  night: "#15163d",
  sand: "#eadcc4",
  ink: "#17100c",
} as const;

/** Text colour that stays readable on a sky. */
export function inkOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2 ? "#21100a" : "#fbeed6";
}
