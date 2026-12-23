import { ErrorScreen } from "@/components/errors/ErrorScreen";

export default function SheetNotFound() {
  return (
    <ErrorScreen
      variant="inline"
      code="404"
      title="List not found"
      body="This question list doesn't exist."
      actions={[
        { label: "All lists", href: "/practice/sheets", primary: true },
        { label: "Go to Arena", href: "/home" },
      ]}
    />
  );
}
