// ─── Export API Route ───
// POST /api/export
// Body: { businesses: object[], format: "csv" | "excel" | "json" }

import { NextRequest, NextResponse } from "next/server";

interface ExportBusiness {
  name: string;
  category: string;
  address: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  rating: number | null;
  reviewCount: number;
  hasWebsite: boolean;
  websiteQuality: number | null;
  leadScore: number;
  mapsUrl: string;
}

export async function POST(request: NextRequest) {
  try {
    const { businesses, format } = await request.json();

    if (!Array.isArray(businesses) || businesses.length === 0) {
      return NextResponse.json(
        { error: "No hay datos para exportar" },
        { status: 400 }
      );
    }

    switch (format) {
      case "csv":
        return exportCSV(businesses);
      case "excel":
        return exportExcel(businesses);
      case "json":
        return exportJSON(businesses);
      default:
        return NextResponse.json(
          { error: `Formato no soportado: ${format}` },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      { error: "Error al exportar los datos" },
      { status: 500 }
    );
  }
}

/**
 * Export as CSV (Excel-compatible with BOM for UTF-8).
 */
function exportCSV(businesses: ExportBusiness[]) {
  const headers = [
    "Nombre",
    "Categoría",
    "Dirección",
    "Teléfono",
    "Email",
    "Sitio Web",
    "Valoración",
    "Reseñas",
    "Tiene Web",
    "Calidad Web",
    "Lead Score",
    "Google Maps",
  ];

  const escapeCsv = (val: string | null | number): string => {
    if (val === null || val === undefined) return "";
    const str = String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = businesses.map((b) =>
    [
      b.name,
      b.category,
      b.address,
      b.phone || "",
      b.email || "",
      b.website || "",
      b.rating ?? "",
      b.reviewCount,
      b.hasWebsite ? "Sí" : "No",
      b.websiteQuality ?? "",
      b.leadScore,
      b.mapsUrl,
    ]
      .map(escapeCsv)
      .join(",")
  );

  // BOM for Excel UTF-8 compatibility
  const bom = "\uFEFF";
  const csv = bom + [headers.join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="empresas.csv"`,
    },
  });
}

/**
 * Export as XLSX (simple XML-based Excel format).
 * Uses Office Open XML Spreadsheet format for better compatibility.
 */
function exportExcel(businesses: ExportBusiness[]) {
  const headers = [
    "Nombre",
    "Categoría",
    "Dirección",
    "Teléfono",
    "Email",
    "Sitio Web",
    "Valoración",
    "Reseñas",
    "Tiene Web",
    "Calidad Web",
    "Lead Score",
    "Google Maps",
  ];

  const escapeXml = (val: string): string =>
    val
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const cellValue = (val: string | null | number): string => {
    if (val === null || val === undefined) return "";
    if (typeof val === "number") return String(val);
    return escapeXml(String(val));
  };

  // Build simple XLSX (actually XLS XML for broad compatibility)
  const rows = businesses.map((b) => `
    <Row>
      <Cell><Data ss:Type="String">${cellValue(b.name)}</Data></Cell>
      <Cell><Data ss:Type="String">${cellValue(b.category)}</Data></Cell>
      <Cell><Data ss:Type="String">${cellValue(b.address)}</Data></Cell>
      <Cell><Data ss:Type="String">${cellValue(b.phone || "")}</Data></Cell>
      <Cell><Data ss:Type="String">${cellValue(b.email || "")}</Data></Cell>
      <Cell><Data ss:Type="String">${cellValue(b.website || "")}</Data></Cell>
      <Cell><Data ss:Type="Number">${b.rating ?? ""}</Data></Cell>
      <Cell><Data ss:Type="Number">${b.reviewCount}</Data></Cell>
      <Cell><Data ss:Type="String">${b.hasWebsite ? "Sí" : "No"}</Data></Cell>
      <Cell><Data ss:Type="Number">${b.websiteQuality ?? ""}</Data></Cell>
      <Cell><Data ss:Type="Number">${b.leadScore}</Data></Cell>
      <Cell><Data ss:Type="String">${cellValue(b.mapsUrl)}</Data></Cell>
    </Row>`);

  const headerRow = headers.map((h) => `<Cell><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`).join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Worksheet ss:Name="Empresas">
    <Table>
      <Row>${headerRow}</Row>
      ${rows.join("")}
    </Table>
  </Worksheet>
</Workbook>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/vnd.ms-excel; charset=utf-8",
      "Content-Disposition": `attachment; filename="empresas.xls"`,
    },
  });
}

/**
 * Export as JSON.
 */
function exportJSON(businesses: ExportBusiness[]) {
  const json = JSON.stringify(businesses, null, 2);

  return new NextResponse(json, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="empresas.json"`,
    },
  });
}
