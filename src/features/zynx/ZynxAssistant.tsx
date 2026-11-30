import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  Bot,
  Mic,
  MicOff,
  Paperclip,
  RotateCcw,
  Send,
  X,
  Sparkles,
  Loader2,
  Image,
  Volume2,
  Copy,
  Check,
} from "lucide-react";

import { ZYNX_MAX_MESSAGE_LENGTH } from "./zynxApi";
import { useZynx } from "./useZynx";

const fieldClassName =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-brand-primary dark:focus:ring-brand-primary/20";

function formatMessageTime(createdAt: string) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(createdAt));
}

function MessageBubble({
  message,
  onCopy,
}: {
  message: {
    id: string;
    role: "user" | "assistant";
    content: string;
    createdAt: string;
    attachments?: Array<{
      id: string;
      type: "image" | "audio";
      url: string;
      name?: string;
      mimeType?: string;
    }>;
  };
  onCopy: (content: string) => void;
}) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    onCopy(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [message.content, onCopy]);

  return (
    <div
      className={`flex gap-3 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {!isUser && (
        <div
          className="flex-shrink-0 h-8 w-8 rounded-full bg-brand-primary/10 flex items-center justify-center"
          aria-hidden="true"
        >
          <Bot size={16} strokeWidth={2} className="text-brand-primary" />
        </div>
      )}
      <div
        className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${
          isUser
            ? "rounded-br-md bg-brand-primary text-white dark:bg-brand-primary-hover"
            : "rounded-bl-md border border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        }`}
      >
        <div className="flex gap-2">
          <div className="flex-1 min-w-0">
            {message.attachments && message.attachments.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-2">
                {message.attachments.map((attachment) =>
                  attachment.type === "image" ? (
                    <div key={attachment.id} className="relative">
                      <img
                        src={attachment.url}
                        alt={attachment.name || "Uploaded image"}
                        className="max-h-48 rounded-lg border border-slate-200 dark:border-slate-700"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  ) : (
                    <div
                      key={attachment.id}
                      className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                    >
                      <Volume2 size={16} strokeWidth={2} className="text-brand-primary" />
                      <span className="truncate max-w-40">{attachment.name || "Voice message"}</span>
                    </div>
                  )
                )}
              </div>
            )}
            <p
              className="whitespace-pre-wrap break-words"
              aria-label={isUser ? "Your message" : "ZYNX response"}
            >
              {message.content}
            </p>
          </div>
          {!isUser && (
            <button
              type="button"
              onClick={handleCopy}
              className="flex-shrink-0 opacity-0 transition-opacity hover:opacity-100 group-hover:opacity-100 text-slate-400 hover:text-brand-primary dark:text-slate-500 dark:hover:text-brand-primary p-1 rounded"
              aria-label="Copy message"
              title="Copy"
            >
              {copied ? (
                <Check size={14} strokeWidth={2.5} className="text-brand-primary" />
              ) : (
                <Copy size={14} strokeWidth={2} />
              )}
            </button>
          )}
        </div>
        <time
          dateTime={message.createdAt}
          title={new Date(message.createdAt).toLocaleString()}
          className={`mt-1.5 block text-[11px] leading-4 ${
            isUser ? "text-brand-primary/70" : "text-slate-500 dark:text-slate-400"
          }`}
        >
          {formatMessageTime(message.createdAt)}
        </time>
      </div>
      {isUser && (
        <div
          className="flex-shrink-0 h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center dark:bg-slate-800"
          aria-hidden="true"
        >
          <Sparkles size={16} strokeWidth={2} className="text-slate-600 dark:text-slate-300" />
        </div>
      )}
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-3 justify-start">
      <div
        className="flex-shrink-0 h-8 w-8 rounded-full bg-brand-primary/10 flex items-center justify-center"
        aria-hidden="true"
      >
        <Bot size={16} strokeWidth={2} className="text-brand-primary" />
      </div>
      <div className="rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
          <span
            aria-hidden="true"
            className="flex items-center gap-1"
          >
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-primary [animation-delay:-0.3s]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-primary [animation-delay:-0.15s]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-primary" />
          </span>
          <span>ZYNX is responding</span>
        </div>
      </div>
    </div>
  );
}

