import { useEffect, useState } from "react";
import {
  Bubble,
  BubbleContent,
  Button,
  Message,
  MessageContent,
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui";

export function App() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/greeting")
      .then((response) => response.json())
      .then((data: { message: string }) => setMessage(data.message));
  }, []);

  return (
    <main className="grid min-h-screen place-items-center">
      <Button size="lg">{message}</Button>
    </main>
  );
}
