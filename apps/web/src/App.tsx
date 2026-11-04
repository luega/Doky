import {
  Bubble,
  BubbleContent,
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
  return (
    <main className="grid min-h-screen place-items-center">
      <Button size="lg">{message}</Button>
    </main>
  );
}