function WelcomeMessage({ displayName }: { displayName?: string }) {
  return (
    <div className="flex gap-3 justify-start">
      <div
        className="flex-shrink-0 h-8 w-8 rounded-full bg-brand-primary/10 flex items-center justify-center"
        aria-hidden="true"
      >
        <Bot size={16} strokeWidth={2} className="text-brand-primary" />
      </div>
      <div className="max-w-[90%] rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
        {displayName ? (
          <>
            Hi, <strong>{displayName}</strong>. I'm ZYNX, your PhisGuard learning
            assistant. Ask me about cybersecurity concepts, lessons, or how to use
            the app.
          </>
        ) : (
          <>
            Hi, I'm ZYNX, your PhisGuard learning assistant. What would you like
            me to call you?
          </>
        )}
      </div>
    </div>
  );
}

function ErrorMessage({
  error,
  serviceState,
  lastMessageRole,
  onRetry,
}: {
  error: string;
  serviceState: string;
  lastMessageRole?: "user" | "assistant";
  onRetry: () => void;
}) {
  return (
    <div className="flex gap-3 justify-start">
      <div
        className="flex-shrink-0 h-8 w-8 rounded-full bg-red-100 flex items-center justify-center dark:bg-red-950"
        aria-hidden="true"
      >
        <Sparkles size={16} strokeWidth={2} className="text-red-600 dark:text-red-400" />
      </div>
      <div className="max-w-[90%] rounded-2xl rounded-bl-md border border-red-300 bg-red-50 px-4 py-3 text-sm leading-5 text-red-900 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">
        <p>{error}</p>
        {serviceState === "available" && lastMessageRole === "user" && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 inline-flex items-center gap-1.5 font-medium underline underline-offset-2 text-red-800 dark:text-red-300"
          >
            <RotateCcw aria-hidden="true" size={13} strokeWidth={1.75} />
            Retry
          </button>
        )}
      </div>
    </div>
  );
}

function AttachmentPreview({
  file,
  onRemove,
}: {
  file: File;
  onRemove: () => void;
}) {
  const objectUrl = useMemo(() => {
    if (file.type.startsWith("image/")) {
      return URL.createObjectURL(file);
    }
    return null;
  }, [file]);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  return (
    <div className="relative h-20 w-20 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 flex-shrink-0">
      {objectUrl ? (
        <img
          src={objectUrl}
          alt={file.name}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="h-full w-full flex items-center justify-center bg-slate-100 dark:bg-slate-800">
          <Image size={24} strokeWidth={1.5} className="text-slate-400" />
        </div>
      )}
      <button
        type="button"
        onClick={onRemove}
        className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
        aria-label={`Remove ${file.name}`}
      >
        <X size={12} strokeWidth={2} />
      </button>
    </div>
  );
}

