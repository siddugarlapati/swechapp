import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/constants';

// Storage keys
const STORAGE_KEYS = {
  AUTH_TOKEN: 'authToken',
  USER_DATA: 'userData',
  PHONE_NUMBER: 'phoneNumber',
};

// Token management
export const TokenService = {
  async saveToken(token: string): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
  },

  async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  },

  async removeToken(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  },

  async saveUserData(userData: any): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
  },

  async getUserData(): Promise<any> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
    return data ? JSON.parse(data) : null;
  },

  async savePhoneNumber(phone: string): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.PHONE_NUMBER, phone);
  },

  async getPhoneNumber(): Promise<string | null> {
    return await AsyncStorage.getItem(STORAGE_KEYS.PHONE_NUMBER);
  },

  async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.AUTH_TOKEN,
      STORAGE_KEYS.USER_DATA,
      STORAGE_KEYS.PHONE_NUMBER,
    ]);
  },
};

// API Service
export class ApiService {
  private static async getHeaders(includeAuth: boolean = true): Promise<HeadersInit> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (includeAuth) {
      const token = await TokenService.getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  // Authentication APIs
  static async sendOTP(phone: string): Promise<any> {
    const response = await fetch(`${API_URL}/auth/login/send-otp`, {
      method: 'POST',
      headers: await this.getHeaders(false),
      body: JSON.stringify({ phone }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to send OTP');
    }

    return await response.json();
  }

  static async verifyOTP(phone: string, otp: string): Promise<any> {
    const response = await fetch(`${API_URL}/auth/login/verify-otp`, {
      method: 'POST',
      headers: await this.getHeaders(false),
      body: JSON.stringify({
        phone,
        otp_code: otp,
        has_given_consent: true,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || error.detail || 'Invalid OTP');
    }

    const data = await response.json();
    
    // Save token and user data
    if (data.access_token) {
      await TokenService.saveToken(data.access_token);
      await TokenService.savePhoneNumber(phone);
      if (data.user_id) {
        await TokenService.saveUserData({
          user_id: data.user_id,
          phone: data.phone || phone,
          roles: data.roles || [],
        });
      }
    }

    return data;
  }

  static async loginWithPassword(phone: string, password: string): Promise<any> {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: await this.getHeaders(false),
      body: JSON.stringify({ phone, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || error.detail || 'Invalid credentials');
    }

    const data = await response.json();
    
    // Save token and user data
    if (data.access_token) {
      await TokenService.saveToken(data.access_token);
      await TokenService.savePhoneNumber(phone);
      if (data.user) {
        await TokenService.saveUserData(data.user);
      }
    }

    return data;
  }

  static async signupSendOTP(signupData: any): Promise<any> {
    const response = await fetch(`${API_URL}/auth/signup/send-otp`, {
      method: 'POST',
      headers: await this.getHeaders(false),
      body: JSON.stringify(signupData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || error.detail || 'Failed to send signup OTP');
    }

    return await response.json();
  }

  static async signupVerifyOTP(signupData: any): Promise<any> {
    const response = await fetch(`${API_URL}/auth/signup/verify-otp`, {
      method: 'POST',
      headers: await this.getHeaders(false),
      body: JSON.stringify(signupData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || error.detail || 'Signup verification failed');
    }

    return await response.json();
  }

  // Upload APIs
  static async uploadFile(
    file: any,
    metadata: {
      title: string;
      description: string;
      category: string;
      mediaType: string;
      language: string;
      releaseRights: string;
      latitude: number;
      longitude: number;
    },
    onProgress?: (progress: number) => void
  ): Promise<any> {
    const formData = new FormData();
    
    // Add file
    formData.append('file', {
      uri: file.uri,
      type: file.type || 'application/octet-stream',
      name: file.fileName || file.name || 'upload',
    } as any);

    // Add metadata
    formData.append('title', metadata.title);
    formData.append('description', metadata.description);
    formData.append('category', metadata.category);
    formData.append('media_type', metadata.mediaType);
    formData.append('language', metadata.language);
    formData.append('release_rights', metadata.releaseRights);
    formData.append('latitude', metadata.latitude.toString());
    formData.append('longitude', metadata.longitude.toString());

    const token = await TokenService.getToken();
    
    const xhr = new XMLHttpRequest();

    return new Promise((resolve, reject) => {
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable && onProgress) {
          const progress = (event.loaded / event.total) * 100;
          onProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve(response);
          } catch (e) {
            resolve({ success: true });
          }
        } else {
          try {
            const error = JSON.parse(xhr.responseText);
            reject(new Error(error.message || 'Upload failed'));
          } catch (e) {
            reject(new Error('Upload failed'));
          }
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error('Network error'));
      });

      xhr.open('POST', `${API_URL}/records/upload`);
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.send(formData);
    });
  }

  // Peer Review APIs
  static async getRecordsForReview(limit: number = 10): Promise<any> {
    const response = await fetch(
      `${API_URL}/records/next-for-review?media_type=audio&media_type=video&media_type=image&proof_reading=false&limit=${limit}`,
      {
        method: 'GET',
        headers: await this.getHeaders(),
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        return [];
      }
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch records');
    }

    const records = await response.json();
    
    // Fetch details for each record
    const detailedRecords = await Promise.all(
      records.map(async (item: any) => {
        try {
          const [detailsRes, urlRes] = await Promise.all([
            fetch(`${API_URL}/records/${item.record_id}`, {
              headers: await this.getHeaders(),
            }),
            fetch(`${API_URL}/records/${item.record_id}/record-url`, {
              headers: await this.getHeaders(),
            }),
          ]);

          if (!detailsRes.ok || !urlRes.ok) return null;

          const details = await detailsRes.json();
          const urlData = await urlRes.json();

          return {
            record_id: item.record_id,
            user_id: details.user_id,
            username: details.user_name || details.username,
            title: details.title,
            description: details.description,
            media_type: details.media_type,
            release_rights: details.release_rights,
            language: details.language,
            dataUrl: urlData.record_url,
          };
        } catch (error) {
          return null;
        }
      })
    );

    return detailedRecords.filter((record) => record !== null);
  }

  static async approveRecord(recordId: string): Promise<any> {
    const response = await fetch(`${API_URL}/records/${recordId}/approve`, {
      method: 'POST',
      headers: await this.getHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to approve record');
    }

    return await response.json();
  }

  static async rejectRecord(recordId: string, reason?: string): Promise<any> {
    const response = await fetch(`${API_URL}/records/${recordId}/reject`, {
      method: 'POST',
      headers: await this.getHeaders(),
      body: JSON.stringify({ reason }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to reject record');
    }

    return await response.json();
  }

  // Location verification
  static async verifyLocation(latitude: number, longitude: number): Promise<any> {
    const response = await fetch(`${API_URL}/location/verify-location`, {
      method: 'POST',
      headers: await this.getHeaders(false),
      body: JSON.stringify({ latitude, longitude }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to verify location');
    }

    return await response.json();
  }

  // Get user stats
  static async getUserStats(userId: string): Promise<any> {
    const response = await fetch(`${API_URL}/users/${userId}/`, {
      headers: await this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user stats');
    }

    const data = await response.json();
    return data.data || data;
  }
}
