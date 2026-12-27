import { ArtifactNotFound } from "@/components/recap/ArtifactNotFound";

export default function SharedYearNotFound() {
  return (
    <ArtifactNotFound
      heading="Notebook not found"
      body="This link doesn't point to anyone's year. Check it, or ask whoever shared it for a new one."
    />
  );
}
