import { useSyncExternalStore } from 'react';
import { getState, subscribe } from '@/data/store';
export const useDb = () => useSyncExternalStore(subscribe, getState);
