import {create} from 'zustand';
import {formatCurrentMonth} from '@/utils/date';

type AppState = {
  selectedLedgerId: number | null;
  selectedMonth: string;
  setSelectedLedgerId: (ledgerId: number | null) => void;
  setSelectedMonth: (month: string) => void;
};

export const useAppStore = create<AppState>((set) => ({
  selectedLedgerId: null,
  selectedMonth: formatCurrentMonth(),
  setSelectedLedgerId: (selectedLedgerId) => set({selectedLedgerId}),
  setSelectedMonth: (selectedMonth) => set({selectedMonth}),
}));
