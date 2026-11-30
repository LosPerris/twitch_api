const STOP_WORDS = new Set([
    // Spanish
    'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'y', 'o', 'pero', 'si', 'no', 'en', 'de', 'del',
    'a', 'al', 'con', 'para', 'por', 'que', 'qué', 'es', 'son', 'se', 'mi', 'tu', 'su', 'yo', 'me', 'te', 'le',
    'este', 'esta', 'estos', 'estas', 'ese', 'esa', 'esos', 'esas', 'como', 'cómo', 'cuando', 'cuándo', 'donde',
    'dónde', 'quien', 'quién', 'solo', 'sólo', 'tan', 'muy', 'mucho', 'poco', 'más', 'menos',
    // English
    'the', 'a', 'an', 'and', 'or', 'but', 'if', 'not', 'in', 'of', 'on', 'to', 'with', 'for', 'by', 'that',
    'this', 'these', 'those', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do',
    'does', 'did', 'will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must', 'i', 'you',
    'he', 'she', 'it', 'we', 'they', 'my', 'your', 'his', 'her', 'its', 'our', 'their', 'me', 'him', 'us',
    'them', 'what', 'who', 'whom', 'which', 'where', 'when', 'why', 'how', 'so', 'too', 'very',
    // Universal
    'http', 'https', 'www', 'com'
]);

export function extractTrendKeywordFromMessage(msg: string): string | null {
    const firstWord = msg
        .toLowerCase()
        .split(/\s+/)[0]
        ?.replace(/[^\wñáéíóúü]/g, '');
    if (!firstWord || firstWord.length <= 2 || STOP_WORDS.has(firstWord)) {
        return null;
    }
    return firstWord;
}