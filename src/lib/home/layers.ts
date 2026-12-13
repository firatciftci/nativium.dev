import frames from "./layers/frames.json" with { type: "json" };

const images = import.meta.glob<string>("./layers/*.webp", {
  query: "?url",
  import: "default",
  eager: true,
});

const PLATFORMS = {
  ios: {
    name: "iOS",
    radius: 55,
    views: {
      body: "UIScrollView",
      li: "UIView",
      strong: "CALayer",
      header: "UIView",
      input: "UITextField",
      button: "UIView",
    },
  },
  android: {
    name: "Android",
    radius: 36,
    views: {
      body: "ScrollView",
      li: "ViewGroup",
      strong: "ViewGroup",
      header: "ViewGroup",
      input: "EditText",
      button: "ViewGroup",
    },
  },
} as const;

const LAYERS = [
  ["body", "status"],
  ["li", "rows"],
  ["strong", "text"],
  ["header", null],
  ["input", "controls"],
  ["button", "action"],
] as const;

export type Platform = keyof typeof PLATFORMS;

export const platforms = Object.entries(PLATFORMS).map(([id, { name }]) => ({
  id: id as Platform,
  name,
}));

export function screen(platform: Platform) {
  const { radius, views } = PLATFORMS[platform];
  const { width, height, frames: boxes } = frames[platform];
  return {
    width,
    height,
    radius,
    layers: LAYERS.map(([tag, image]) => ({
      tag,
      view: views[tag],
      image:
        image == null
          ? null
          : (images[`./layers/${platform}-${image}.webp`] ?? null),
      boxes: boxes[tag],
    })),
  };
}
