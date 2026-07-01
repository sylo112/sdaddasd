"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  Check,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BusinessLead, ExportFormat } from "@/lib/types";

interface ExportButtonProps {
  businesses: BusinessLead[];
  disabled?: boolean;
}

export function ExportButton({
  businesses,
  disabled,
}: ExportButtonProps) {
  const [open, setOpen] = useState(false);
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const [done, setDone] = useState(false);

  const handleExport = async (format: ExportFormat) => {
    if (businesses.length === 0) return;
    setExporting(format);
    setDone(false);

    try {
      const response = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businesses: businesses.map((b) => ({
            name: b.name,
            category: b.categoryLabel,
            address: b.address,
            phone: b.phone,
            email: b.email,
            website: b.website,
            rating: b.rating,
            reviewCount: b.reviewCount,
            hasWebsite: b.websiteAnalysis?.hasWebsite ?? false,
            websiteQuality: b.websiteAnalysis?.qualityScore ?? null,
            leadScore: b.leadScore,
            mapsUrl: b.mapsUrl,
          })),
          format,
        }),
      });

      if (!response.ok) throw new Error("Export failed");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;

      const extensions: Record<ExportFormat, string> = {
        csv: "csv",
        excel: "xlsx",
        json: "json",
      };
      const mimes: Record<ExportFormat, string> = {
        csv: "text/csv",
        excel: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        json: "application/json",
      };

      a.download = `empresas.${extensions[format]}`;
      a.click();
      URL.revokeObjectURL(url);

      setDone(true);
      setTimeout(() => {
        setDone(false);
        setOpen(false);
      }, 1500);
    } catch (err) {
      console.error("Export error:", err);
    } finally {
      setExporting(null);
    }
  };

  const options: { format: ExportFormat; label: string; icon: React.ReactNode }[] = [
    {
      format: "csv",
      label: "CSV",
      icon: <FileText className="w-4 h-4" />,
    },
    {
      format: "excel",
      label: "Excel",
      icon: <FileSpreadsheet className="w-4 h-4" />,
    },
    {
      format: "json",
      label: "JSON",
      icon: <FileJson className="w-4 h-4" />,
    },
  ];

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        disabled={disabled || businesses.length === 0}
        onClick={() => setOpen(!open)}
        className="gap-2"
      >
        <Download className="w-4 h-4" />
        Exportar
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-40 rounded-xl border border-border bg-popover shadow-xl z-50 overflow-hidden"
          >
            {options.map((opt) => (
              <button
                key={opt.format}
                onClick={() => handleExport(opt.format)}
                disabled={exporting !== null}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-secondary transition-colors",
                  "disabled:opacity-50"
                )}
              >
                {exporting === opt.format ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : done ? (
                  <Check className="w-4 h-4 text-red-400" />
                ) : (
                  opt.icon
                )}
                {opt.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
