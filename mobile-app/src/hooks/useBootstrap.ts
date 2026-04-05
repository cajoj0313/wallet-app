import {useEffect} from 'react';
import {useQuery} from '@tanstack/react-query';
import {getLedgers} from '@/api/ledger';
import {queryKeys} from '@/constants/queryKeys';
import {useAppStore} from '@/store/appStore';
import {useAuthStore} from '@/store/authStore';

export function useBootstrap() {
  const authenticated = useAuthStore((state) => state.authenticated);
  const selectedLedgerId = useAppStore((state) => state.selectedLedgerId);
  const setSelectedLedgerId = useAppStore((state) => state.setSelectedLedgerId);

  const ledgersQuery = useQuery({
    queryKey: queryKeys.ledgers,
    queryFn: getLedgers,
    enabled: authenticated,
  });

  useEffect(() => {
    if (!selectedLedgerId && ledgersQuery.data && ledgersQuery.data.length > 0) {
      setSelectedLedgerId(ledgersQuery.data[0].id);
    }
  }, [ledgersQuery.data, selectedLedgerId, setSelectedLedgerId]);

  return {
    ledgersQuery,
  };
}
