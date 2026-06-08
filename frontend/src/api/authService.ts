import client from './client';

interface LoginCredentials {
  email: string;
  password: string;
}

interface AuthResponse {
  mensaje: string;
  token: string;
  usuario: {
    id: number;
    nombre: string;
    email: string;
    rol: 'maestro' | 'alumno';
  };
}

export const authService = {
  login: async (credenciales: LoginCredentials): Promise<AuthResponse> => {
    const respuesta = await client.post<AuthResponse>('/auth/login', credenciales);
    return respuesta.data;
  }
};
