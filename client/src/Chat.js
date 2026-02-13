import { useEffect, useState } from "react";
import io from "socket.io-client";
import EmojiPicker from "emoji-picker-react";
import {
  FaPaperPlane,
  FaSmile,
  FaPhoneAlt,
  FaVideo,
  FaImage,
  FaTimes
} from "react-icons/fa";

const socket = io("http://localhost:5000");

function Chat() {
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);

  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [showEmoji, setShowEmoji] = useState(false);

  /* ------------------ STYLES ------------------ */
  const styles = {
    app: {
      width: "360px",
      height: "600px",
      margin: "20px auto",
      border: "1px solid #ccc",
      display: "flex",
      flexDirection: "column",
      fontFamily: "Arial",
      position: "relative"
    },
    header: {
      background: "#075E54",
      color: "#fff",
      padding: "10px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center"
    },
    headerIcons: { display: "flex", gap: "15px", cursor: "pointer" },
    chatBox: {
      flex: 1,
      background: "#ece5dd",
      padding: "10px",
      display: "flex",
      flexDirection: "column",
      overflowY: "auto"
    },
    message: {
      padding: "8px 12px",
      borderRadius: "10px",
      marginBottom: "8px",
      maxWidth: "75%",
      boxShadow: "0 1px 1px rgba(0,0,0,0.2)"
    },
    username: {
      fontSize: "12px",
      fontWeight: "bold",
      color: "#075E54",
      marginBottom: "2px"
    },
    image: { width: "150px", borderRadius: "10px" },
    inputBox: {
      display: "flex",
      alignItems: "center",
      padding: "8px",
      gap: "10px",
      borderTop: "1px solid #ccc"
    },
    input: {
      flex: 1,
      padding: "8px",
      borderRadius: "20px",
      border: "1px solid #ccc"
    },
    emojiBox: {
      position: "absolute",
      bottom: "70px",
      left: "50%",
      transform: "translateX(-50%)",
      background: "#fff",
      border: "1px solid #ccc",
      zIndex: 10
    },
    emojiHeader: {
      display: "flex",
      justifyContent: "space-between",
      padding: "5px",
      background: "#eee"
    },
    join: {
      height: "100vh",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      gap: "10px"
    },
    joinInput: { padding: "10px", width: "200px" },
    joinBtn: {
      padding: "10px 20px",
      background: "#075E54",
      color: "#fff",
      border: "none",
      cursor: "pointer"
    }
  };

  /* ------------------ SOCKET LISTENER ------------------ */
  useEffect(() => {
    socket.on("receive_message", (msg) => {
      setChat((prev) => [
        ...prev,
        {
          self: msg.user === username,
          user: msg.user,
          type: msg.type || "text",
          text: msg.text,
          image: msg.image
        }
      ]);
    });

    return () => socket.off("receive_message");
  }, [username]);

  /* ------------------ FUNCTIONS ------------------ */

  const sendMessage = () => {
    if (!message.trim()) return;

    const data = {
      user: username,
      type: "text",
      text: message
    };

    socket.emit("send_message", data);
    setChat((prev) => [...prev, { ...data, self: true, user: "You" }]);
    setMessage("");
  };

  const sendImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const data = {
        user: username,
        type: "image",
        image: reader.result
      };

      socket.emit("send_message", data);
      setChat((prev) => [...prev, { ...data, self: true, user: "You" }]);
    };

    reader.readAsDataURL(file);
  };

  const leaveChat = () => {
    socket.disconnect();
    setJoined(false);
    setUsername("");
    setChat([]);
    setMessage("");
  };

  /* ------------------ JOIN SCREEN ------------------ */
  if (!joined) {
    return (
      <div style={styles.join}>
        <h2>Enter your name</h2>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Your name"
          style={styles.joinInput}
        />
        <button
          style={styles.joinBtn}
          onClick={() => {
            if (username.trim()) {
              socket.emit("join_user", username);
              setJoined(true);
            }
          }}
        >
          Join Chat
        </button>
      </div>
    );
  }

  /* ------------------ CHAT UI ------------------ */
  return (
    <div style={styles.app}>
      {/* HEADER */}
      <div style={styles.header}>
        <div>💬 WhatsChat</div>
        <div style={styles.headerIcons}>
          <FaPhoneAlt />
          <FaVideo />
          <FaTimes onClick={leaveChat} />
        </div>
      </div>

      {/* CHAT AREA */}
      <div style={styles.chatBox}>
        {chat.map((c, i) => (
          <div
            key={i}
            style={{
              ...styles.message,
              alignSelf: c.self ? "flex-end" : "flex-start",
              background: c.self ? "#dcf8c6" : "#fff"
            }}
          >
            {!c.self && <div style={styles.username}>{c.user}</div>}
            {c.type === "text" && c.text}
            {c.type === "image" && (
              <img src={c.image} alt="img" style={styles.image} />
            )}
          </div>
        ))}
      </div>

      {/* EMOJI PICKER */}
      {showEmoji && (
        <div style={styles.emojiBox}>
          <div style={styles.emojiHeader}>
            <span>Emojis</span>
            <FaTimes onClick={() => setShowEmoji(false)} />
          </div>
          <EmojiPicker onEmojiClick={(e) => setMessage(p => p + e.emoji)} />
        </div>
      )}

      {/* INPUT */}
      <div style={styles.inputBox}>
        <FaSmile onClick={() => setShowEmoji(!showEmoji)} />
        <label>
          <FaImage />
          <input type="file" hidden onChange={sendImage} />
        </label>
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message"
          style={styles.input}
        />
        <FaPaperPlane onClick={sendMessage} />
      </div>
    </div>
  );
}

export default Chat;
