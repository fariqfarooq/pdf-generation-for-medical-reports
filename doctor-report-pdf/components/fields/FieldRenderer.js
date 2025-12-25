export default function FieldRenderer({ field, value, onChange }) {
    const commonLabel = (
        <div className="text-sm font-semibold text-slate-900">
            {field.label}
            {field.required ? <span className="text-rose-600"> (required)</span> : null}
        </div>
    );

    if (field.type === "textarea") {
        return (
            <label className="grid gap-2">
                {commonLabel}
                <textarea
                    className="min-h-[90px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                    placeholder={field.placeholder || ""}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                />
                {field.help ? <div className="text-xs text-slate-500">{field.help}</div> : null}
            </label>
        );
    }

    if (field.type === "select") {
        return (
            <label className="grid gap-2">
                {commonLabel}
                <select
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                >
                    {(field.options || []).map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
                {field.help ? <div className="text-xs text-slate-500">{field.help}</div> : null}
            </label>
        );
    }

    return (
        <label className="grid gap-2">
            {commonLabel}
            <input
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                placeholder={field.placeholder || ""}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                inputMode={field.inputMode || "text"}
                type={field.inputType || "text"}
            />
            {field.help ? <div className="text-xs text-slate-500">{field.help}</div> : null}
        </label>
    );
}
