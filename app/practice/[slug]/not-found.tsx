import { ErrorScreen } from "@/components/errors/ErrorScreen";

export default function ProblemNotFound() {
  return (
    <ErrorScreen
      variant="inline"
      code="404"
      title="Question not found"
      body="We don't have this question, or the link has a typo."
      actions={[
        { label: "See all questions", href: "/practice", primary: true },
        { label: "Go to Arena", href: "/home" },
      ]}
    />
  );
}
