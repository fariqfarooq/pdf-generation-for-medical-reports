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
                            "w-full rounded-2xl border p-3 text-left transition",
                            "focus:outline-none focus:ring-2 focus:ring-slate-900/10",
                            active
                                ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                                : "border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50"
                        ].join(" ")}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <div className="text-sm font-semibold leading-5">{t.name}</div>
                                <div className={["mt-1 text-xs leading-4", active ? "text-slate-200" : "text-slate-600"].join(" ")}>
                                    {t.shortLabel}
                                </div>
                            </div>

                            <div
                                className={[
                                    "mt-0.5 h-4 w-4 rounded-full border",
                                    active ? "border-white bg-white/15" : "border-slate-300 bg-white"
                                ].join(" ")}
                            />
                        </div>
                    </button>
                );
            })}
        </div>
    );
}
