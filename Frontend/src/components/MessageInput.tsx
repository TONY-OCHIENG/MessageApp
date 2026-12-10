import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, DragEvent, KeyboardEvent } from "react";
import { FileText, Paperclip, Send, X } from "lucide-react";

const MAX_FILES = 5;
const MAX_SIZE_MB = 10;
const ACCEPT = "image/*,.pdf,.doc,.docx,.txt,.csv,.xlsx";

type Attachment = {
  id: string;
  file: File;
  previewUrl: string | null; // only set for images
};

type MessageInputProps = {
  onSend: (payload: { text: string; files: File[] }) => void | Promise<void>;
};

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MessageInput({ onSend }: MessageInputProps) {
  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [sending, setSending] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const attachmentsRef = useRef<Attachment[]>([]);
  attachmentsRef.current = attachments;

  // Free preview URLs when the component unmounts
  useEffect(() => {
    return () => {
      attachmentsRef.current.forEach((a) => {
        if (a.previewUrl) URL.revokeObjectURL(a.previewUrl);
      });
    };
  }, []);

  const addFiles = (incoming: File[]) => {
    setError(null);
    const problems: string[] = [];
    const accepted: Attachment[] = [];
    let slots = MAX_FILES - attachments.length;

    for (const file of incoming) {
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        problems.push(`${file.name} is over ${MAX_SIZE_MB} MB`);
        continue;
      }
      const duplicate =
        attachments.some((a) => a.file.name === file.name && a.file.size === file.size) ||
        accepted.some((a) => a.file.name === file.name && a.file.size === file.size);
      if (duplicate) continue;
      if (slots <= 0) {
        problems.push(`You can attach up to ${MAX_FILES} files`);
        break;
      }
      accepted.push({
        id: crypto.randomUUID(),
        file,
        previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
      });
      slots--;
    }

    if (accepted.length) setAttachments((prev) => [...prev, ...accepted]);
    if (problems.length) setError(problems.join(". "));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    addFiles(Array.from(e.target.files ?? []));
    e.target.value = ""; // lets the user re-select the same file after removing it
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => {
      const target = prev.find((a) => a.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((a) => a.id !== id);
    });
    setError(null);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    addFiles(Array.from(e.dataTransfer.files));
  };

  const canSend = (text.trim().length > 0 || attachments.length > 0) && !sending;

  const handleSend = async () => {
    if (!canSend) return;
    setSending(true);
    try {
      await onSend({ text: text.trim(), files: attachments.map((a) => a.file) });
      attachments.forEach((a) => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
      setAttachments([]);
      setText("");
      setError(null);
    } catch {
      setError("Message failed to send. Try again.");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      className="p-6 bg-white bottom-0 fixed w-[77%]"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        // ignore leave events fired when moving over child elements
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
      }}
      onDrop={handleDrop}
    >
      {dragging && (
        <div className="mb-3 rounded-xl border-2 border-dashed border-indigo-400 bg-indigo-50 p-4 text-center text-sm text-indigo-600">
          Drop files to attach
        </div>
      )}

      {attachments.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-2">
          {attachments.map((a) => (
            <li
              key={a.id}
              className="relative flex items-center gap-2 rounded-lg border border-gray-200 bg-stone-50 p-2 pr-8 max-w-[240px]"
            >
              {a.previewUrl ? (
                <img
                  src={a.previewUrl}
                  alt=""
                  className="h-10 w-10 rounded-md object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-indigo-100 text-indigo-600">
                  <FileText size={20} />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm text-gray-700">{a.file.name}</p>
                <p className="text-xs text-gray-400">{formatSize(a.file.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => removeAttachment(a.id)}
                aria-label={`Remove ${a.file.name}`}
                className="absolute right-1.5 top-1.5 rounded-full p-0.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p role="alert" className="mb-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex items-center gap-4">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={ACCEPT}
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={attachments.length >= MAX_FILES}
          aria-label="Attach file"
          title="Attach file"
          className="text-gray-400 hover:text-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Paperclip />
        </button>

        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="w-full rounded-full border border-gray-400 p-3 text-sm text-gray-600 focus:outline-indigo-500"
        />

        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend}
          aria-label="Send message"
          title="Send message"
          className="h-10 w-10 shrink-0 rounded-full bg-indigo-600 p-2 text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
        >
          <Send className="h-full w-full" />
        </button>
      </div>
    </div>
  );
}
