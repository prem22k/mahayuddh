/** The browser refused to copy a link, so here it is to copy by hand. */
export function CopyFailed({ url }: { url: string }) {
  return (
    <p role="alert" className="text-sm leading-5 text-text-secondary">
      Couldn&apos;t copy it. This is the link: <span className="select-all break-all text-text-primary">{url}</span>
    </p>
  );
}
