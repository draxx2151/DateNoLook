import p1 from "../assets/portraits/p1.jpg";
import p2 from "../assets/portraits/p2.jpg";
import p3 from "../assets/portraits/p3.jpg";
import p4 from "../assets/portraits/p4.jpg";
import p5 from "../assets/portraits/p5.jpg";
import p6 from "../assets/portraits/p6.jpg";
import p7 from "../assets/portraits/p7.jpg";
import p8 from "../assets/portraits/p8.jpg";

import v1 from "../assets/veiled/v1.jpg";
import v2 from "../assets/veiled/v2.jpg";
import v3 from "../assets/veiled/v3.jpg";
import v4 from "../assets/veiled/v4.jpg";
import v5 from "../assets/veiled/v5.jpg";
import v6 from "../assets/veiled/v6.jpg";
import v7 from "../assets/veiled/v7.jpg";
import v8 from "../assets/veiled/v8.jpg";

const standardPortraits: Record<number, string> = {
  1: p1,
  2: p2,
  3: p3,
  4: p4,
  5: p5,
  6: p6,
  7: p7,
  8: p8,
};

const veiledPortraits: Record<number, string> = {
  1: v1,
  2: v2,
  3: v3,
  4: v4,
  5: v5,
  6: v6,
  7: v7,
  8: v8,
};

export function resolvePortraitAsset(
  portraitIndex: number,
  kind: "standard" | "anonymous"
): string {
  const safeIndex = ((portraitIndex - 1) % 8 + 8) % 8 + 1;
  return kind === "standard"
    ? standardPortraits[safeIndex]
    : veiledPortraits[safeIndex];
}
