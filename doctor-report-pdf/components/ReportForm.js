import FieldRenderer from "./fields/FieldRenderer";

export default function ReportForm({ template, value, onChange }) {
    function setField(path, nextVal) {
        const parts = path.split(".");
        const copy = structuredClone(value);
        let cur = copy;

        for (let i = 0; i < parts.length - 1; i++) {
            const key = parts[i];
            if (typeof cur[key] !== "object" || cur[key] === null) cur[key] = {};
            cur = cur[key];
        }
        cur[parts[parts.length - 1]] = nextVal;
        onChange(copy);
    }

    return (
        <form className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {template.fields.map((f) => (
                <div
                    key={f.path}
                    className={[
                        f.span === "full" ? "md:col-span-2" : "",
                        f.span === "half" ? "md:col-span-1" : ""
                    ].join(" ")}
                >
                    <FieldRenderer
                        field={f}
                        value={getValue(value, f.path)}
                        onChange={(v) => setField(f.path, v)}
                    />
                </div>
            ))}
        </form>
    );
}

function getValue(obj, path) {
    const parts = path.split(".");
    let cur = obj;
    for (const p of parts) {
        if (!cur || typeof cur !== "object") return "";
        cur = cur[p];
    }
    return cur ?? "";
}
