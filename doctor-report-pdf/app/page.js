"use client";

import { useMemo, useState } from "react";
import TemplateSelector from "../components/TemplateSelector";
import ReportForm from "../components/ReportForm";
import { TEMPLATES } from "../lib/templates";
import { useLocalStorageState } from "../lib/useLocalStorageState";
import { buildPdfBytes } from "../lib/pdf/buildPdfBytes";
import { downloadBlob, downloadJson } from "../lib/download";

export default function Page() {
  const templateOptions = useMemo(() => Object.values(TEMPLATES), []);
  const [templateId, setTemplateId] = useLocalStorageState("drp:selectedTemplateId", templateOptions[0].id);

  const selectedTemplate = useMemo(() => {
    return TEMPLATES[templateId] || templateOptions[0];
  }, [templateId, templateOptions]);

  const [formData, setFormData] = useLocalStorageState(
    `drp:formData:${selectedTemplate.id}`,
    selectedTemplate.getDefaultData()
  );

  const [busy, setBusy] = useState(false);
  const [lastFileName, setLastFileName] = useState("");

  function handleTemplateChange(nextId) {
    setTemplateId(nextId);
    const nextTemplate = TEMPLATES[nextId] || templateOptions[0];
    const storedKey = `drp:formData:${nextTemplate.id}`;
    try {
      const raw = localStorage.getItem(storedKey);
      if (raw) {
        setFormData(JSON.parse(raw));
      } else {
        setFormData(nextTemplate.getDefaultData());
      }
    } catch {
      setFormData(nextTemplate.getDefaultData());
    }
  }

  async function handleDownloadPdf() {
    setBusy(true);
    try {
      const bytes = await buildPdfBytes(selectedTemplate, formData);
      const fileName = selectedTemplate.fileName(formData);
      setLastFileName(fileName);
      downloadBlob(new Blob([bytes], { type: "application/pdf" }), fileName);
    } finally {
      setBusy(false);
    }
  }

  function handleDownloadJson() {
    const fileNameBase = selectedTemplate.fileName(formData).replace(/\.pdf$/i, "");
    const fileName = `${fileNameBase}.json`;
    downloadJson(
      {
        templateId: selectedTemplate.id,
        templateName: selectedTemplate.name,
        generatedAt: new Date().toISOString(),
        data: formData
      },
      fileName
    );
  }

  function handleReset() {
    setFormData(selectedTemplate.getDefaultData());
  }

  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-8">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-2xl font-semibold">Doctor Report PDF</div>
          <div className="text-sm text-slate-600">
            Pick a format. Fill the form. Download a PDF and a JSON file.
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleReset}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm hover:bg-slate-50"
            type="button"
          >
            Reset form
          </button>
          <button
            onClick={handleDownloadJson}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm hover:bg-slate-50"
            type="button"
          >
            Download JSON
          </button>
          <button
            onClick={handleDownloadPdf}
            disabled={busy}
            className="rounded-xl bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800 disabled:opacity-60"
            type="button"
          >
            {busy ? "Building PDF..." : "Download PDF"}
          </button>
        </div>
      </header>

      <section className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-sm font-semibold">Report type</div>
            <div className="mt-3">
              <TemplateSelector
                templates={templateOptions}
                value={selectedTemplate.id}
                onChange={handleTemplateChange}
              />
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
              <div className="font-semibold">Saved on this device</div>
              <div className="mt-1">
                Your inputs persist in local storage. One saved draft per report type.
              </div>
              {lastFileName ? (
                <div className="mt-2 text-xs text-slate-500">Last download: {lastFileName}</div>
              ) : null}
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-sm font-semibold">Print-ready output</div>
            <div className="mt-2 text-sm text-slate-600">
              The PDF uses a clean lab-report layout with consistent spacing and sections.
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-lg font-semibold">{selectedTemplate.name}</div>
                <div className="text-sm text-slate-600">{selectedTemplate.description}</div>
              </div>
            </div>

            <div className="mt-6">
              <ReportForm
                template={selectedTemplate}
                value={formData}
                onChange={setFormData}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
