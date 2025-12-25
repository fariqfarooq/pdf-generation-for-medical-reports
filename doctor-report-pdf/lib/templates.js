import { normalizeDateDMY, normalizeDateISO } from "./utils";

export const TEMPLATES = {
    blood_culture_aerobic: {
        id: "blood_culture_aerobic",
        name: "Blood Culture, Aerobic",
        shortLabel: "Automated BACT ALERT 3D",
        description: "Interim reports at 24h and 48h, plus method and notes.",
        fields: [
            { path: "patient.patientId", label: "Patient ID", required: true, placeholder: "00201", span: "half" },
            { path: "patient.name", label: "Patient name", required: true, placeholder: "Nabeel", span: "half" },
            { path: "patient.age", label: "Age", required: true, placeholder: "26", inputMode: "numeric", span: "half" },
            {
                path: "patient.gender",
                label: "Gender",
                type: "select",
                span: "half",
                options: [
                    { value: "M", label: "Male" },
                    { value: "F", label: "Female" }
                ]
            },
            { path: "meta.referringDoctor", label: "Referring doctor / hospital", placeholder: "Ramzaan Hospital", span: "full" },

            { path: "meta.collectionDate", label: "Collection date", inputType: "date", span: "half" },
            { path: "meta.reportingDate", label: "Reporting date", inputType: "date", span: "half" },

            { path: "test.system", label: "System", placeholder: "Automated BACT ALERT 3D", span: "full" },
            { path: "results.interim24h", label: "1st interim report (24h)", placeholder: "Negative after 24 hrs of incubation", span: "full" },
            { path: "results.interim48h", label: "2nd interim report (48h)", placeholder: "Negative after 48 hrs of incubation", span: "full" },
            { path: "notes.method", label: "Test principle", type: "textarea", span: "full" },
            { path: "notes.collection", label: "Collection note", type: "textarea", span: "full" },
            { path: "notes.footer", label: "Footer note", placeholder: "To be correlated clinically.", span: "full" },
            { path: "signatures.techName", label: "Sr. Lab Technologist name", placeholder: "Aquib Riyaz", span: "half" },
            { path: "signatures.consultantName", label: "Consultant Microbiologist name", placeholder: "Dr Shoaib Mohmad", span: "half" }
        ],
        getDefaultData() {
            return {
                patient: { patientId: "00201", name: "", age: "", gender: "M" },
                meta: {
                    referringDoctor: "Ramzaan Hospital",
                    collectionDate: normalizeDateISO(new Date()),
                    reportingDate: normalizeDateISO(new Date())
                },
                test: { department: "Department of Clinical Microbiology", system: "Automated BACT ALERT 3D" },
                results: { interim24h: "Negative after 24 hrs of incubation", interim48h: "Negative after 48 hrs of incubation" },
                notes: {
                    method:
                        "The BacT/ALERT 3D is an automated microbial detection system using colorimetric technology to detect bacteria, yeasts, and fungi in blood and other clinical specimens. It monitors culture bottles for growth and reduces turnaround time.",
                    collection:
                        "Bottles are incubated for 5 days and reported after 24 hours, 48 hours, and 5 days. A positive flagged culture is reported as early as possible. Ensure aseptic collection and transfer.",
                    footer: "Note: To be correlated clinically."
                },
                signatures: { techName: "Aquib Riyaz", consultantName: "Dr Shoaib Mohmad" }
            };
        },
        fileName(data) {
            const id = data?.patient?.patientId || "patient";
            return `Blood_Culture_Aerobic_${id}.pdf`;
        }
    },

    urine_culture: {
        id: "urine_culture",
        name: "Urine Culture",
        shortLabel: "Conventional Culture",
        description: "Final culture report with incubation details and comments.",
        fields: [
            { path: "patient.patientId", label: "Patient ID", required: true, placeholder: "00202", span: "half" },
            { path: "patient.name", label: "Patient name", required: true, placeholder: "Umaira", span: "half" },
            { path: "patient.age", label: "Age", required: true, placeholder: "30", inputMode: "numeric", span: "half" },
            {
                path: "patient.gender",
                label: "Gender",
                type: "select",
                span: "half",
                options: [
                    { value: "F", label: "Female" },
                    { value: "M", label: "Male" }
                ]
            },
            { path: "meta.referringDoctor", label: "Referring doctor / hospital", placeholder: "Ramzaan Hospital", span: "full" },

            { path: "meta.collectionDate", label: "Collection date", inputType: "date", span: "half" },
            { path: "meta.reportingDate", label: "Reporting date", inputType: "date", span: "half" },

            { path: "test.incubation", label: "Incubation", placeholder: "48 hours at 35-37°C", span: "full" },
            { path: "results.final", label: "Final report", placeholder: "NEGATIVE (No growth observed)", span: "full" },
            { path: "notes.comments", label: "Comments", type: "textarea", span: "full" },
            { path: "signatures.techName", label: "Sr. Lab Technologist name", placeholder: "Aquib Riyaz", span: "half" },
            { path: "signatures.consultantName", label: "Consultant Microbiologist name", placeholder: "Dr Shoaib Mohmad", span: "half" }
        ],
        getDefaultData() {
            return {
                patient: { patientId: "00202", name: "", age: "", gender: "F" },
                meta: {
                    referringDoctor: "Ramzaan Hospital",
                    collectionDate: normalizeDateISO(new Date()),
                    reportingDate: normalizeDateISO(new Date())
                },
                test: { department: "Department of Clinical Microbiology", incubation: "48 hours at 35-37°C", method: "Conventional Culture" },
                results: { final: "NEGATIVE (No growth observed)" },
                notes: {
                    comments:
                        "Urine culture confirms UTI through isolation of the causative pathogen and antimicrobial susceptibility testing. Significant bacteriuria is typically > 10^5 cfu/mL. Lower counts may matter in symptomatic patients, pregnancy, pre-urological procedures, and transplant recipients. Use early morning, first, clean-voided midstream urine to reduce contamination. For patients unable to provide clean-catch, consider catheterized (not from urobag) or suprapubic aspiration."
                },
                signatures: { techName: "Aquib Riyaz", consultantName: "Dr Shoaib Mohmad" }
            };
        },
        fileName(data) {
            const id = data?.patient?.patientId || "patient";
            return `Urine_Culture_${id}.pdf`;
        }
    },

    hcv_rna_vl: {
        id: "hcv_rna_vl",
        name: "Hepatitis C RNA Viral Load",
        shortLabel: "Real Time PCR, Quantitative",
        description: "Ct values and interpretation, plus LOD table summary.",
        fields: [
            { path: "patient.name", label: "Patient name", required: true, placeholder: "Mr Hafizullah", span: "full" },
            { path: "patient.patientId", label: "Patient ID", placeholder: "L271056", span: "half" },
            { path: "patient.age", label: "Age", placeholder: "45", inputMode: "numeric", span: "half" },
            {
                path: "patient.gender",
                label: "Gender",
                type: "select",
                span: "half",
                options: [
                    { value: "Male", label: "Male" },
                    { value: "Female", label: "Female" }
                ]
            },

            { path: "meta.referringDoctor", label: "Referred by", placeholder: "Ramzaan Hospital", span: "half" },
            { path: "meta.collectionDate", label: "Collection date", inputType: "date", span: "half" },
            { path: "meta.reportingDate", label: "Reporting date", inputType: "date", span: "half" },
            { path: "test.department", label: "Department", placeholder: "Department of Clinical Microbiology", span: "half" },

            { path: "test.specimen", label: "Specimen", placeholder: "Plasma", span: "half" },
            { path: "results.controlCt", label: "Control Ct", placeholder: "25.2", inputMode: "decimal", span: "half" },
            { path: "results.sampleCt", label: "Sample Ct", placeholder: "ND", span: "half" },
            {
                path: "results.result",
                label: "Result",
                type: "select",
                span: "half",
                options: [
                    { value: "Not Detected", label: "Not Detected" },
                    { value: "Detected", label: "Detected" }
                ]
            },

            { path: "notes.linearRange", label: "Linear range", placeholder: "205 IU/mL to 9.9 x 10^9 IU/mL", span: "full" },
            { path: "notes.method", label: "Test principle", type: "textarea", span: "full" },
            { path: "notes.note", label: "Note", type: "textarea", span: "full" },

            { path: "signatures.techName", label: "Sr. Lab Technologist name", placeholder: "Aquib Riyaz", span: "half" },
            { path: "signatures.consultantName", label: "Consultant Microbiologist name", placeholder: "Dr Shoaib Mohmad", span: "half" }
        ],
        getDefaultData() {
            return {
                patient: { patientId: "", name: "", age: "", gender: "Male" },
                meta: {
                    referringDoctor: "Ramzaan Hospital",
                    collectionDate: normalizeDateISO(new Date()),
                    reportingDate: normalizeDateISO(new Date())
                },
                test: {
                    title: "Real Time PCR for Hepatitis C RNA Viral Load",
                    specimen: "Plasma",
                    department: "Department of Clinical Microbiology"
                },
                results: { controlCt: "25.2", sampleCt: "ND", result: "Not Detected" },
                notes: {
                    linearRange: "205 IU/mL to 9.9 x 10^9 IU/mL",
                    method:
                        "This assay tests for HCV RNA using reverse transcriptase real time PCR. It amplifies a target region of the HCV genome using TAQMAN chemistry and reports threshold cycle (Ct). The target region is the 3' UTR of the HCV genome.",
                    note:
                        "A specimen reported as Not Detected cannot be concluded to be negative. Interpret results with clinical and other laboratory findings."
                },
                signatures: { techName: "Aquib Riyaz", consultantName: "Dr Shoaib Mohmad" }
            };
        },
        fileName(data) {
            const name = (data?.patient?.name || "patient").trim().replace(/\s+/g, "_");
            return `HCV_RNA_Viral_Load_${name}.pdf`;
        }
    },

    mtb_plus: {
        id: "mtb_plus",
        name: "MTB Plus (TB PCR)",
        shortLabel: "Real Time PCR for MTB complex",
        description: "Control Ct, Sample Ct, result, Ct ranges, and kit targets.",
        fields: [
            { path: "patient.name", label: "Patient name", required: true, placeholder: "Mr Raja Jehangir", span: "full" },
            { path: "patient.patientId", label: "Patient ID", placeholder: "L271122", span: "half" },
            { path: "patient.age", label: "Age", placeholder: "40", inputMode: "numeric", span: "half" },
            {
                path: "patient.gender",
                label: "Gender",
                type: "select",
                span: "half",
                options: [
                    { value: "Male", label: "Male" },
                    { value: "Female", label: "Female" }
                ]
            },

            { path: "meta.referringDoctor", label: "Referred by", placeholder: "Ramzaan Hospital", span: "half" },
            { path: "meta.collectionDate", label: "Collection date", inputType: "date", span: "half" },
            { path: "meta.reportingDate", label: "Reporting date", inputType: "date", span: "half" },
            { path: "test.department", label: "Department", placeholder: "Department of Clinical Microbiology", span: "half" },

            { path: "test.specimen", label: "Specimen", placeholder: "Sputum", span: "half" },
            { path: "results.controlCt", label: "Control Ct", placeholder: "28.5", inputMode: "decimal", span: "half" },
            { path: "results.sampleCt", label: "Sample Ct", placeholder: "ND", span: "half" },
            {
                path: "results.result",
                label: "Result",
                type: "select",
                span: "half",
                options: [
                    { value: "NOT DETECTED", label: "NOT DETECTED" },
                    { value: "DETECTED", label: "DETECTED" }
                ]
            },

            { path: "notes.lod", label: "Limit of detection", placeholder: "30 cells/mL", span: "full" },
            { path: "notes.method", label: "Test principle", type: "textarea", span: "full" },

            { path: "signatures.techName", label: "Sr. Lab Technologist name", placeholder: "Aquib Riyaz", span: "half" },
            { path: "signatures.consultantName", label: "Consultant Microbiologist name", placeholder: "Dr Shoaib Mohmad", span: "half" }
        ],
        getDefaultData() {
            return {
                patient: { patientId: "", name: "", age: "", gender: "Male" },
                meta: {
                    referringDoctor: "Ramzaan Hospital",
                    collectionDate: normalizeDateISO(new Date()),
                    reportingDate: normalizeDateISO(new Date())
                },
                test: {
                    title: "MTB plus (Real Time PCR test for Mycobacterium Tuberculosis Complex)",
                    specimen: "Sputum",
                    department: "Department of Clinical Microbiology"
                },
                results: { controlCt: "28.5", sampleCt: "ND", result: "NOT DETECTED" },
                notes: {
                    lod: "30 cells/mL for MTB Plus assay",
                    method:
                        "This assay detects MTB complex DNA by real time PCR. It amplifies MTB target regions using TAQMAN chemistry. Ct reflects threshold cycle in the amplification curve. Target sequences include nrdz and IS6110, selected for MTB complex and not for NTM strains."
                },
                signatures: { techName: "Aquib Riyaz", consultantName: "Dr Shoaib Mohmad" }
            };
        },
        fileName(data) {
            const name = (data?.patient?.name || "patient").trim().replace(/\s+/g, "_");
            return `MTB_Plus_${name}.pdf`;
        }
    }
};
