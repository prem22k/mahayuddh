/** The squad code in what someone typed or pasted: the code alone, or the link or message it came in. */
export function inviteCodeIn(text: string): string {
  return (text.match(/\/join\/([A-Za-z0-9]{8})/)?.[1] ?? text).toUpperCase();
}
