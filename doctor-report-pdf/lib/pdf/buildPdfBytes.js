import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { safeText, formatDateDMYFromAny } from "../utils";
import { drawPcrAmplificationChart } from "./chart";

function wrapLines(text, maxChars) {
    const s = safeText(text).replace(/\r/g, "");
    const words = s.split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = "";
    for (const w of words) {
        const next = cur ? `${cur} ${w}` : w;
        if (next.length > maxChars) {
            if (cur) lines.push(cur);
            cur = w;
        } else {
            cur = next;
        }
    }
    if (cur) lines.push(cur);
    return lines.length ? lines : [""];
}

export async function buildPdfBytes(template, data) {
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const theme = {
        ink: rgb(0.08, 0.1, 0.14),
        muted: rgb(0.38, 0.45, 0.55),
        border: rgb(0.86, 0.88, 0.92),
        soft: rgb(0.97, 0.97, 0.99),
        header: rgb(0.06, 0.09, 0.15)
    };

    const pageSize = [595.28, 841.89]; // A4
    let page = pdfDoc.addPage(pageSize);
    let { width, height } = page.getSize();

    const margin = 40;
    const footerH = 86;

    function header(title, subtitle) {
        page.drawRectangle({ x: 0, y: height - 72, width, height: 72, color: theme.header });

        page.drawText(safeText(title), {
            x: margin,
            y: height - 44,
            size: 16,
            font: fontBold,
            color: rgb(1, 1, 1)
        });

        if (subtitle) {
            page.drawText(safeText(subtitle), {
                x: margin,
                y: height - 60,
                size: 10,
                font,
                color: rgb(0.85, 0.9, 0.98)
            });
        }
    }

    function footer(sig) {
        const y = 18;

        page.drawLine({
            start: { x: margin, y: y + footerH - 26 },
            end: { x: width - margin, y: y + footerH - 26 },
            thickness: 1,
            color: theme.border
        });

        const leftX = margin;
        const rightX = width - margin - 220;

        page.drawText(safeText(sig?.techName || ""), { x: leftX, y: y + 44, size: 10, font: fontBold, color: theme.ink });
        page.drawText("Sr. Lab Technologist", { x: leftX, y: y + 30, size: 9, font, color: theme.muted });

        page.drawText(safeText(sig?.consultantName || ""), { x: rightX, y: y + 44, size: 10, font: fontBold, color: theme.ink });
        page.drawText("Consultant Microbiologist", { x: rightX, y: y + 30, size: 9, font, color: theme.muted });

        page.drawText(
            "Antibiotics should be used judiciously and only when prescribed by a registered medical practitioner.",
            { x: margin, y: y + 8, size: 8, font, color: theme.muted, maxWidth: width - margin * 2 }
        );
    }

    function box(x, y, w, h) {
        page.drawRectangle({ x, y, width: w, height: h, color: rgb(1, 1, 1), borderColor: theme.border, borderWidth: 1 });
    }

    function softBox(x, y, w, h) {
        page.drawRectangle({ x, y, width: w, height: h, color: theme.soft, borderColor: theme.border, borderWidth: 1 });
    }

    function text(t, x, y, opt = {}) {
        page.drawText(safeText(t), {
            x,
            y,
            size: opt.size ?? 10,
            font: opt.bold ? fontBold : font,
            color: opt.color ?? theme.ink,
            maxWidth: opt.maxWidth
        });
    }

    function textRight(t, xRight, y, opt = {}) {
        const s = safeText(t);
        const size = opt.size ?? 10;
        const f = opt.bold ? fontBold : font;
        const w = f.widthOfTextAtSize(s, size);
        page.drawText(s, {
            x: xRight - w,
            y,
            size,
            font: f,
            color: opt.color ?? theme.ink
        });
    }

    function drawWrappedValue(x, y, value, maxChars, maxLines, size) {
        const lines = wrapLines(value, maxChars);
        const use = lines.slice(0, maxLines);

        if (lines.length > maxLines) {
            const lastIdx = use.length - 1;
            let last = use[lastIdx];
            if (last.length >= maxChars) last = last.slice(0, Math.max(1, maxChars - 1));
            use[lastIdx] = `${last}…`;
        }

        const lineH = (size ?? 10) + 3;
        for (let i = 0; i < use.length; i++) {
            text(use[i], x, y - i * lineH, { size: size ?? 10 });
        }
    }

    function ensureSpace(yPos, need) {
        if (yPos - need >= margin + footerH) return yPos;

        footer(data?.signatures);

        page = pdfDoc.addPage(pageSize);
        ({ width, height } = page.getSize());
        header(template.name, template.shortLabel || "");
        return height - 92;
    }

    function kvRow(x, yPos, label, value, w) {
        text(label, x, yPos, { bold: true, size: 9, color: theme.muted });
        text(value, x, yPos - 12, { size: 11, maxWidth: w });
        return yPos - 30;
    }

    header(template.name, template.shortLabel || "");

    let y = height - 92;

    const patient = data?.patient || {};
    const meta = data?.meta || {};
    const test = data?.test || {};
    const results = data?.results || {};
    const notes = data?.notes || {};
    const sig = data?.signatures || {};

    const collectionDMY = formatDateDMYFromAny(meta.collectionDate);
    const reportingDMY = formatDateDMYFromAny(meta.reportingDate);

    // CULTURE REPORTS
    if (template.id === "blood_culture_aerobic" || template.id === "urine_culture") {
        y = ensureSpace(y, 140);
        softBox(margin, y - 110, width - margin * 2, 110);

        const colW = (width - margin * 2 - 20) / 2;

        let y1 = y - 18;
        y1 = kvRow(margin + 14, y1, "Patient ID", patient.patientId, colW);
        y1 = kvRow(margin + 14, y1, "Name", patient.name, colW);

        let y2 = y - 18;
        y2 = kvRow(margin + 14 + colW + 20, y2, "Collection date", collectionDMY, colW);
        y2 = kvRow(margin + 14 + colW + 20, y2, "Reporting date", reportingDMY, colW);

        const y3 = y - 94;
        text("Age / Gender", margin + 14, y3, { bold: true, size: 9, color: theme.muted });
        text(`${safeText(patient.age)}/${safeText(patient.gender)}`, margin + 14, y3 - 12, { size: 11 });

        text("Referring doctor", margin + 14 + colW + 20, y3, { bold: true, size: 9, color: theme.muted });
        text(meta.referringDoctor, margin + 14 + colW + 20, y3 - 12, { size: 11, maxWidth: colW });

        y -= 136;

        y = ensureSpace(y, 60);
        text(test.department || "Department", margin, y, { bold: true, size: 12 });
        y -= 18;

        y = ensureSpace(y, 130);
        box(margin, y - 96, width - margin * 2, 96);

        page.drawRectangle({ x: margin, y: y - 28, width: width - margin * 2, height: 28, color: theme.soft });

        const tableX = margin;
        const tableW = width - margin * 2;

        const testColX = tableX + 12;
        const testColW = 240;

        const resColX = testColX + testColW + 20;
        const resLabelX = resColX;
        const resValueX = resColX + 110;
        const resValueW = tableX + tableW - 12 - resValueX;

        text("Test", testColX, y - 19, { bold: true, size: 10, color: theme.muted });
        text("Result", resColX, y - 19, { bold: true, size: 10, color: theme.muted });

        if (template.id === "blood_culture_aerobic") {
            text("Blood Culture, Aerobic", testColX, y - 48, { bold: true, size: 11, maxWidth: testColW });
            text(test.system || "", testColX, y - 64, { size: 9, color: theme.muted, maxWidth: testColW });

            text("1st Interim Rep", resLabelX, y - 48, { bold: true, size: 9, color: theme.muted, maxWidth: 105 });
            text(results.interim24h, resValueX, y - 48, { size: 10, maxWidth: resValueW });

            text("2nd Interim Rep", resLabelX, y - 70, { bold: true, size: 9, color: theme.muted, maxWidth: 105 });
            text(results.interim48h, resValueX, y - 70, { size: 10, maxWidth: resValueW });
        } else {
            text("Urine Culture", testColX, y - 48, { bold: true, size: 11, maxWidth: testColW });
            text(test.method || "Conventional Culture", testColX, y - 64, { size: 9, color: theme.muted, maxWidth: testColW });

            text("Incubation", resLabelX, y - 48, { bold: true, size: 9, color: theme.muted, maxWidth: 105 });
            text(test.incubation, resValueX, y - 48, { size: 10, maxWidth: resValueW });

            text("Final report", resLabelX, y - 70, { bold: true, size: 9, color: theme.muted, maxWidth: 105 });
            text(results.final, resValueX, y - 70, { size: 10, maxWidth: resValueW });
        }

        y -= 122;

        const blocks = [];
        if (template.id === "blood_culture_aerobic") {
            blocks.push({ title: "Test Principle", body: notes.method });
            blocks.push({ title: "Collection and incubation", body: notes.collection });
            blocks.push({ title: "Note", body: notes.footer });
        } else {
            blocks.push({ title: "Comments", body: notes.comments });
        }

        for (const b of blocks) {
            y = ensureSpace(y, 110);
            text(b.title, margin, y, { bold: true, size: 11 });
            y -= 14;

            const lines = wrapLines(b.body, 95);
            const slice = lines.slice(0, 18);
            for (const line of slice) {
                y = ensureSpace(y, 16);
                text(line, margin, y, { size: 10, color: theme.ink });
                y -= 12;
            }
            y -= 10;
        }

        footer(sig);
        return await pdfDoc.save();
    }

    // PCR REPORTS

    // bigger box, meta rows moved up, values wrap inside the box
    const patientBoxH = 170;

    y = ensureSpace(y, patientBoxH + 60);
    softBox(margin, y - patientBoxH, width - margin * 2, patientBoxH);

    text("Patient Details", margin + 14, y - 22, { bold: true, size: 11 });

    const leftX = margin + 14;
    const midX = margin + 300;

    text("Name", leftX, y - 44, { bold: true, size: 9, color: theme.muted });
    text(patient.name, leftX, y - 58, { size: 11, maxWidth: 260 });

    text("ID", midX, y - 44, { bold: true, size: 9, color: theme.muted });
    text(patient.patientId, midX, y - 58, { size: 11, maxWidth: 220 });

    text("Age", leftX, y - 82, { bold: true, size: 9, color: theme.muted });
    text(patient.age, leftX, y - 96, { size: 11 });

    text("Gender", midX, y - 82, { bold: true, size: 9, color: theme.muted });
    text(patient.gender, midX, y - 96, { size: 11 });

    // meta rows: keep everything inside patientBoxH
    const row1Y = y - 112; // Collection + Reporting
    const row2Y = y - 142; // Referred + Department

    text("Collection date", leftX, row1Y, { bold: true, size: 9, color: theme.muted });
    text(collectionDMY, leftX, row1Y - 14, { size: 11 });

    text("Reporting date", midX, row1Y, { bold: true, size: 9, color: theme.muted });
    text(reportingDMY, midX, row1Y - 14, { size: 11 });

    text("Referred by", leftX, row2Y, { bold: true, size: 9, color: theme.muted });
    drawWrappedValue(leftX, row2Y - 14, meta.referringDoctor, 28, 2, 10);

    text("Department", midX, row2Y, { bold: true, size: 9, color: theme.muted });
    drawWrappedValue(midX, row2Y - 14, test.department, 26, 2, 10);

    y -= patientBoxH + 24;

    y = ensureSpace(y, 150);
    text("Result Summary", margin, y, { bold: true, size: 12 });
    y -= 14;

    box(margin, y - 74, width - margin * 2, 74);
    page.drawRectangle({ x: margin, y: y - 26, width: width - margin * 2, height: 26, color: theme.soft });

    const tableX = margin;
    const tableW = width - margin * 2;

    const startX = tableX + 12;
    const gap = 10;

    const testW = 170;
    const specimenW = 80;
    const controlW = 60;
    const sampleW = 45;

    const colTestX = startX;
    const colSpecimenX = colTestX + testW + gap;
    const colControlX = colSpecimenX + specimenW + gap;
    const colSampleX = colControlX + controlW + gap;
    const colResultRight = tableX + tableW - 12;

    text("Test", colTestX, y - 18, { bold: true, size: 10, color: theme.muted, maxWidth: testW });
    text("Specimen", colSpecimenX, y - 18, { bold: true, size: 10, color: theme.muted, maxWidth: specimenW });
    text("Control Ct", colControlX, y - 18, { bold: true, size: 9, color: theme.muted, maxWidth: controlW });
    text("Sample Ct", colSampleX, y - 18, { bold: true, size: 9, color: theme.muted, maxWidth: sampleW });
    textRight("Result", colResultRight, y - 18, { bold: true, size: 10, color: theme.muted });

    const sampleCtValue = safeText(results.sampleCt) || "-";

    if (template.id === "hcv_rna_vl") {
        text("Hepatitis C RNA Viral load", colTestX, y - 50, { size: 9, maxWidth: testW });
        text(test.specimen, colSpecimenX, y - 50, { size: 9, maxWidth: specimenW });
        text(results.controlCt, colControlX, y - 50, { size: 9, maxWidth: controlW });
        text(sampleCtValue, colSampleX, y - 50, { size: 9, maxWidth: sampleW });
        textRight(results.result, colResultRight, y - 50, { size: 9, bold: true });
    } else {
        text("MTB Plus Complex", colTestX, y - 50, { size: 9, maxWidth: testW });
        text(test.specimen, colSpecimenX, y - 50, { size: 9, maxWidth: specimenW });
        text(results.controlCt, colControlX, y - 50, { size: 9, maxWidth: controlW });
        text(sampleCtValue, colSampleX, y - 50, { size: 9, maxWidth: sampleW });
        textRight(results.result, colResultRight, y - 50, { size: 9, bold: true });
    }

    y -= 96;

    y = ensureSpace(y, 260);

    const chartW = width - margin * 2;
    const chartH = 210;

    text("Amplification curve", margin, y, { bold: true, size: 11 });
    y -= 10;

    drawPcrAmplificationChart(page, margin, y - chartH, chartW, chartH, {
        controlCt: results.controlCt,
        sampleCt: results.sampleCt
    });

    text("Control", margin + 14, y - chartH - 14, { size: 9, color: rgb(0.1, 0.35, 0.9) });
    text("Sample", margin + 70, y - chartH - 14, { size: 9, color: rgb(0.85, 0.15, 0.15) });
    text("Baseline", margin + 122, y - chartH - 14, { size: 9, color: rgb(0.2, 0.65, 0.35) });

    y -= chartH + 40;

    const infoBlocks = [];

    if (template.id === "hcv_rna_vl") {
        infoBlocks.push({
            title: "Interpretation",
            body: "Not Detected: HCV RNA not detected or below assay detection level. Detected: HCV RNA detected at indicated level in IU/mL."
        });
        infoBlocks.push({ title: "Linear range", body: notes.linearRange });
        infoBlocks.push({ title: "Test Principle", body: notes.method });
        infoBlocks.push({ title: "Note", body: notes.note });
    } else {
        infoBlocks.push({
            title: "Ct value ranges",
            body: "HIGH < 20. MEDIUM 20 to 25. LOW 25 to 30. VERY LOW > 30."
        });
        infoBlocks.push({ title: "Limit of detection", body: notes.lod });
        infoBlocks.push({ title: "Test Principle", body: notes.method });
    }

    for (const b of infoBlocks) {
        y = ensureSpace(y, 90);
        text(b.title, margin, y, { bold: true, size: 11 });
        y -= 14;

        const lines = wrapLines(b.body, 95);
        const slice = lines.slice(0, 14);

        for (const line of slice) {
            y = ensureSpace(y, 16);
            text(line, margin, y, { size: 10, color: theme.ink });
            y -= 12;
        }
        y -= 8;
    }

    footer(sig);
    return await pdfDoc.save();
}
