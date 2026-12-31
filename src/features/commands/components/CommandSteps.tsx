import type { ReactNode } from 'react';

export function CommandStepList({ children }: { children: ReactNode }) {
    return <ol className="m-0 list-none p-0">{children}</ol>;
}

export function CommandStep({
    n,
    title,
    hint,
    aside,
    connect = false,
    children
}: {
    n: number;
    title: string;
    hint?: string;
    aside?: ReactNode;
    connect?: boolean;
    children: ReactNode;
}) {
    return (
        <li className={connect ? 'min-w-0 pb-4' : 'min-w-0'}>
            <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 text-[0.8125rem] font-medium leading-5 text-text-main">
                    <span className="tabular-nums text-brand-text">{n} - </span>
                    {title}
                    {hint ? <span className="font-normal text-text-muted"> · {hint}</span> : null}
                </h3>
                {aside ? <div className="shrink-0">{aside}</div> : null}
            </div>
            <div className="mt-4">{children}</div>
        </li>
    );
}
