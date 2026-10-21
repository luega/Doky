import { useEffect, useState } from "react";

export function App() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/greeting")
      .then((response) => response.json())
      .then((data: { message: string }) => setMessage(data.message));
  }, []);

  return (
    <main
      style={{
        display: "grid",
        placeItems: "center",
        minHeight: "100vh",
        fontFamily: "system-ui, sans-serif",
        fontSize: "3rem",
      }}
    >
      {message}
    </main>
  );
}
