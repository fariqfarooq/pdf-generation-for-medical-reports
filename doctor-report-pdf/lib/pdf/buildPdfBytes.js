import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { safeText } from "../utils";

export async function buildPdfBytes(template, data) {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]); // A4 in points
    const { width, height } = page.getSize();

    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const margin = 40;
    let y = height - margin;

    const drawText = (text, x, yPos, opts = {}) => {
        page.drawText(safeText(text), {
            x,
            y: yPos,
            size: opts.size ?? 10,
            font: opts.bold ? fontBold : font,
            color: opts.color ?? rgb(0.1, 0.1, 0.1),
            maxWidth: opts.maxWidth
        });
    };

    const drawRule = (yPos) => {
        page.drawLine({
            start: { x: margin, y: yPos },
            end: { x: width - margin, y: yPos },
            thickness: 1,
            color: rgb(0.85, 0.87, 0.9)
        });
    };

    const wrapLines = (text, maxChars) => {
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
    };

    const drawKeyValueRow = (label, value, leftX, rightX, yPos) => {
        drawText(label, leftX, yPos, { bold: true });
        drawText(value, rightX, yPos);
    };

    const title = template.name;
    drawText(title, margin, y, { bold: true, size: 16 });
    y -= 18;
    drawText(template.shortLabel || "", margin, y, { size: 10, color: rgb(0.35, 0.4, 0.45) });
    y -= 10;

    drawRule(y);
    y -= 18;

    const patient = data.patient || {};
    const meta = data.meta || {};
    const test = data.test || {};
    const results = data.results || {};
    const notes = data.notes || {};
    const sig = data.signatures || {};

    // Header block
    const col1X = margin;
    const col2X = margin + 260;
    const rowGap = 14;

    if (template.id === "blood_culture_aerobic" || template.id === "urine_culture") {
        drawKeyValueRow("Patient ID:", patient.patientId, col1X, col1X + 90, y);
        drawKeyValueRow("Name:", patient.name, col2X, col2X + 70, y);
        y -= rowGap;

        drawKeyValueRow("Collection date:", meta.collectionDate, col1X, col1X + 120, y);
        drawKeyValueRow("Reporting date:", meta.reportingDate, col2X, col2X + 120, y);
        y -= rowGap;

        drawKeyValueRow("Age/Gender:", `${safeText(patient.age)}/${safeText(patient.gender)}`, col1X, col1X + 110, y);
        drawKeyValueRow("Referring doctor:", meta.referringDoctor, col2X, col2X + 125, y);
        y -= rowGap + 6;

        drawRule(y);
        y -= 16;

        drawText(test.department || "Department", margin, y, { bold: true, size: 12 });
        y -= 18;

        // Table header
        drawText("Test Description", margin, y, { bold: true });
        drawText("Result", width - margin - 160, y, { bold: true });
        y -= 12;
        drawRule(y);
        y -= 16;

        if (template.id === "blood_culture_aerobic") {
            drawText("Blood Culture, Aerobic", margin, y, { bold: true });
            drawText(safeText(test.system || ""), width - margin - 160, y, { size: 10, color: rgb(0.35, 0.4, 0.45) });
            y -= 18;

            drawText("1st Interim Report", margin, y, { bold: true });
            drawText(results.interim24h, width - margin - 270, y, { maxWidth: 260 });
            y -= 16;

            drawText("2nd Interim Report", margin, y, { bold: true });
            drawText(results.interim48h, width - margin - 270, y, { maxWidth: 260 });
            y -= 22;

            drawText("Test Principle:", margin, y, { bold: true });
            y -= 14;
            for (const line of wrapLines(notes.method, 95)) {
                drawText(line, margin, y, { size: 10 });
                y -= 12;
            }
            y -= 6;

            for (const line of wrapLines(notes.collection, 95)) {
                drawText(line, margin, y, { size: 10, color: rgb(0.2, 0.2, 0.2) });
                y -= 12;
            }
            y -= 4;

            drawText(notes.footer, margin, y, { size: 10, color: rgb(0.35, 0.4, 0.45) });
            y -= 28;
        }

        if (template.id === "urine_culture") {
            drawText("Urine Culture", margin, y, { bold: true });
            drawText(safeText(test.method || "Conventional Culture"), width - margin - 160, y, { size: 10, color: rgb(0.35, 0.4, 0.45) });
            y -= 18;

            drawText("Period of Incubation", margin, y, { bold: true });
            drawText(test.incubation, width - margin - 270, y, { maxWidth: 260 });
            y -= 16;

            drawText("Final Report", margin, y, { bold: true });
            drawText(results.final, width - margin - 270, y, { maxWidth: 260 });
            y -= 22;

            drawText("Comments:", margin, y, { bold: true });
            y -= 14;
            for (const line of wrapLines(notes.comments, 95)) {
                drawText(line, margin, y, { size: 10 });
                y -= 12;
            }
            y -= 14;
        }
    } else {
        // PCR style header
        drawText(test.title || template.name, margin, y, { bold: true, size: 12 });
        y -= 16;

        const leftLabelX = margin;
        const leftValX = margin + 120;
        const rightLabelX = margin + 300;
        const rightValX = margin + 410;

        drawText("Name:", leftLabelX, y, { bold: true });
        drawText(patient.name, leftValX, y);
        drawText("ID:", rightLabelX, y, { bold: true });
        drawText(patient.patientId, rightValX, y);
        y -= rowGap;

        drawText("Age:", leftLabelX, y, { bold: true });
        drawText(patient.age, leftValX, y);
        drawText("Gender:", rightLabelX, y, { bold: true });
        drawText(patient.gender, rightValX, y);
        y -= rowGap + 6;

        drawRule(y);
        y -= 18;

        // Result table header
        drawText("Test", margin, y, { bold: true });
        drawText("Specimen", margin + 200, y, { bold: true });
        drawText("Control Ct", margin + 320, y, { bold: true });
        drawText("Sample Ct", margin + 410, y, { bold: true });
        drawText("Result", margin + 490, y, { bold: true });
        y -= 12;
        drawRule(y);
        y -= 16;

        if (template.id === "hcv_rna_vl") {
            drawText("Hepatitis C RNA Viral load (Quantitative)", margin, y, { size: 9 });
            drawText(test.specimen, margin + 200, y, { size: 9 });
            drawText(results.controlCt, margin + 320, y, { size: 9 });
            drawText(results.sampleCt, margin + 410, y, { size: 9 });
            drawText(results.result, margin + 490, y, { size: 9, bold: true });
            y -= 22;

            drawText("Interpretation:", margin, y, { bold: true });
            y -= 14;
            drawText("Not Detected: HCV RNA not detected or below assay detection level.", margin, y, { size: 10 });
            y -= 12;
            drawText("Detected: HCV RNA detected at indicated level in IU/mL.", margin, y, { size: 10 });
            y -= 12;
            drawText("Linear range:", margin, y, { bold: true });
            drawText(notes.linearRange, margin + 90, y, { size: 10 });
            y -= 20;

            drawText("Test Principle:", margin, y, { bold: true });
            y -= 14;
            for (const line of wrapLines(notes.method, 95)) {
                drawText(line, margin, y, { size: 10 });
                y -= 12;
            }
            y -= 6;

            for (const line of wrapLines(notes.note, 95)) {
                drawText(line, margin, y, { size: 10, color: rgb(0.35, 0.4, 0.45) });
                y -= 12;
            }
            y -= 12;
        }

        if (template.id === "mtb_plus") {
            drawText("MTB Plus Complex", margin, y, { size: 9 });
            drawText(test.specimen, margin + 200, y, { size: 9 });
            drawText(results.controlCt, margin + 320, y, { size: 9 });
            drawText(results.sampleCt, margin + 410, y, { size: 9 });
            drawText(results.result, margin + 490, y, { size: 9, bold: true });
            y -= 22;

            drawText("Ct value ranges:", margin, y, { bold: true });
            y -= 14;
            drawText("HIGH < 20", margin, y, { size: 10 });
            y -= 12;
            drawText("MEDIUM 20 to 25", margin, y, { size: 10 });
            y -= 12;
            drawText("LOW 25 to 30", margin, y, { size: 10 });
            y -= 12;
            drawText("VERY LOW > 30", margin, y, { size: 10 });
            y -= 16;

            drawText("Limit of detection:", margin, y, { bold: true });
            drawText(notes.lod, margin + 120, y, { size: 10 });
            y -= 18;

            drawText("Test Principle:", margin, y, { bold: true });
            y -= 14;
            for (const line of wrapLines(notes.method, 95)) {
                drawText(line, margin, y, { size: 10 });
                y -= 12;
            }
            y -= 12;
        }
    }

    // Signatures
    const footerY = 70;
    drawRule(footerY + 40);

    drawText(safeText(sig.techName || ""), margin, footerY + 20, { bold: true, size: 10 });
    drawText("Sr. Lab Technologist", margin, footerY + 6, { size: 9, color: rgb(0.35, 0.4, 0.45) });

    drawText(safeText(sig.consultantName || ""), width - margin - 220, footerY + 20, { bold: true, size: 10 });
    drawText("Consultant Microbiologist", width - margin - 220, footerY + 6, { size: 9, color: rgb(0.35, 0.4, 0.45) });

    drawText(
        "Antibiotics should be used judiciously and only when prescribed by a registered medical practitioner.",
        margin,
        40,
        { size: 8, color: rgb(0.35, 0.4, 0.45), maxWidth: width - margin * 2 }
    );

    return await pdfDoc.save();
}
