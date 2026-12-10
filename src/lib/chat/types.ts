export type ChatMessage = {
  id: string;
  cursor: number;
  userId: string;
  name: string;
  color: string;
  body: string;
  createdAt: number;
};

export const MAX_BODY = 1000;
