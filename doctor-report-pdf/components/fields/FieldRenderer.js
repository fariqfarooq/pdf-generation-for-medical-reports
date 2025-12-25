export default function FieldRenderer({ field, value, onChange }) {
    const id = field.path.replace(/\./g, "_");
    const labelText = field.required ? `${field.label} (required)` : field.label;

    const base =
        "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 " +
        "placeholder:text-slate-400 outline-none transition " +
        "focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";

    function toIsoDate(val) {
        const s = String(val ?? "").trim();
        if (!s) return "";
        if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; // already ISO
        const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); // DD/MM/YYYY
        if (!m) return "";
        const dd = String(m[1]).padStart(2, "0");
        const mm = String(m[2]).padStart(2, "0");
        const yyyy = m[3];
        return `${yyyy}-${mm}-${dd}`;
    }

    const isDate = field.inputType === "date";

    const inputValue = isDate ? toIsoDate(value) : value;

    return (
        <div className="grid gap-2">
            <label htmlFor={id} className="text-sm font-semibold text-slate-900">
                {labelText}
            </label>

            {field.type === "textarea" ? (
                <textarea
                    id={id}
                    className={base + " min-h-[110px] resize-y"}
                    placeholder={field.placeholder || ""}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                />
            ) : field.type === "select" ? (
                <select
                    id={id}
                    className={base}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                >
                    {(field.options || []).map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            ) : (
                <input
                    id={id}
                    className={base}
                    placeholder={field.placeholder || ""}
                    value={inputValue}
                    onChange={(e) => onChange(e.target.value)}
                    inputMode={field.inputMode || "text"}
                    type={field.inputType || "text"}
                />
            )}

            {field.help ? <div className="text-xs text-slate-600">{field.help}</div> : null}
        </div>
    );
}
