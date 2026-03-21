import { Transaction } from './calculations';

const BASE_URL = 'https://budget-tracker-backend-ye7h.onrender.com/api';

export interface User {
  id: string;
  name: string;
  phoneNumber: string;
}

export interface VersionResponse {
  version: string;
  downloadUrl: string;
  critical: boolean;
}

export const loginUser = async (name: string, phoneNumber: string, deviceType?: string): Promise<User> => {
  try {
    const response = await fetch(`${BASE_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phoneNumber, deviceType }),
    });
    if (!response.ok) throw new Error('Failed to login/register');
    return await response.json();
  } catch (err) {
    console.error('API Error (login):', err);
    throw err;
  }
};

export const fetchTransactions = async (userId: string): Promise<Transaction[]> => {
  try {
    const response = await fetch(`${BASE_URL}/transactions?userId=${userId}`);
    if (!response.ok) throw new Error('Failed to fetch from backend');
    return await response.json();
  } catch (err) {
    console.error('API Error (fetch):', err);
    throw err;
  }
};

export const addTransactionApi = async (userId: string, data: Partial<Transaction>): Promise<Transaction> => {
  try {
    const response = await fetch(`${BASE_URL}/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, userId }),
    });
    if (!response.ok) throw new Error('Failed to save to backend');
    return await response.json();
  } catch (err) {
    console.error('API Error (add):', err);
    throw err;
  }
};

export const deleteTransactionApi = async (userId: string, transactionId: string): Promise<void> => {
  try {
    const response = await fetch(`${BASE_URL}/transactions/${transactionId}?userId=${userId}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete from backend');
  } catch (err) {
    console.error('API Error (delete):', err);
    throw err;
  }
};

export const checkVersion = async (): Promise<VersionResponse> => {
  try {
    const response = await fetch(`${BASE_URL}/version`);
    if (!response.ok) throw new Error('Failed to fetch version');
    return await response.json();
  } catch (err) {
    console.error('API Error (version):', err);
    throw err;
  }
};
