import React from 'react';
import {Text, View} from 'react-native';

export function LoadingState({text = '加载中...'}: {text?: string}) {
  return (
    <View style={{padding: 24, alignItems: 'center', justifyContent: 'center'}}>
      <Text>{text}</Text>
    </View>
  );
}

export function ErrorState({text = '加载失败'}: {text?: string}) {
  return (
    <View style={{padding: 24, alignItems: 'center', justifyContent: 'center'}}>
      <Text>{text}</Text>
    </View>
  );
}

export function EmptyState({text = '暂无数据'}: {text?: string}) {
  return (
    <View style={{padding: 24, alignItems: 'center', justifyContent: 'center'}}>
      <Text>{text}</Text>
    </View>
  );
}
