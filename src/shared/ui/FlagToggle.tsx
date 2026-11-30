import { SegmentToggle } from '@/shared/ui/SegmentToggle';

type FlagToggleProps = {
    label: string;
    hint?: string;
    checked: boolean;
    onChange: (next: boolean) => void;
    onLabel: string;
    offLabel: string;
    disabled?: boolean;
};

export function FlagToggle({
    label,
    hint,
    checked,
    onChange,
    onLabel,
    offLabel,
    disabled = false
}: FlagToggleProps) {
    return (
        <div>
            <p className="mb-1.5 text-[0.7rem] text-text-muted">{label}</p>
            <SegmentToggle
                value={checked ? 'on' : 'off'}
                aria-label={label}
                disabled={disabled}
                onChange={(id) => onChange(id === 'on')}
                options={[
                    { id: 'off', label: offLabel },
                    { id: 'on', label: onLabel }
                ]}
            />
            {hint ? (
                <p className="mt-1.5 text-[0.65rem] leading-snug text-text-muted">{hint}</p>
            ) : null}
        </div>
    );
}
