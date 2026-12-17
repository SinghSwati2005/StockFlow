
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, Alert
} from 'react-native';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Validation', 'Please enter email and password.');
      return;
    }

    navigation.replace('Dashboard');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        <Text style={styles.logo}>MR2K</Text>
        <Text style={styles.heading}>Inventory Management</Text>
        <Text style={styles.subtitle}>Sign in to continue</Text>

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Sign In</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>Demo login • UI only</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, justifyContent: 'center',
    padding: 24, backgroundColor: '#eff6ff',
  },
  card: {
    backgroundColor: '#ffffff', padding: 25,
    borderRadius: 18, elevation: 4,
  },
  logo: {
    fontSize: 30, fontWeight: 'bold',
    color: '#2563eb', textAlign: 'center',
  },
  heading: {
    fontSize: 21, fontWeight: 'bold',
    textAlign: 'center', marginTop: 10, color: '#172554',
  },
  subtitle: {
    textAlign: 'center', color: '#64748b',
    marginTop: 7, marginBottom: 25,
  },
  label: { fontWeight: '600', color: '#334155', marginBottom: 7 },
  input: {
    borderWidth: 1, borderColor: '#cbd5e1',
    borderRadius: 9, padding: 13,
    marginBottom: 18, backgroundColor: '#fff',
  },
  button: {
    backgroundColor: '#2563eb', padding: 15,
    borderRadius: 9, alignItems: 'center', marginTop: 5,
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  footer: {
    textAlign: 'center', color: '#94a3b8',
    fontSize: 12, marginTop: 20,
  },
});
