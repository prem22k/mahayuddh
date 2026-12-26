// CI checks types before a build has written next-env.d.ts, which normally brings these in.
/// <reference types="next/image-types/global" />
import Image, { type StaticImageData } from "next/image";
import accenture from "./logos/accenture.svg";
import amazon from "./logos/amazon.svg";
import capgemini from "./logos/capgemini.svg";
import cognizant from "./logos/cognizant.svg";
import deloitte from "./logos/deloitte.svg";
import flipkart from "./logos/flipkart.webp";
import infosys from "./logos/infosys.svg";
import microsoft from "./logos/microsoft.svg";
import tcs from "./logos/tcs.svg";
import wipro from "./logos/wipro.svg";
import zoho from "./logos/zoho.svg";

/**
 * From Wikimedia Commons, where all are marked public domain and trademarked:
 * never recolour or redraw one. The svg files are cut to their edges and sized to
 * cover the same area, so a long word and a round mark look equally big.
 */
const LOGOS: Record<string, StaticImageData> = {
  accenture, amazon, capgemini, cognizant, deloitte, infosys, microsoft, tcs, wipro, zoho,
  flipkart: { ...flipkart, width: 98, height: 26 },
};

export function CompanyLogo({ slug, name, scale = 1 }: { slug: string; name: string; scale?: number }) {
  const { src, width, height } = LOGOS[slug];
  return <Image src={src} alt={name} width={Math.round(width * scale)} height={Math.round(height * scale)} unoptimized />;
}
