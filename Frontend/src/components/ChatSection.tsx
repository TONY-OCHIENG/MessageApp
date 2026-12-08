import { useEffect, useRef } from "react";
import { useMessage } from "../store/messageStore";

interface ChatSectionProps {
    userId: string;     // logged-in user (sender)
    receiverId: string; // user you are chatting with
}
const FILE_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000";

const isImage = (name: string) => /\.(png|jpe?g|gif|webp)$/i.test(name);

const ChatSection = ({ userId, receiverId }: ChatSectionProps) => {
    const { message, getMessage } = useMessage();

    const bottomRef = useRef<HTMLDivElement>(null);

    // load the conversation whenever the chat partner changes
    useEffect(() => {
        if (!userId || !receiverId) return;
        getMessage(userId, receiverId);
    }, [userId, receiverId]);

    // keep the newest message in view
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [message]);

    console.log(message)
    return (
        <section className="mt-10 flex h-full w-full flex-col bg-stone-200 overflow-y-auto">
            {/* messages */}
            <div className=" p-15">
              
                {message.map((m) => {
                    const mine = String(m.sender_id) === String(userId);
                    return (
                        <div key={m.reciever_id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                            <div
                                className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                                    mine
                                        ? "rounded-br-sm bg-indigo-600 text-white"
                                        : "rounded-bl-sm bg-gray-100 text-gray-900"
                                }`}
                            >
                                {m.file &&
                                    (isImage(m.file) ? (
                                        <img
                                            src={`${FILE_BASE_URL}/images/${m.file}`}
                                            alt="attachment"
                                            className="mb-1 max-h-60 rounded-lg"
                                        />
                                    ) : (
                                        <a
                                            href={`/uploads/${m.file}`}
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
                    );
                })}
                <div ref={bottomRef} />
            </div>       
        </section>
    );
};

export default ChatSection;
