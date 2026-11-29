import { Request, Response } from 'express';
import { MESSAGES } from '../config/messages';
import { isApiRoute, isBotCommand } from '../utils/routeHelpers';
import { rateLimitPagePath } from '../utils/frontendPaths';

/**
 * Maneja la respuesta cuando se excede el límite.
 */
export async function handleLimitExceeded(req: Request, res: Response, cleanPath: string) {
    const message = MESSAGES.AUTH.RATE_LIMIT_EXCEEDED;

    if (typeof req.headers.accept === 'string' && req.headers.accept.includes('text/html')) {
        return res.redirect(302, rateLimitPagePath(60_000));
    }

    if (isBotCommand(cleanPath)) {
        res.setHeader('Content-Type', 'text/plain');
        return res.status(429).send(message || 'Límite de peticiones excedido. Espera un momento.');
    }

    if (isApiRoute(cleanPath)) {
        res.setHeader('Content-Type', 'text/plain');
        return res.status(429).send(message);
    }

    res.status(429).json({ error: 'Too Many Requests', message });
}