import axios from 'axios';

export function helixHttpStatus(error: unknown): number | undefined {
    if (axios.isAxiosError(error)) return error.response?.status;
    if (error && typeof error === 'object' && 'statusCode' in error) {
        const code = Number((error as { statusCode: unknown }).statusCode);
        return Number.isFinite(code) ? code : undefined;
    }
    return undefined;
}