export type DialogStep = {
    text: string;
    options?: { label: string; action: () => void }[];
};

export const KATAKANA =
    'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF<>';

export const BOOT_SEQUENCE = [
    'Microsoft Windows [Versión 10.0.26280.8875]',
    '(c) Microsoft Corporation. Todos los derechos reservados.',
    '',
    'TYPE:C:\\Windows\\System32>|taskkill /f /im explorer.exe',
    'CORRECTO: se terminó el proceso "explorer.exe" con PID 4328.',
    '',
    'TYPE:C:\\Windows\\System32>|sc stop EventLog',
    '[SC] DeleteService SUCCESS',
    '',
    'TYPE:C:\\Windows\\System32>|reg add "HKLM\\Software\\Policies\\Microsoft\\Windows Defender" /v DisableAntiSpyware /t REG_DWORD /d 1 /f',
    'La operación se completó correctamente.',
    '',
    'TYPE:C:\\Windows\\System32>|echo Initiating system override...',
    'Initiating system override...',
    'Wait... bypassing kernel constraints...',
    'Loading Zion Override Protocol...',
    'FATAL ERROR: OVERRIDE INITIATED.'
];

export const SEGOE_STYLE = { fontFamily: 'Segoe UI, system-ui, sans-serif' };

export const CANVAS_LAYERS = [
    { fontSize: 10, speed: 1.0, color: '#004411', count: 80, isBg: true, headColor: '' },
    { fontSize: 16, speed: 2.0, color: '#00aa22', count: 40, isBg: false, headColor: '#aaffaa' },
] as const;