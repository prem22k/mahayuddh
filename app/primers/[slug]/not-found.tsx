import { ErrorScreen } from "@/components/errors/ErrorScreen";

export default function PrimerNotFound() {
  return (
    <ErrorScreen
      variant="inline"
      code="404"
      title="Primer not found"
      body="This lesson doesn't exist or may have been moved."
      actions={[
        { label: "All 23 patterns", href: "/learn/patterns", primary: true },
        { label: "Browse problems", href: "/practice" },
      ]}
    />
  );
}
