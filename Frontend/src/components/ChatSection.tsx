import { useEffect, useRef, useState } from "react";
import { useMessage } from "../store/messageStore";

interface ChatSectionProps {
    userId: string;     // logged-in user (sender)
    receiverId: string; // user you are chatting with
}

const FILE_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000";

const isImage = (name: string) => /\.(png|jpe?g|gif|webp)$/i.test(name);

// ---- date helpers (WhatsApp-style separators) ----
const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

const isSameDay = (a: string, b: string) =>
    startOfDay(new Date(a)) === startOfDay(new Date(b));

const getDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    const diffDays = Math.round(
        (startOfDay(new Date()) - startOfDay(date)) / 86400000
    );

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return date.toLocaleDateString([], { weekday: "long" });
    return date.toLocaleDateString([], { day: "numeric", month: "long", year: "numeric" });
};

const ChatSection = ({ userId, receiverId }: ChatSectionProps) => {
    const { message, getMessage, sendMessage } = useMessage();

    const [text, setText] = useState("");
    const [file, setFile] = useState<File | null>(null);
    const [isSending, setIsSending] = useState(false);

    const bottomRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // load the conversation whenever the chat partner changes
    useEffect(() => {
        if (!userId || !receiverId) return;
        getMessage(userId, receiverId);
    }, [userId, receiverId]);

    // keep the newest message in view
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [message]);

    const handleSend = async () => {
        if (isSending || (!text.trim() && !file)) return;

        const formData = new FormData();
        formData.append("receiver_id", receiverId); // must match what the controller reads
        if (text.trim()) formData.append("text", text.trim());
        if (file) formData.append("file", file);    // must match upload.single("file")

        setIsSending(true);
        await sendMessage(userId, formData);
        setIsSending(false);

        setText("");
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <section className="flex h-full flex-col bg-white">
            {/* messages */}
            <div className="flex-1 overflow-y-auto p-4">
                {/* {isLoading && <p className="text-center text-sm text-gray-500">Loading messages…</p>}

                {!isLoading && messages.length === 0 && (
                    <p className="text-center text-sm text-gray-500">
                        No messages yet. Say hello below.
                    </p>
                )} */}

                {message.map((m, i) => {
                    const mine = String(m.sender_id) === String(userId);
                    const showDate =
                        i === 0 || !isSameDay(message[i - 1].created_at, m.created_at);

                    return (
                        <div key={m.sender_id}>
                            {showDate && (
                                <div className="sticky top-1 z-10 my-3 flex justify-center">
                                    <span className="rounded-full bg-gray-200 px-3 py-1 text-xs text-gray-600">
                                        {getDateLabel(m.created_at)}
                                    </span>
                                </div>
                            )}

                            <div className={`mb-2 flex ${mine ? "justify-end" : "justify-start"}`}>
                                <div
                                    className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                                        mine
                                            ? "rounded-br-sm bg-blue-600 text-white"
                                            : "rounded-bl-sm bg-gray-100 text-gray-900"
                                    }`}
                                >
                                    {m.file &&
                                        (isImage(m.file) ? (
                                            <img
                                                src={`${FILE_BASE_URL}/images/${encodeURIComponent(m.file)}`}
                                                alt="attachment"
                                                className="mb-1 max-h-60 rounded-lg"
                                            />
                                        ) : (
                                            <a
                                                href={`${FILE_BASE_URL}/images/${encodeURIComponent(m.file)}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mb-1 block underline"
                                            >
                                                {m.file}
                                            </a>
                                        ))}

                                    {m.text && <p className="whitespace-pre-wrap break-words">{m.text}</p>}

                                    <span
                                        className={`mt-1 block text-right text-[11px] ${
                                            mine ? "text-blue-100" : "text-gray-500"
                                        }`}
                                    >
                                        {new Date(m.created_at).toLocaleTimeString([], {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })}
                                        {mine && (m.is_read ? " · Read" : " · Sent")}
                                    </span>
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={bottomRef} />
            </div>

            {/* selected file preview */}
            {file && (
                <div className="flex items-center justify-between border-t bg-gray-50 px-4 py-2 text-sm">
                    <span className="truncate">{file.name}</span>
                    <button
                        type="button"
                        onClick={() => {
                            setFile(null);
                            if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                        className="ml-3 text-gray-500 hover:text-gray-900"
                    >
                        Remove
                    </button>
                </div>
            )}

            {/* composer (no <form>, so no accidental page reloads) */}
            <div className="flex items-end gap-2 border-t p-3">
                <input
                    ref={fileInputRef}
                    type="file"
                    hidden
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
                    aria-label="Attach a file"
                >
                    Attach
                </button>

                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={1}
                    placeholder="Type a message"
                    className="max-h-32 flex-1 resize-none rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500"
                />

                <button
                    type="button"
                    onClick={handleSend}
                    disabled={isSending || (!text.trim() && !file)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50"
                >
                    {isSending ? "Sending…" : "Send"}
                </button>
            </div>
        </section>
    );
};

export default ChatSection;