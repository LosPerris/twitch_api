/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

declare module 'virtual:starlight/user-config' {
    const config: {
        pagefind?: boolean;
        components: Record<string, string>;
    };
    export default config;
}

declare module 'virtual:starlight/components/LanguageSelect' {
    const Component: any;
    export default Component;
}
declare module 'virtual:starlight/components/Search' {
    const Component: any;
    export default Component;
}
declare module 'virtual:starlight/components/SiteTitle' {
    const Component: any;
    export default Component;
}
declare module 'virtual:starlight/components/SocialIcons' {
    const Component: any;
    export default Component;
}
declare module 'virtual:starlight/components/ThemeSelect' {
    const Component: any;
    export default Component;
}

declare module '@starlight/utils/navigation' {
    export function flattenSidebar(sidebar: any[]): any[];
}
declare module '@starlight/utils/routing/types' {
    export type SidebarEntry = any;
    export type SidebarLink = any;
}
declare module '@starlight/user-components/Icon.astro' {
    const Component: any;
    export default Component;
}
declare module '@starlight/user-components/Badge.astro' {
    const Component: any;
    export default Component;
}

/** Permite que el IDE tipifique HTML en archivos .astro */
declare namespace JSX {
    interface IntrinsicElements extends astroHTML.JSX.DefinedIntrinsicElements {
        [name: string]: Record<string, unknown>;
    }
}

interface ImportMetaEnv {
    /** Vite/Astro built-in: true in `astro dev`. */
    readonly DEV: boolean;
    /** Vite/Astro built-in: true in production builds. */
    readonly PROD: boolean;
    readonly MODE: string;
    readonly SSR: boolean;
    readonly SUPABASE_URL?: string;
    readonly SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}

declare module '@vercel/speed-insights/astro' {
    const SpeedInsights: any;
    export default SpeedInsights;
}
