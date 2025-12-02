interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

class ApiService {
  private currentToken: string | null = null;
  private user: any | null = null;

  constructor() {
    // Initialize with some default user data
    this.user = {
      name: 'John Doe',
      phone: '1234567890',
      location: 'Pune',
      district: 'Pune',
      village: 'Wakad',
      landSize: '5 acres',
      soilType: 'Loamy',
      mainCrop: 'Wheat',
    };
  }

  setToken(token: string): void {
    this.currentToken = token;
  }

  getToken(): string | null {
    return this.currentToken;
  }

  clearToken(): void {
    this.currentToken = null;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    console.log(`Mock API call to ${endpoint}`, options);
    // This method is now a mock and doesn't need to do anything.
    // The actual mocking is in the public methods.
    return Promise.resolve({});
  }

  // Health check
  async healthCheck(): Promise<ApiResponse<{ status: string; model_loaded: boolean }>> {
    return Promise.resolve({ data: { status: 'ok', model_loaded: true } });
  }

  // Authentication
  async signup(userData: {
    name?: string;
    phone: string;
    location?: string;
    district?: string;
    village?: string;
    landSize?: string;
    soilType?: string;
    mainCrop?: string;
  }): Promise<ApiResponse<{ user: any; token: string; message: string }>> {
    this.user = { ...this.user, ...userData };
    const token = 'mock-token';
    this.setToken(token);
    return Promise.resolve({
      data: {
        user: this.user,
        token,
        message: 'Signup successful!',
      },
    });
  }

  async login(phone: string): Promise<ApiResponse<{ user: any; token: string; message: string }>> {
    const token = 'mock-token';
    this.setToken(token);
    return Promise.resolve({
      data: {
        user: this.user,
        token,
        message: 'Login successful!',
      },
    });
  }

  // User management
  async getUser(): Promise<ApiResponse<{ user: any }>> {
    return Promise.resolve({ data: { user: this.user } });
  }

  async updateUser(updates: Partial<{
    name?: string;
    location?: string;
    district?: string;
    village?: string;
    landSize?: string;
    soilType?: string;
    mainCrop?: string;
  }>): Promise<ApiResponse<{ user: any; message: string }>> {
    this.user = { ...this.user, ...updates };
    return Promise.resolve({
      data: {
        user: this.user,
        message: 'User updated successfully',
      },
    });
  }

  // Dashboard
  async getDashboard(): Promise<ApiResponse<{
    soilDetails: {
      type: string;
      location: string;
      district?: string;
      village?: string;
      ph: number;
      temperature: number;
      humidity: number;
      rainfall: number;
    };
    npkBalance: {
      nitrogen: number;
      phosphorus: number;
      potassium: number;
      status: string;
      recommendation: string;
    };
    crop: {
      name: string;
      recommendedFertilizer: string;
      advice: string;
    };
    user: any;
  }>> {
    return Promise.resolve({
      data: {
        soilDetails: {
          type: this.user?.soilType || 'Loamy',
          location: this.user?.location || 'Pune',
          district: this.user?.district || 'Pune',
          village: this.user?.village || 'Wakad',
          ph: 6.8,
          temperature: 25,
          humidity: 60,
          rainfall: 700,
        },
        npkBalance: {
          nitrogen: 120,
          phosphorus: 50,
          potassium: 80,
          status: 'Balanced',
          recommendation: 'Maintain current NPK levels. Consider organic manure.',
        },
        crop: {
          name: this.user?.mainCrop || 'Wheat',
          recommendedFertilizer: 'NPK 19:19:19',
          advice: 'Ensure proper irrigation during the growth phase. Monitor for pests.',
        },
        user: this.user,
      },
    });
  }

  logout() {
    this.clearToken();
    this.user = null;
  }
}

export const apiService = new ApiService();