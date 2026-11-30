import { TwitchValidationResponse } from '../../types/twitch';
import { apiClient } from './twitchClient';
import axios from 'axios';

/**
 * Valida un token contra Twitch.
 * - Devuelve la respuesta si es válido.
 * - Devuelve `null` SOLO si el token es realmente inválido/expirado (HTTP 401).
 * - LANZA en errores transitorios (red/timeout/5xx) para que el llamador pueda
 *   distinguir "token inválido" de "no se pudo verificar" y no fallar en falso.
 */
export const validateToken = async (token: string): Promise<TwitchValidationResponse | null> => {
    try {
        const headers = { Authorization: `OAuth ${token}` };
        const response = await apiClient.get('https://id.twitch.tv/oauth2/validate', { headers });
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            return null;
        }
        throw error;
    }
};