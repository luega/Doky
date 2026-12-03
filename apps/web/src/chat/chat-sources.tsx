import type { ChatMessage, ChatSource } from "@doky/server/chat";

const uploadDateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

export function ChatSources({ message }: { message: ChatMessage }) {
  const sources = getSourcesByDocumentPage(message);
  if (sources.length === 0) return null;

  return (
    <section aria-label="Sources" className="text-xs text-muted-foreground">
      <h3 className="font-semibold uppercase tracking-widest">Sources</h3>
      <ul className="mt-1 flex flex-col gap-0.5">
        {sources.map((source) => (
          <li key={`${source.documentId}#${source.pageNumber}`}>
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              {source.title}
            </a>
            , page {source.pageNumber} · uploaded on{" "}
            {uploadDateFormat.format(new Date(source.uploadedAt))}
          </li>
        ))}
      </ul>
    </section>
  );
}

function getSourcesByDocumentPage(message: ChatMessage): ChatSource[] {
  const sources = new Map<string, ChatSource>();
  for (const part of message.parts) {
    if (part.type !== "data-source") continue;
    const key = `${part.data.documentId}#${part.data.pageNumber}`;
    if (!sources.has(key)) sources.set(key, part.data);
  }
  return [...sources.values()];
}
