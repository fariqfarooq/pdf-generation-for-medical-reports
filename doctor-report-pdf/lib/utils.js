export function normalizeDateDMY(d) {
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = String(d.getFullYear());
    return `${dd}/${mm}/${yyyy}`;
}

export function safeText(v) {
    if (v === null || v === undefined) return "";
    return String(v);
}
