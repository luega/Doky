import { useEffect, useState } from "react";

export function App() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/greeting")
      .then((response) => response.json())
      .then((data: { message: string }) => setMessage(data.message));
  }, []);

  return (
    <main className="grid min-h-screen place-items-center font-sans text-5xl">
      {message}
    </main>
  );
}
