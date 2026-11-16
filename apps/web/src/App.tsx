import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { useChat } from "@ai-sdk/react";
import { DirectChatTransport, ToolLoopAgent } from "ai";
import { useEffect, useState, type SubmitEvent } from "react";
import { trpcClient } from "@/lib/trpc-client";
import {
  Bubble,
  BubbleContent,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  Message,
  MessageContent,
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui";

const ollama = createOpenAICompatible({
  name: "ollama",
  baseURL: "http://localhost:11434/v1",
});

const transport = new DirectChatTransport({
  agent: new ToolLoopAgent({ model: ollama("llama3.2:latest") }),
});

export function App() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, stop, error } = useChat({ transport });

  const isBusy = status === "submitted" || status === "streaming";
  
  useEffect(() => {
    trpcClient.health.check.query().catch(() => {});
  }, []);

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const text = input.trim();
    if (!text || isBusy) return;
    sendMessage({ text });
    setInput("");
  }

  return (
      <main className="bg-emerald-100">
        <div className="p-10 mx-auto flex h-screen max-w-2xl flex-col gap-4">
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
                      const isUser = message.role === "user";
                      const align = isUser ? "end" : "start";
                      const text = message.parts
                        .map((part) => (part.type === "text" ? part.text : ""))
                        .join("");
    
                      return (
                        <MessageScrollerItem
                          key={message.id}
                          messageId={message.id}
                          scrollAnchor={isUser}
                        >
                          <Message align={align}>
                            <MessageContent>
                              <Bubble
                                align={align}
                                variant={isUser ? "default" : "tinted"}
                              >
                                <BubbleContent>{text}</BubbleContent>
                              </Bubble>
                            </MessageContent>
                          </Message>
                        </MessageScrollerItem>
                      );
                    })}
                  </MessageScrollerContent>
                </MessageScrollerViewport>
                <MessageScrollerButton />
              </MessageScroller>
            </MessageScrollerProvider>
          </div>

          <form className="p-5 mb-10 shadow-xl bg-secondary border-primary border-2" onSubmit={handleSubmit}>
        <InputGroup>
          <InputGroupInput
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Talk to me about your health ..."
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
