/**
 * Picks one of a person's open tabs to save the running timer. Tabs meet on a
 * BroadcastChannel and the lowest id wins.
 *
 * Only a "hello" is answered, and the answer is a "ping", which nobody answers.
 * Answering a hello with a hello made two tabs talk forever, and four tabs
 * freeze the browser.
 */
export function joinTabElection(name: string, onChange: (leader: boolean) => void): () => void {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const tabs = new Set([id]);
  const channel = new BroadcastChannel(name);
  let closed = false;
  // Posting on a closed channel throws, and the page runs on for a moment after pagehide.
  const send = (type: "hello" | "ping" | "bye") => {
    if (closed) return;
    try {
      channel.postMessage({ type, id });
    } catch {
      // closed underneath us
    }
  };
  const elect = () => {
    if (!closed) onChange([...tabs].sort()[0] === id);
  };
  channel.onmessage = (ev: MessageEvent) => {
    const msg = ev.data as { type?: string; id?: string } | null;
    if (typeof msg?.id !== "string") return;
    if (msg.type === "hello") send("ping");
    if (msg.type === "bye") tabs.delete(msg.id);
    else if (tabs.has(msg.id)) return;
    else tabs.add(msg.id);
    elect();
  };
  send("hello");
  const ping = setInterval(() => send("ping"), 5000);
  const first = setTimeout(elect, 600);
  return () => {
    if (closed) return;
    send("bye");
    closed = true;
    clearInterval(ping);
    clearTimeout(first);
    channel.close();
  };
}
