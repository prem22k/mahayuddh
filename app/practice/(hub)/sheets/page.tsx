import type { Metadata } from "next";
import { SheetsTab } from "@/components/practice/SheetsTab";

export const metadata: Metadata = { title: "Question lists | Mahayuddh" };

export default function PracticeSheetsPage() {
  return <SheetsTab />;
}
