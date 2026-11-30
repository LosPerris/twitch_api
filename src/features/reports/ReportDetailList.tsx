export function ReportDetailList({
    title,
    hint,
    empty,
    items
}: {
    title: string;
    hint: string;
    empty: string;
    items: Array<{ name: string; meta: string }>;
}) {
    return (
        <div>
            <h4 className="text-[0.8rem] font-semibold text-text-main">{title}</h4>
            <p className="mt-0.5 text-[0.72rem] text-text-muted">{hint}</p>
            {items.length === 0 ? (
                <p className="mt-2 text-[0.8rem] text-text-muted">{empty}</p>
            ) : (
                <ol className="mt-3 space-y-2">
                    {items.map((item, i) => (
                        <li
                            key={item.name}
                            className="flex items-baseline justify-between gap-3 border-b border-border-subtle/70 pb-2 text-[0.85rem] last:border-0 last:pb-0"
                        >
                            <span className="min-w-0 truncate text-text-main">
                                <span className="mr-2 tabular-nums text-text-muted">{i + 1}.</span>
                                {item.name}
                            </span>
                            <span className="shrink-0 text-[0.75rem] text-text-muted">{item.meta}</span>
                        </li>
                    ))}
                </ol>
            )}
        </div>
    );
}