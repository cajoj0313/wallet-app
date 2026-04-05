import React, {useState} from 'react';
import {Button, Text, TextInput, View} from 'react-native';
import {login} from '@/api/auth';
import {ApiBusinessError} from '@/api/client';
import {useAuthStore} from '@/store/authStore';

export function LoginScreen() {
  const setTokens = useAuthStore((state) => state.setTokens);
  const [username, setUsername] = useState('demo');
  const [password, setPassword] = useState('123456');
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState('');

  const handleLogin = async () => {
    setLoading(true);
    setErrorText('');
    try {
      const result = await login({username, password});
      setTokens(result.accessToken, result.refreshToken);
    } catch (error) {
      if (error instanceof ApiBusinessError) {
        setErrorText(error.message);
      } else {
        setErrorText('登录失败，请稍后重试');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{flex: 1, justifyContent: 'center', padding: 24, gap: 12}}>
      <Text style={{fontSize: 24, fontWeight: '600'}}>My Pocket</Text>
      <TextInput value={username} onChangeText={setUsername} placeholder="Username" style={{borderWidth: 1, padding: 12}} />
      <TextInput value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry style={{borderWidth: 1, padding: 12}} />
      {errorText ? <Text style={{color: '#DC2626'}}>{errorText}</Text> : null}
      <Button title={loading ? '登录中...' : '登录'} onPress={handleLogin} disabled={loading} />
    </View>
  );
}
