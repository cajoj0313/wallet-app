import React from 'react';
import {Button, Text, TextInput, View} from 'react-native';
import {useAppStore} from '@/store/appStore';
import {useBootstrap} from '@/hooks/useBootstrap';

export function LedgerMonthToolbar() {
  const selectedLedgerId = useAppStore((state) => state.selectedLedgerId);
  const selectedMonth = useAppStore((state) => state.selectedMonth);
  const setSelectedLedgerId = useAppStore((state) => state.setSelectedLedgerId);
  const setSelectedMonth = useAppStore((state) => state.setSelectedMonth);
  const {ledgersQuery} = useBootstrap();

  return (
    <View style={{gap: 8, marginBottom: 12}}>
      <View style={{gap: 4}}>
        <Text>账本</Text>
        <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8}}>
          {(ledgersQuery.data ?? []).map((ledger) => (
            <Button
              key={ledger.id}
              title={selectedLedgerId === ledger.id ? `✓ ${ledger.name}` : ledger.name}
              onPress={() => setSelectedLedgerId(ledger.id)}
            />
          ))}
        </View>
      </View>
      <View style={{gap: 4}}>
        <Text>月份</Text>
        <TextInput
          value={selectedMonth}
          onChangeText={setSelectedMonth}
          placeholder="YYYY-MM"
          style={{borderWidth: 1, padding: 10}}
        />
      </View>
    </View>
  );
}
