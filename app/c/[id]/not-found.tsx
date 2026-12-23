import { ErrorScreen } from "@/components/errors/ErrorScreen";

export default function ChallengeNotFound() {
  return (
    <ErrorScreen
      variant="inline"
      code="404"
      title="Challenge not found"
      body="This link points to no challenge. It may have been withdrawn."
      actions={[
        { label: "Go to Arena", href: "/", primary: true },
        { label: "Browse questions", href: "/practice" },
      ]}
    />
  );
}
