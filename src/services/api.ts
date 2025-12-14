import AsyncStorage from '@react-native-async-storage/async-storage';
// import { API_URL } from '../config/constants';

// Hardcoded for reliability
const API_URL = 'https://api.corpus.swecha.org/api/v1';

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
  // Debug method to test connection
  static async checkConnection(): Promise<{ success: boolean; message: string }> {
    try {
      console.log('[ApiService] Checking connection to:', API_URL);
      // Use a valid endpoint instead of root
      const response = await fetch(`${API_URL}/auth/me`, {
        method: 'GET',
        headers: await this.getHeaders(false),
      });
      // Any response (even 401) means we reached the server
      return { success: true, message: `Connected! Status: ${response.status}` };
    } catch (error: any) {
      console.log('[ApiService] Connection failed:', error);
      return { success: false, message: error.message || 'Connection failed' };
    }
  }

  static async getHeaders(includeAuth: boolean = true): Promise<any> {
    const headers: any = {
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

  static getBackendUrl(): string {
    return API_URL;
  }

  static async getMe(): Promise<any> {
    const response = await fetch(`${API_URL}/auth/me`, {
      method: 'GET',
      headers: await this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user profile');
    }

    return await response.json();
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
    console.log('[ApiService] Logging in with URL:', `${API_URL}/auth/login`);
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
    try {
      console.log('[ApiService] Fetching stats for user:', userId);
      const response = await fetch(`${API_URL}/users/${userId}/contributions`, {
        method: 'GET',
        headers: await this.getHeaders(),
      });

      if (!response.ok) {
        console.log('[ApiService] Stats fetch failed with status:', response.status);
        // Return default stats if endpoint fails
        return {
          total_contributions: 0,
          contributions_by_media_type:{
            text :0,
            audio :0,
            image :0,
            video:0,
            document :0
          },
        };
      }

      const data = await response.json();
      console.log('[ApiService] Stats received:', data);
      return data;
    } catch (error) {
      console.error('[ApiService] Error fetching stats:', error);
      // Return default stats on error
      return {
        total_contributions: 0,
          contributions_by_media_type:{
            text :0,
            audio :0,
            image :0,
            video:0,
            document :0
          },
      };
    }
  }

  // Get the followers 
  static async getUserFollowers(userId: string): Promise<any> {
    try{
      console.log('[ApiService] Fetching stats for user:', userId);
      const response = await fetch(`${API_URL}/users/${userId}/followers`, {
        method: 'GET',
        headers: await this.getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch user contribution');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('[ApiService] Error fetching user contribution:', error);
      throw error;
    }
  }
 static async getUserFollowing(userId: string): Promise<any> {
    try{
      console.log('[ApiService] Fetching stats for user:', userId);
      const response = await fetch(`${API_URL}/users/${userId}/following`, {
        method: 'GET',
        headers: await this.getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch user contribution');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('[ApiService] Error fetching user contribution:', error);
      throw error;
    }
  }

  // Get user's contribution records by media type
  static async getUserRecords(userId: string, mediaType: string): Promise<any> {
    try {
      const url = `${API_URL}/users/${userId}/contributions/${mediaType}`;
      
      console.log('[ApiService] Fetching user records:', url);
      const response = await fetch(url, {
        method: 'GET',
        headers: await this.getHeaders(),
      });
      
      if (!response.ok) {
        console.log('[ApiService] Records fetch failed with status:', response.status);
        const errorText = await response.text();
        console.log('[ApiService] Error response:', errorText);
        return [];
      }
      
      const data = await response.json();
      console.log('[ApiService] Full API response:', JSON.stringify(data, null, 2));
      console.log('[ApiService] Contributions array:', data.contributions);
      console.log('[ApiService] Contributions count:', data.contributions?.length || 0);
      
      // The API returns { user_id, total_contributions, contributions: [...] }
      // Return the contributions array, or empty array if null/undefined
      const contributions = data.contributions || [];
      console.log('[ApiService] Returning', contributions.length, 'contributions');
      return contributions;
    } catch (error) {
      console.error('[ApiService] Error fetching user records:', error);
      return [];
    }
  }
}

