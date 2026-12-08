type ChatHeaderProps = {
  firstName: string;
  lastName: string;
  profile?: string | null;
  isOnline?: boolean;
  lastSeen?: string | Date | null;
};

function formatLastSeen(value?: string | Date | null): string {
  if (!value) return "Offline";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "Offline";

  const time = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const dayMs = 24 * 60 * 60 * 1000;
  const diffDays = Math.floor((startOfToday.getTime() - date.getTime()) / dayMs) + 1;

  if (date >= startOfToday) return `Last seen today at ${time}`;
  if (diffDays === 1) return `Last seen yesterday at ${time}`;
  if (diffDays < 7) {
    return `Last seen ${date.toLocaleDateString([], { weekday: "long" })} at ${time}`;
  }
  return `Last seen ${date.toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

export default function ChatHeader({
  firstName,
  lastName,
  profile,
  isOnline = false,
  lastSeen,
}: ChatHeaderProps) {
  return (
    <div className="flex h-[10vh] fixed w-full items-center gap-3 border-b border-b-gray-300 bg-white p-2 px-4 shadow-md">
      <div className="relative shrink-0">
        <div className="h-11 w-11 overflow-hidden rounded-full border">
          <img
            src={profile || "/avatar.png"}
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <span
          aria-hidden="true"
          className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
            isOnline ? "bg-green-500" : "bg-gray-400"
          }`}
        />
      </div>

      <div className="min-w-0">
        <h2 className="truncate font-bold text-gray-800">
          {firstName} {lastName}
        </h2>
        <p
          className={`text-xs ${isOnline ? "text-green-600" : "text-gray-500"}`}
          aria-live="polite"
        >
          {isOnline ? "Online" : formatLastSeen(lastSeen)}
        </p>
      </div>
    </div>
  );
}
