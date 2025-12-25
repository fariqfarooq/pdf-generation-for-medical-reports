export default function TemplateSelector({ templates, value, onChange }) {
    return (
        <div className="flex flex-col gap-2">
            {templates.map((t) => {
                const active = t.id === value;
                return (
                    <button
                        key={t.id}
                        type="button"
                        onClick={() => onChange(t.id)}
                        className={[
                            "rounded-xl border px-3 py-3 text-left transition",
                            active ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white hover:bg-slate-50"
                        ].join(" ")}
                    >
                        <div className="text-sm font-semibold">{t.name}</div>
                        <div className={["mt-1 text-xs", active ? "text-slate-200" : "text-slate-600"].join(" ")}>
                            {t.shortLabel}
                        </div>
                    </button>
                );
            })}
        </div>
    );
}
