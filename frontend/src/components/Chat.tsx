import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

const socket: Socket = io("http://localhost:5000");

interface Message {
  username: string;
  text: string;
}

function Chat() {
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  // Join chat
  const joinChat = () => {
    if (username.trim() === "") return;
    setJoined(true);
  };

  // Send message
  const sendMessage = () => {
    if (message.trim() === "") return;

    const messageData: Message = {
      username,
      text: message,
    };

    socket.emit("send_message", messageData);
    setMessage("");
  };

  // Receive messages
  useEffect(() => {
    socket.on("receive_message", (data: Message) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => {
      socket.off("receive_message");
    };
  }, []);

  // Join screen
  if (!joined) {
    return (
      <div style={{ padding: "20px" }}>
        <h1>Join Chat</h1>
        <input
          type="text"
          placeholder="Enter your name"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <button onClick={joinChat}>Join</button>
      </div>
    );
  }

  // Chat screen
  return (
    <div style={{ maxWidth: "600px", margin: "20px auto", padding: "20px" }}>
      <h1>Welcome, {username}</h1>

      {/* Messages */}
      <div
        style={{
          border: "1px solid #ccc",
          padding: "10px",
          height: "400px",
          overflowY: "auto",
          marginBottom: "10px",
          borderRadius: "8px",
        }}
      >
        {messages.map((msg, index) => {
          const isOwnMessage = msg.username === username;

          return (
            <div
              key={index}
              style={{
                display: "flex",
                justifyContent: isOwnMessage
                  ? "flex-end"
                  : "flex-start",
                marginBottom: "10px",
              }}
            >
              <div
                style={{
                  backgroundColor: isOwnMessage
                    ? "#DCF8C6"
                    : "#F1F0F0",
                  padding: "10px 14px",
                  borderRadius: "12px",
                  maxWidth: "70%",
                }}
              >
                {!isOwnMessage && (
                  <strong>{msg.username}</strong>
                )}
                <div>{msg.text}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Input */}
      <div style={{ display: "flex", gap: "10px" }}>
        <input
          type="text"
          placeholder="Type your message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          style={{ flex: 1, padding: "10px" }}
          onKeyDown={(e) => {
            if (e.key === "Enter") sendMessage();
          }}
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

export default Chat;