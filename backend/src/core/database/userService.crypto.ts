import { isCbcFormat } from '../security/cryptoService';

export const isAlreadyEncrypted = (val?: string | null) =>
    !!val && (val.startsWith('gcm:') || isCbcFormat(val));