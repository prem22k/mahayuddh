import { ArtifactNotFound } from "@/components/recap/ArtifactNotFound";

export default function ProofNotFound() {
  return (
    <ArtifactNotFound
      heading="Result not found"
      body="This link doesn't point to a result. Check it, or ask whoever shared it for a new one."
    />
  );
}
