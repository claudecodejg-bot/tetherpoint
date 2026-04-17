import { createContext, useContext } from 'react';
import type { IdeaList, Portfolio, RatingList } from '../types';

export interface DataContextValue {
  portfolio: Portfolio;
  ideas: IdeaList;
  ratings: RatingList;
}

export const DataContext = createContext<DataContextValue | null>(null);

export function useData(): DataContextValue {
  const v = useContext(DataContext);
  if (!v) throw new Error('useData must be used within DataContext.Provider');
  return v;
}
