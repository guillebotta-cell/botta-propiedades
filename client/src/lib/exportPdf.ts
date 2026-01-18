import jsPDF from "jspdf";

interface Property {
  id: number;
  title: string;
  price: number;
  currency: string;
  propertyType: string;
  status: string;
  bedrooms?: number | null;
  bathrooms?: number | null;
  area?: number | null;
  address: string;
  city: string;
  neighborhood?: string | null;
  yearBuilt?: number | null;
  parkingSpaces?: number | null;
  hasPool?: boolean | null;
  hasGarden?: boolean | null;
  hasGarage?: boolean | null;
  hasSecurity?: boolean | null;
}

const formatPrice = (price: number, currency: string) => {
  return new Intl.NumberFormat("es-UY", {
    style: "currency",
    currency: currency === "USD" ? "USD" : "UYU",
    maximumFractionDigits: 0,
  }).format(price);
};

const formatBoolean = (value: boolean | null | undefined) => {
  return value === true ? "Sí" : "No";
};

export async function exportComparisonToPDF(properties: Property[]): Promise<void> {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const colWidth = (pageWidth - margin * 2 - 50) / properties.length;

  // Header
  doc.setFillColor(59, 130, 246); // Primary blue
  doc.rect(0, 0, pageWidth, 25, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("Botta Propiedades", margin, 16);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Comparación de Propiedades", pageWidth - margin - 60, 16);

  // Date
  const today = new Date().toLocaleDateString("es-UY", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  doc.setFontSize(8);
  doc.text(today, pageWidth - margin - 60, 21);

  // Reset text color
  doc.setTextColor(0, 0, 0);

  // Table setup
  let yPos = 35;
  const rowHeight = 8;
  const labelColWidth = 50;

  // Property titles row
  doc.setFillColor(243, 244, 246);
  doc.rect(margin, yPos, pageWidth - margin * 2, rowHeight * 2, "F");

  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("Propiedad", margin + 2, yPos + 5);

  properties.forEach((property, index) => {
    const xPos = margin + labelColWidth + index * colWidth;
    const title = property.title.length > 25 ? property.title.substring(0, 25) + "..." : property.title;
    doc.text(title, xPos + 2, yPos + 5);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    const location = property.neighborhood 
      ? `${property.neighborhood}, ${property.city}` 
      : property.city;
    const locationTruncated = location.length > 30 ? location.substring(0, 30) + "..." : location;
    doc.text(locationTruncated, xPos + 2, yPos + 11);
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
  });

  yPos += rowHeight * 2 + 2;

  // Data rows
  const rows = [
    {
      label: "Precio",
      getValue: (p: Property) => formatPrice(p.price, p.currency),
      highlight: true,
    },
    {
      label: "Tipo",
      getValue: (p: Property) => p.propertyType.charAt(0).toUpperCase() + p.propertyType.slice(1),
    },
    {
      label: "Estado",
      getValue: (p: Property) => p.status === "venta" ? "En Venta" : "En Alquiler",
    },
    {
      label: "Dormitorios",
      getValue: (p: Property) => p.bedrooms?.toString() || "-",
    },
    {
      label: "Baños",
      getValue: (p: Property) => p.bathrooms?.toString() || "-",
    },
    {
      label: "Superficie",
      getValue: (p: Property) => p.area ? `${p.area} m²` : "-",
    },
    {
      label: "Año construcción",
      getValue: (p: Property) => p.yearBuilt?.toString() || "-",
    },
    {
      label: "Estacionamiento",
      getValue: (p: Property) => p.parkingSpaces ? `${p.parkingSpaces} lugar${p.parkingSpaces > 1 ? "es" : ""}` : "-",
    },
    {
      label: "Dirección",
      getValue: (p: Property) => {
        const addr = p.address;
        return addr.length > 35 ? addr.substring(0, 35) + "..." : addr;
      },
    },
  ];

  // Amenities section header
  const amenitiesStartIndex = rows.length;

  const amenityRows = [
    { label: "Piscina", getValue: (p: Property) => formatBoolean(p.hasPool) },
    { label: "Jardín", getValue: (p: Property) => formatBoolean(p.hasGarden) },
    { label: "Garaje", getValue: (p: Property) => formatBoolean(p.hasGarage) },
    { label: "Seguridad", getValue: (p: Property) => formatBoolean(p.hasSecurity) },
  ];

  // Price per m² row
  const pricePerM2Row = {
    label: "Precio por m²",
    getValue: (p: Property) => {
      if (p.area && p.area > 0) {
        return formatPrice(Math.round(p.price / p.area), p.currency) + "/m²";
      }
      return "-";
    },
    highlight: true,
  };

  // Draw data rows
  rows.forEach((row, rowIndex) => {
    const isEven = rowIndex % 2 === 0;
    if (isEven) {
      doc.setFillColor(249, 250, 251);
      doc.rect(margin, yPos, pageWidth - margin * 2, rowHeight, "F");
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text(row.label, margin + 2, yPos + 5.5);

    doc.setTextColor(0, 0, 0);
    if (row.highlight) {
      doc.setFont("helvetica", "bold");
    }

    properties.forEach((property, index) => {
      const xPos = margin + labelColWidth + index * colWidth;
      doc.text(row.getValue(property), xPos + 2, yPos + 5.5);
    });

    yPos += rowHeight;
  });

  // Amenities header
  yPos += 3;
  doc.setFillColor(229, 231, 235);
  doc.rect(margin, yPos, pageWidth - margin * 2, rowHeight, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(55, 65, 81);
  doc.text("AMENIDADES", margin + 2, yPos + 5.5);
  yPos += rowHeight;

  // Amenity rows
  amenityRows.forEach((row, rowIndex) => {
    const isEven = rowIndex % 2 === 0;
    if (isEven) {
      doc.setFillColor(249, 250, 251);
      doc.rect(margin, yPos, pageWidth - margin * 2, rowHeight, "F");
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text(row.label, margin + 2, yPos + 5.5);

    doc.setTextColor(0, 0, 0);
    properties.forEach((property, index) => {
      const xPos = margin + labelColWidth + index * colWidth;
      const value = row.getValue(property);
      if (value === "Sí") {
        doc.setTextColor(34, 197, 94); // Green
      } else {
        doc.setTextColor(156, 163, 175); // Gray
      }
      doc.text(value, xPos + 2, yPos + 5.5);
    });

    yPos += rowHeight;
  });

  // Price per m² row
  yPos += 3;
  doc.setFillColor(239, 246, 255);
  doc.rect(margin, yPos, pageWidth - margin * 2, rowHeight, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(107, 114, 128);
  doc.text(pricePerM2Row.label, margin + 2, yPos + 5.5);

  doc.setTextColor(59, 130, 246);
  properties.forEach((property, index) => {
    const xPos = margin + labelColWidth + index * colWidth;
    doc.text(pricePerM2Row.getValue(property), xPos + 2, yPos + 5.5);
  });

  // Footer
  yPos = pageHeight - 15;
  doc.setDrawColor(229, 231, 235);
  doc.line(margin, yPos, pageWidth - margin, yPos);

  doc.setFontSize(7);
  doc.setTextColor(156, 163, 175);
  doc.setFont("helvetica", "normal");
  doc.text(
    "Este documento es solo informativo. Los datos pueden variar. Consulte con un agente para información actualizada.",
    margin,
    yPos + 5
  );
  doc.text(
    "bottapropiedades.com.uy",
    pageWidth - margin - 35,
    yPos + 5
  );

  // Save the PDF
  const fileName = `comparacion-propiedades-${new Date().toISOString().split("T")[0]}.pdf`;
  doc.save(fileName);
}
