import { useEffect, useRef } from "react";
import { useMessage } from "../store/messageStore";
import { socket } from "../lib/Socket";
import { Check, CheckCheck } from "lucide-react";

interface ChatSectionProps {
    userId: string;     // logged-in user (sender)
    receiverId: string; // user you are chatting with
}
const FILE_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000";

const isImage = (name: string) => /\.(png|jpe?g|gif|webp)$/i.test(name);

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
    if (diffDays < 7) return date.toLocaleDateString([], { weekday: "long" }); // e.g. "Monday"
    return date.toLocaleDateString([], { day: "numeric", month: "long", year: "numeric" });
};

const ChatSection = ({ userId, receiverId }: ChatSectionProps) => {
    const message = useMessage((s) => s.message);
    const getMessage = useMessage((s) => s.getMessage);
    const readMessage = useMessage((s) => s.readMessage)
    const subscribeToMessage = useMessage((s) => s.subscribeToMessage);
    const unsubscribeFromMessage = useMessage((s) => s.unsubscribeToMessage);
    
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!userId) return; // wait until the user is known

        socket.io.opts.query = { userId: userId };
        socket.connect();

        const onConnect = () => console.log("user connected", socket.id);
        socket.on("connect", onConnect);
        socket.on("connect_error", (err) => console.log("socket error", err.message));
        socket.onAny((event, ...args) => console.log("event:", event, args));

        return () => {
            socket.off("connect", onConnect);
            socket.disconnect();
        };
    }, [userId]); 

    // load the conversation whenever the chat partner changes
    useEffect(() => {
        if (!userId || !receiverId) return;
        getMessage(userId, receiverId);
        subscribeToMessage(receiverId)
        readMessage(receiverId)
        return () => unsubscribeFromMessage();
    }, [userId, receiverId,subscribeToMessage,unsubscribeFromMessage,readMessage]);

    // keep the newest message in view
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [message]);
    return (
        <section className="mt-10 flex h-full w-full flex-col">
            {/* messages */}
            <div className="p-15 py-20">              
                {message.map((m,i) => {
                    const mine = String(m.sender_id) === String(userId);
                    const showDate = i === 0 || !isSameDay(message[i - 1].created_at, m.created_at)
                    return (
                        <div>
                             {showDate && (
                                    <div className="my-3 flex justify-center">
                                        <span className="rounded-full bg-gray-200 px-3 py-1 text-xs text-gray-600">
                                            {getDateLabel(m.created_at)}
                                        </span>
                                    </div>
                             )}
                        <div key={m.reciever_id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                            <div
                                className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                                    mine
                                        ? "rounded-br-sm bg-indigo-600 text-white mb-4"
                                        : "rounded-bl-sm bg-gray-100 text-gray-900 mb-4"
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
                                    className={`mt-1 block text-right text-[11px] flex items-center justify-between ${
                                        mine ? "text-blue-100" : "text-gray-500"
                                    }`}
                                >
                                    {new Date(m.created_at).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                    {mine && (m.is_read ?<CheckCheck className="h-3 text-blue-300 w-3"/> : <Check className="h-3 text-gray-400 w-3"/>)}
                                </span>
                            </div>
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
