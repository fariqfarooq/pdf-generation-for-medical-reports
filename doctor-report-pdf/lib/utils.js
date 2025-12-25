export function safeText(v) {
    if (v === null || v === undefined) return "";
    return String(v);
}

export function normalizeDateDMY(d) {
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = String(d.getFullYear());
    return `${dd}/${mm}/${yyyy}`;
}

export function normalizeDateISO(d) {
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = String(d.getFullYear());
    return `${yyyy}-${mm}-${dd}`;
}

function isIsoDateString(s) {
    return /^\d{4}-\d{2}-\d{2}$/.test(s);
}

function isDmyString(s) {
    return /^\d{2}\/\d{2}\/\d{4}$/.test(s);
}

export function formatDateDMYFromAny(input) {
    if (!input) return "";

    if (input instanceof Date && !Number.isNaN(input.getTime())) {
        return normalizeDateDMY(input);
    }

    const s = String(input).trim();
    if (!s) return "";

    // ISO input from <input type="date">
    if (isIsoDateString(s)) {
        const [yyyy, mm, dd] = s.split("-");
        return `${dd}/${mm}/${yyyy}`;
    }

    // already in DD/MM/YYYY
    if (isDmyString(s)) return s;

    // best-effort parse for M/D/YYYY or D/M/YYYY with missing zeros
    const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    if (m) {
        let a = Number(m[1]);
        let b = Number(m[2]);
        let y = m[3].length === 2 ? Number(`20${m[3]}`) : Number(m[3]);

        if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(y)) return s;

        // assume DD/MM unless it looks like MM/DD
        // if first part <= 12 and second part > 12, treat as MM/DD
        let dd = a;
        let mm = b;
        if (a <= 12 && b > 12) {
            dd = b;
            mm = a;
        }

        const ddS = String(dd).padStart(2, "0");
        const mmS = String(mm).padStart(2, "0");
        const yyS = String(y).padStart(4, "0");
        return `${ddS}/${mmS}/${yyS}`;
    }

    return s;
}
