import { VT323 } from "next/font/google";

export const pixelFont = VT323({ subsets: ["latin"], weight: "400" });

/** Chunky stepped corners for boxes. */
export const notched =
  "[clip-path:polygon(0_8px,4px_8px,4px_4px,8px_4px,8px_0,calc(100%-8px)_0,calc(100%-8px)_4px,calc(100%-4px)_4px,calc(100%-4px)_8px,100%_8px,100%_calc(100%-8px),calc(100%-4px)_calc(100%-8px),calc(100%-4px)_calc(100%-4px),calc(100%-8px)_calc(100%-4px),calc(100%-8px)_100%,8px_100%,8px_calc(100%-4px),4px_calc(100%-4px),4px_calc(100%-8px),0_calc(100%-8px))]";
