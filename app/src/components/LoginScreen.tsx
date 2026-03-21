import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { ThemeColors } from '../constants/theme';
import { loginUser, User } from '../utils/api';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
  theme: ThemeColors;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess, theme }) => {
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!name.trim() || !phoneNumber.trim()) {
      Alert.alert('Error', 'Please enter both name and phone number');
      return;
    }

    setLoading(true);
    try {
      const user = await loginUser(name.trim(), phoneNumber.trim(), Platform.OS);
      onLoginSuccess(user);
    } catch (err) {
      Alert.alert('Login Failed', 'Unable to connect to server. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={styles.card}>
        <Text style={[styles.title, { color: theme.textH }]}>Welcome</Text>
        <Text style={[styles.subtitle, { color: theme.text }]}>
          Please enter your details to start tracking
        </Text>

        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: theme.textH }]}>Your Name</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.inputBg,
                borderColor: theme.border,
                color: theme.textH,
              },
            ]}
            placeholder="e.g. Rohit Jain"
            placeholderTextColor={theme.text + '80'}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: theme.textH }]}>Phone Number</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.inputBg,
                borderColor: theme.border,
                color: theme.textH,
              },
            ]}
            placeholder="e.g. 9876543210"
            placeholderTextColor={theme.text + '80'}
            keyboardType="phone-pad"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
          />
        </View>

        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: theme.accent },
            loading && { opacity: 0.7 },
          ]}
          onPress={handleLogin}
          disabled={loading}>
          <Text style={styles.buttonText}>
            {loading ? 'Joining...' : 'Get Started'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    padding: 24,
    borderRadius: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 32,
    opacity: 0.8,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  button: {
    marginTop: 10,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default LoginScreen;
