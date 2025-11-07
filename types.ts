export enum ChatMode {
  QUICK = 'QUICK',
  DEEP_DIVE = 'DEEP_DIVE',
}

export type Theme = 'light' | 'dark';

export interface Source {
  uri: string;
  title: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  sources?: Source[];
}