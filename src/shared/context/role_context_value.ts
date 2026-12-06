import { createContext } from 'react';

export interface RoleContextValue {
  role: string;
  loading: boolean;
  refresh: () => Promise<void>;
  syncSession: (nextRole?: string | null) => void;
}

export const RoleContext = createContext<RoleContextValue | null>(null);
