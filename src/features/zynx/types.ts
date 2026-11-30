export interface ZynxMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  attachments?: ZynxAttachment[];
}

export interface ZynxAttachment {
  id: string;
  type: "image" | "audio";
  url: string;
  name?: string;
  size?: number;
  mimeType?: string;
  file?: File;
}

export interface ZynxProfile {
  displayName: string;
  consentToMemory: true;
}

export interface ZynxContextMessage {
  role: "user" | "model";
  parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>;
}