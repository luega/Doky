import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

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
