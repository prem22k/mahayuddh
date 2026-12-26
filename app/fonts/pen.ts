import localFont from "next/font/local";

/** The handwriting in the notebook. Only the rewind's pages load it. */
export const pen = localFont({ src: "./literata-italic-latin.woff2", weight: "400 600", style: "italic", variable: "--font-pen", display: "swap" });
