import type { ChatMessage } from "@doky/server/chat";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState, type DragEvent, type SubmitEvent } from "react";
import {
  Bubble,
  BubbleContent,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  Message,
  MessageContent,
  MessageFooter,
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui";
import { cn } from "@/lib/utils";
import { ChatSources } from "./chat-sources";
import { DocumentUploadList, UploadButton, useDocumentUploads } from "./document-upload";

const transport = new DefaultChatTransport<ChatMessage>({
  api: `${import.meta.env.API_PREFIX}/chat`,
});

export function ChatPage() {
  const [input, setInput] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const { messages, sendMessage, status, stop, error } = useChat<ChatMessage>({ transport });
  const { uploads, uploadFiles, dismiss } = useDocumentUploads();

  const isBusy = status === "submitted" || status === "streaming";
  const lastMessage = messages.at(-1);
  const isWaitingForText =
    isBusy && (lastMessage?.role === "user" || (lastMessage && !getText(lastMessage)));

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const text = input.trim();
    if (!text || isBusy) return;
    sendMessage({ text });
    setInput("");
  }

  function handleDragOver(event: DragEvent) {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false);
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setIsDragging(false);
    uploadFiles(event.dataTransfer.files);
  }

  return (
    <main className="bg-emerald-100">
      <div className="mx-auto flex h-screen max-w-2xl flex-col gap-4 p-10">
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error.message}
          </p>
        )}

        <div className="min-h-0 flex-1">
          <MessageScrollerProvider autoScroll>
            <MessageScroller>
              <MessageScrollerViewport>
                <MessageScrollerContent>
                  {messages.map((message) => {
                    const text = getText(message);
                    if (!text) return null;
                    const isUser = message.role === "user";
                    const align = isUser ? "end" : "start";

                    return (
                      <MessageScrollerItem
                        key={message.id}
                        messageId={message.id}
                        scrollAnchor={isUser}
                      >
                        <Message align={align}>
                          <MessageContent>
                            <Bubble align={align} variant={isUser ? "default" : "tinted"}>
                              <BubbleContent>{text}</BubbleContent>
                            </Bubble>
                            {!isUser && (
                              <MessageFooter className="normal-case tracking-normal">
                                <ChatSources message={message} />
                              </MessageFooter>
                            )}
                          </MessageContent>
                        </Message>
                      </MessageScrollerItem>
                    );
                  })}
                  {isWaitingForText && (
                    <MessageScrollerItem messageId="waiting">
                      <Message align="start">
                        <MessageContent>
                          <Bubble align="start" variant="tinted">
                            <BubbleContent className="text-muted-foreground">
                              Reading your documents…
                            </BubbleContent>
                          </Bubble>
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  )}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton />
            </MessageScroller>
          </MessageScrollerProvider>
        </div>

        <form
          className={cn(
            "mb-10 border-2 border-primary bg-secondary p-5 shadow-xl",
            isDragging && "border-dashed bg-emerald-50",
          )}
          onSubmit={handleSubmit}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <DocumentUploadList uploads={uploads} onDismiss={dismiss} />
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <UploadButton onFiles={uploadFiles} />
            </InputGroupAddon>
            <InputGroupInput
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about your documents, or drop PDFs here …"
              aria-label="Prompt"
            />
            <InputGroupAddon align="inline-end">
              {isBusy ? (
                <InputGroupButton onClick={() => stop()}>Stop</InputGroupButton>
              ) : (
                <InputGroupButton type="submit" disabled={!input.trim()}>
                  Send
                </InputGroupButton>
              )}
            </InputGroupAddon>
          </InputGroup>
        </form>
      </div>
    </main>
  );
}

function getText(message: ChatMessage): string {
  return message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");
}
