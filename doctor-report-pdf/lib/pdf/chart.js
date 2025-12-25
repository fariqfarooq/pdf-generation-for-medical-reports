import { rgb } from "pdf-lib";

function clamp(n, a, b) {
    return Math.max(a, Math.min(b, n));
}

function parseCt(v) {
    const s = String(v ?? "").trim();
    if (!s) return null;
    if (s.toUpperCase() === "ND") return null;
    const n = Number(s);
    if (!Number.isFinite(n)) return null;
    return n;
}

function sigmoid(x, x0, k) {
    return 1 / (1 + Math.exp(-(x - x0) / k));
}

function drawPolyline(page, pts, color, thickness) {
    for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        page.drawLine({
            start: { x: a.x, y: a.y },
            end: { x: b.x, y: b.y },
            thickness,
            color
        });
    }
}

export function drawPcrAmplificationChart(page, x, y, w, h, opts) {
    const controlCt = parseCt(opts?.controlCt);
    const sampleCt = parseCt(opts?.sampleCt);

    const bg = rgb(0.98, 0.98, 0.99);
    const border = rgb(0.86, 0.88, 0.92);
    const grid = rgb(0.92, 0.93, 0.96);
    const axis = rgb(0.45, 0.5, 0.6);

    const controlColor = rgb(0.1, 0.35, 0.9);
    const sampleColor = rgb(0.85, 0.15, 0.15);
    const baseColor = rgb(0.2, 0.65, 0.35);

    page.drawRectangle({ x, y, width: w, height: h, color: bg, borderColor: border, borderWidth: 1 });

    const padL = 34;
    const padR = 10;
    const padB = 22;
    const padT = 12;

    const plotX = x + padL;
    const plotY = y + padB;
    const plotW = w - padL - padR;
    const plotH = h - padB - padT;

    for (let i = 0; i <= 8; i++) {
        const yy = plotY + (plotH * i) / 8;
        page.drawLine({ start: { x: plotX, y: yy }, end: { x: plotX + plotW, y: yy }, thickness: 1, color: grid });
    }
    for (let i = 0; i <= 8; i++) {
        const xx = plotX + (plotW * i) / 8;
        page.drawLine({ start: { x: xx, y: plotY }, end: { x: xx, y: plotY + plotH }, thickness: 1, color: grid });
    }

    page.drawLine({ start: { x: plotX, y: plotY }, end: { x: plotX, y: plotY + plotH }, thickness: 1, color: axis });
    page.drawLine({ start: { x: plotX, y: plotY }, end: { x: plotX + plotW, y: plotY }, thickness: 1, color: axis });

    const cyclesMax = 40;
    const ptsBase = [];
    const ptsControl = [];
    const ptsSample = [];

    const k = 1.3;

    const controlX0 = controlCt ?? 26;
    const sampleX0 = sampleCt ?? 30;

    for (let c = 0; c <= cyclesMax; c++) {
        const t = c / cyclesMax;
        const xx = plotX + t * plotW;

        const base = 0.06 + 0.01 * Math.sin(c / 5);
        const baseY = plotY + clamp(base, 0, 1) * plotH;

        const controlAmp = sigmoid(c, controlX0, k);
        const controlY = plotY + clamp(0.08 + 0.92 * controlAmp, 0, 1) * plotH;

        let sampleY;
        if (sampleCt === null) {
            sampleY = plotY + clamp(0.08 + 0.02 * Math.sin(c / 6), 0, 1) * plotH;
        } else {
            const sampleAmp = sigmoid(c, sampleX0, k);
            sampleY = plotY + clamp(0.08 + 0.92 * sampleAmp, 0, 1) * plotH;
        }

        ptsBase.push({ x: xx, y: baseY });
        ptsControl.push({ x: xx, y: controlY });
        ptsSample.push({ x: xx, y: sampleY });
    }

    drawPolyline(page, ptsBase, baseColor, 1.2);
    drawPolyline(page, ptsControl, controlColor, 1.7);
    drawPolyline(page, ptsSample, sampleColor, 1.7);

    if (controlCt !== null) {
        const tx = plotX + (controlCt / cyclesMax) * plotW;
        page.drawLine({ start: { x: tx, y: plotY }, end: { x: tx, y: plotY + plotH }, thickness: 1, color: rgb(0.75, 0.8, 0.9) });
    }

    if (sampleCt !== null) {
        const tx = plotX + (sampleCt / cyclesMax) * plotW;
        page.drawLine({ start: { x: tx, y: plotY }, end: { x: tx, y: plotY + plotH }, thickness: 1, color: rgb(0.93, 0.8, 0.8) });
    }

    return {
        legend: {
            controlColor,
            sampleColor,
            baseColor
        }
    };
}