function VoiceRecorder({
  onRecordingComplete,
  disabled,
}: {
  onRecordingComplete: (blob: Blob) => void;
  disabled?: boolean;
}) {
  const [recording, setRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: "audio/webm;codecs=opus",
      });
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        onRecordingComplete(blob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current.start(100);
      setRecording(true);
      setRecordingTime(0);
      timerRef.current = window.setInterval(() => {
        setRecordingTime((t) => t + 1);
      }, 1000);
    } catch (err) {
      console.error("Failed to start recording:", err);
      alert("Could not access microphone. Please check permissions.");
    }
  }, [onRecordingComplete]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  }, [recording]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={recording ? stopRecording : startRecording}
        disabled={disabled || (!recording && !navigator.mediaDevices?.getUserMedia)}
        className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
          recording
            ? "bg-red-500 text-white animate-pulse"
            : "bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20"
        }`}
        aria-label={recording ? "Stop recording" : "Start voice recording"}
        aria-pressed={recording}
      >
        {recording ? (
          <MicOff size={20} strokeWidth={2} />
        ) : (
          <Mic size={20} strokeWidth={2} />
        )}
      </button>
      {recording && (
        <span className="text-sm font-mono text-slate-600 dark:text-slate-400">
          {Math.floor(recordingTime / 60)
            .toString()
            .padStart(2, "0")}:{(recordingTime % 60).toString().padStart(2, "0")}
        </span>
      )}
    </div>
  );
}

function AutoResizeTextarea({
  value,
  onChange,
  onKeyDown,
  placeholder,
  disabled,
  maxLength,
  ref,
}: {
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  placeholder: string;
  disabled?: boolean;
  maxLength: number;
  ref?: React.Ref<HTMLTextAreaElement>;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (ref) {
      if (typeof ref === "function") ref(textareaRef.current);
      else ref.current = textareaRef.current;
    }
  }, [ref]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      placeholder={placeholder}
      disabled={disabled}
      maxLength={maxLength}
      rows={1}
      className={`${fieldClassName} min-h-[48px] max-h-[120px] resize-none transition-all bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm`}
      style={{
        lineHeight: "1.5",
        fontSize: "0.875rem",
      }}
    />
  );
}

export function ZynxAssistant() {
  const {
    open,
    serviceState,
    messages,
    displayName,
    rememberName,
    isSending,
    error,
    memoryNotice,
    openAssistant,
    closeAssistant,
    submitName,
    setRememberName,
    forgetName,
    sendMessage,
    sendVoiceMessage,
    retry,
    clearConversation,
  } = useZynx();
  const [nameInput, setNameInput] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<File[]>([]);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending, error, memoryNotice, attachments]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeAssistant();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closeAssistant]);

  const handleNameSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const submitted = submitName(nameInput);
      setNameError(
        submitted ? null : "Enter a name or nickname of up to 48 characters.",
      );
      if (submitted) {
        setNameInput("");
      }
    },
    [nameInput, submitName],
  );

  const handleMessageSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const message = messageInput.trim();
      if (
        (message.length === 0 && attachments.length === 0) ||
        message.length > ZYNX_MAX_MESSAGE_LENGTH
      )
        return;

      const attachmentObjects = attachments.map((file) => ({
        id: crypto.randomUUID(),
        type: file.type.startsWith("image/") ? ("image" as const) : ("audio" as const),
        url: URL.createObjectURL(file),
        name: file.name,
        mimeType: file.type,
        file,
      }));

      setMessageInput("");
      setAttachments([]);
      await sendMessage(message, attachmentObjects);
      messageInputRef.current?.focus();
    },
    [messageInput, attachments, sendMessage],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        if (messageInput.trim().length > 0 || attachments.length > 0) {
          handleMessageSubmit(event as unknown as FormEvent<HTMLFormElement>);
        }
      }
    },
    [messageInput, attachments, handleMessageSubmit],
  );

  const handleFileSelect = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files || []);
      const validFiles = files.filter((file) => {
        const validTypes = [
          "image/jpeg",
          "image/png",
          "image/gif",
          "image/webp",
          "audio/webm",
          "audio/mp3",
          "audio/wav",
        ];
        return validTypes.includes(file.type);
      });
      setAttachments((prev) => [...prev, ...validFiles].slice(0, 5));
      event.target.value = "";
    },
    [],
  );

  const removeAttachment = useCallback((index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleVoiceRecordingComplete = useCallback(
    (blob: Blob) => {
      sendVoiceMessage(blob);
    },
    [sendVoiceMessage],
  );

  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text).catch(console.error);
  }, []);

  return (
    <>
      <button
        type="button"
        aria-label={open ? "Close ZYNX assistant" : "Open ZYNX assistant"}
        title={open ? "Close ZYNX assistant" : "Open ZYNX assistant"}
        aria-expanded={open}
        aria-controls="zynx-assistant-panel"
        onClick={open ? closeAssistant : openAssistant}
        className="fixed bottom-4 right-4 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full border border-brand-primary bg-brand-primary text-white shadow-xl transition-all duration-200 hover:scale-105 hover:shadow-2xl hover:border-brand-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary dark:border-brand-primary-hover dark:bg-brand-primary-hover"
      >
        <Bot aria-hidden="true" size={23} strokeWidth={1.75} />
      </button>

      {open && (
        <aside
          id="zynx-assistant-panel"
          aria-labelledby="zynx-panel-title"
          className="fixed inset-x-3 bottom-[4.75rem] z-40 flex max-h-[min(42rem,calc(100dvh-6rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-950 sm:inset-x-auto sm:right-4 sm:w-[min(22rem,calc(100vw-2rem))]"
        >
          <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary/10">
                <Bot aria-hidden="true" size={21} strokeWidth={1.75} className="text-brand-primary" />
              </span>
              <h2
                id="zynx-panel-title"
                className="text-base font-semibold tracking-tight text-slate-950 dark:text-white"
              >
                <span className="block">ZYNX</span>
                <span className="mt-0.5 block text-xs font-normal text-slate-500 dark:text-slate-400">
                  Personal learning companion
                </span>
              </h2>
            </div>
            <button
              type="button"
              onClick={closeAssistant}
              aria-label="Close ZYNX assistant"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X aria-hidden="true" size={18} strokeWidth={1.75} />
            </button>
          </header>

          <div
            className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 bg-slate-50/60 dark:bg-slate-950"
            aria-live="polite"
            aria-relevant="additions text"
            aria-busy={isSending}
          >
            <WelcomeMessage displayName={displayName} />

            {memoryNotice && (
              <div className="flex gap-3 justify-start">
                <div
                  className="flex-shrink-0 h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center dark:bg-amber-950"
                  aria-hidden="true"
                >
                  <Sparkles size={16} strokeWidth={2} className="text-amber-600 dark:text-amber-400" />
                </div>
                <div
                  role="status"
                  className="max-w-[90%] rounded-2xl rounded-bl-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
                >
                  {memoryNotice}
                </div>
              </div>
            )}

            {!displayName ? (
              <div className="flex gap-3 justify-start">
                <div
                  className="flex-shrink-0 h-8 w-8 rounded-full bg-brand-primary/10 flex items-center justify-center"
                  aria-hidden="true"
                >
                  <Bot size={16} strokeWidth={2} className="text-brand-primary" />
                </div>
                <form className="max-w-[90%] space-y-3" onSubmit={handleNameSubmit}>
                  <label
                    htmlFor="zynx-name"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Your name or nickname
                  </label>
                  <input
                    id="zynx-name"
                    value={nameInput}
                    onChange={(event) => setNameInput(event.target.value)}
                    maxLength={48}
                    autoComplete="nickname"
                    className={`${fieldClassName} py-3`}
                    autoFocus
                  />
                  <label className="flex items-start gap-2 text-xs leading-5 text-slate-600 dark:text-slate-400">
                    <input
                      type="checkbox"
                      checked={rememberName}
                      onChange={(event) => setRememberName(event.target.checked)}
                      className="mt-1 accent-brand-primary dark:accent-brand-primary"
                    />
                    Remember this name on this device. Off by default; chat
                    history is never saved.
                  </label>
                  {nameError && (
                    <p
                      role="alert"
                      className="text-xs text-red-700 dark:text-red-300"
                    >
                      {nameError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="w-full min-h-10 rounded-full border border-brand-primary bg-brand-primary px-4 text-sm font-medium text-white hover:bg-brand-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    Continue
                  </button>
                </form>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <MessageBubble key={message.id} message={message} onCopy={copyToClipboard} />
                ))}

                {isSending && <TypingIndicator />}

                {error && (
                  <ErrorMessage
                    error={error}
                    serviceState={serviceState}
                    lastMessageRole={messages.at(-1)?.role}
                    onRetry={retry}
                  />
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm">
            {serviceState === "checking" && (
              <p
                role="status"
                className="mb-3 text-xs text-center text-slate-600 dark:text-slate-400 p-4"
              >
                Checking assistant availability…
              </p>
            )}
            {serviceState === "unconfigured" && (
              <p
                role="status"
                className="mb-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs leading-5 text-amber-950 text-center dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
              >
                Gemini is not configured on the server. Add{" "}
                <code className="bg-amber-100 dark:bg-amber-900 px-1 rounded">GEMINI_API_KEY</code>{" "}
                to the server environment and restart the ZYNX service.
              </p>
            )}
            {serviceState === "offline" && (
              <div className="mb-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs leading-5 text-amber-950 text-center dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                <p>The local ZYNX service is unavailable.</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-2 font-medium underline underline-offset-2"
                >
                  Retry after starting the server
                </button>
              </div>
            )}

            {displayName && (
              <div className="p-4 space-y-3">
                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {attachments.map((file, index) => (
                      <AttachmentPreview
                        key={`${file.name}-${index}`}
                        file={file}
                        onRemove={() => removeAttachment(index)}
                      />
                    ))}
                  </div>
                )}

                <form className="flex gap-2" onSubmit={handleMessageSubmit}>
                  <label className="sr-only" htmlFor="zynx-message">
                    Message ZYNX
                  </label>
                  <div className="flex-1 relative flex items-end gap-2">
                    <div className="flex-1 relative">
                      <AutoResizeTextarea
                        ref={messageInputRef}
                        value={messageInput}
                        onChange={setMessageInput}
                        onKeyDown={handleKeyDown}
                        placeholder="Message ZYNX…"
                        disabled={
                          serviceState !== "available" ||
                          isSending ||
                          Boolean(error)
                        }
                        maxLength={ZYNX_MAX_MESSAGE_LENGTH}
                      />
                    </div>
                    <div className="flex items-end gap-1">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={
                          serviceState !== "available" ||
                          isSending ||
                          Boolean(error) ||
                          attachments.length >= 5
                        }
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        aria-label="Attach image or file"
                      >
                        <Paperclip size={20} strokeWidth={1.75} />
                      </button>
                      <VoiceRecorder
                        onRecordingComplete={handleVoiceRecordingComplete}
                        disabled={
                          serviceState !== "available" ||
                          isSending ||
                          Boolean(error)
                        }
                      />
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*,audio/*"
                        onChange={handleFileSelect}
                        className="hidden"
                        multiple
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={
                      serviceState !== "available" ||
                      isSending ||
                      Boolean(error) ||
                      (messageInput.trim().length === 0 && attachments.length === 0)
                    }
                    className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 self-end rounded-xl border border-brand-primary bg-brand-primary px-4 text-sm font-medium text-white hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 transition-all group"
                  >
                    {isSending ? (
                      <>
                        <Loader2 aria-hidden="true" size={16} strokeWidth={2} className="animate-spin" />
                        <span>Sending</span>
                      </>
                    ) : (
                      <>
                        <Send aria-hidden="true" size={16} strokeWidth={1.75} className="group-hover:translate-x-0.5 transition-transform" />
                        <span>Send</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {displayName && (
              <p className="mx-4 mt-3 text-xs leading-5 text-center text-slate-500 dark:text-slate-400 px-4">
                Messages are sent to Google Gemini. Don't include passwords,
                account details, or other sensitive information. ZYNX is
                educational and cannot confirm that a URL, file, or system is
                safe.
              </p>
            )}

            {displayName && (
              <div className="mx-4 mt-3 mb-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600 dark:text-slate-400 px-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={rememberName}
                    onChange={(event) =>
                      setRememberName(event.target.checked)
                    }
                    className="accent-brand-primary dark:accent-brand-primary"
                  />
                  Remember my name on this device
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={clearConversation}
                    disabled={isSending}
                    className="underline underline-offset-2 hover:text-brand-primary"
                  >
                    Clear chat
                  </button>
                  <button
                    type="button"
                    onClick={forgetName}
                    disabled={isSending}
                    className="underline underline-offset-2 hover:text-brand-primary"
                  >
                    Forget name
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      )}
    </>
  );
}