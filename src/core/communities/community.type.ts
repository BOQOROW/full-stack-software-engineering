export type Community = {
  id: string;
  name: string;
  description: string;
  type: 'public' | 'private';
  createdAt: Date;
};