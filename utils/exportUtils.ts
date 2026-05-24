/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { jsPDF } from "jspdf";
import { Document, Packer, Paragraph, TextRun, ImageRun, AlignmentType, HeadingLevel } from "docx";
import pptxgen from "pptxgenjs";

/**
 * Converts a base64 string directly to a Uint8Array.
 * Handles optionally stripping helper headers.
 */
function base64ToUint8Array(base64: string): Uint8Array {
  const cleanBase64 = base64.replace(/^data:image\/\w+;base64,/, "");
  const raw = window.atob(cleanBase64);
  const rawLength = raw.length;
  const array = new Uint8Array(new ArrayBuffer(rawLength));
  for (let i = 0; i < rawLength; i++) {
    array[i] = raw.charCodeAt(i);
  }
  return array;
}

/**
 * Export a beautiful interactive report as a PDF using jsPDF.
 */
export function exportToPDF(
  filename: string,
  title: string,
  subtitle: string,
  base64Image: string,
  details: string[] = []
) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  // Dark Theme Executive Header Accent
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, width, 55, "F");

  // Glowing boundary accent
  doc.setFillColor(99, 102, 241); // indigo-500 tint
  doc.rect(0, 54, width, 1.5, "F");

  // Title block
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text(title, 20, 24);

  // Subtitle/Source
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text(subtitle, 20, 34);

  const timestamp = `Platform Export Date: ${new Date().toLocaleDateString()} (UTC)`;
  doc.text(timestamp, 20, 41);

  // Main visual layout heading
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text("TECHNICAL ARCHITECTURE & SCHEMATICS", 20, 70);

  // Picture frame
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setLineWidth(0.5);
  doc.rect(19.5, 74.5, width - 40 + 1, 95 + 1);

  // Add the base64 SVG/PNG visual
  try {
    const cleanedImage = base64Image.startsWith("data:")
      ? base64Image
      : `data:image/png;base64,${base64Image}`;
    doc.addImage(cleanedImage, "PNG", 20, 75, width - 40, 95);
  } catch (err) {
    console.error("PDF image injection failure:", err);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(10);
    doc.setTextColor(239, 68, 68);
    doc.text("[Visual blueprint component unavailable in offline PDF]", 20, 110);
  }

  // Specifications list
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text("METADATA SPECIFICATION BRIEF", 20, 185);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85); // slate-700

  let yPos = 195;
  details.forEach((line) => {
    if (yPos > height - 20) {
      doc.addPage();
      yPos = 25;
    }
    const cleanLine = line.startsWith("- ") ? line : `- ${line}`;
    const splitText = doc.splitTextToSize(cleanLine, width - 40);
    splitText.forEach((paragraph: string) => {
      doc.text(paragraph, 20, yPos);
      yPos += 6;
    });
  });

  // Stamp headers and footers across all compilation pages
  const totalPages = doc.internal.pages.length - 1;
  for (let idx = 1; idx <= totalPages; idx++) {
    doc.setPage(idx);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    
    // Line separator above footer
    doc.setDrawColor(241, 245, 249);
    doc.line(20, height - 12, width - 20, height - 12);
    
    doc.text(`Link2Ink Studio | Professional Documentation System`, 20, height - 8);
    doc.text(`Page ${idx} of ${totalPages}`, width - 35, height - 8);
  }

  doc.save(filename);
}

/**
 * Export a beautiful Docx Word report using Microsoft Word.
 */
export async function exportToDOCX(
  filename: string,
  title: string,
  subtitle: string,
  base64Image: string,
  details: string[] = []
) {
  let imageRun: ImageRun | undefined;
  
  try {
    const cleanImageBytes = base64ToUint8Array(base64Image);
    imageRun = new ImageRun({
      data: cleanImageBytes,
      transformation: {
        width: 550,
        height: 380,
      },
    });
  } catch (err) {
    console.error("Docx base64 convert failing:", err);
  }

  const sectionsListChildren: any[] = [
    new Paragraph({
      text: title.toUpperCase(),
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 200, after: 120 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: subtitle,
          italic: true,
          color: "64748B",
          size: 24,
        }),
      ],
      spacing: { after: 150 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Export Reference: Link2Ink Intelligence Core • ${new Date().toLocaleDateString()}`,
          size: 18,
          color: "94A3B8",
        }),
      ],
      spacing: { after: 300 },
    }),
    new Paragraph({
      text: "1. DATA FLOW VISUAL blueprint",
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 240, after: 120 },
    }),
  ];

  if (imageRun) {
    sectionsListChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [imageRun],
        spacing: { after: 300 },
      })
    );
  } else {
    sectionsListChildren.push(
      new Paragraph({
        children: [
          new TextRun({
            text: "[Refer to companion model diagram attachment in workspace directory]",
            color: "EF4444",
            italic: true,
          })
        ],
        spacing: { after: 200 },
      })
    );
  }

  sectionsListChildren.push(
    new Paragraph({
      text: "2. STRUCTURAL BREAKDOWN AND ANALYSIS",
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 240, after: 120 },
    })
  );

  details.forEach(bullet => {
    const cleanBullet = bullet.startsWith("- ") ? bullet.substring(2) : bullet;
    sectionsListChildren.push(
      new Paragraph({
        bullet: {
          level: 0,
        },
        children: [
          new TextRun({
            text: cleanBullet,
            size: 22,
          }),
        ],
        spacing: { after: 100 },
      })
    );
  });

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: sectionsListChildren,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export customized PowerPoint Slide Deck or Template (.pptx / .pot)
 */
export function exportToPPTX(
  filename: string,
  title: string,
  subtitle: string,
  base64Image: string,
  details: string[] = [],
  isTemplate: boolean = false
) {
  const pptx = new pptxgen();

  pptx.defineSlideMaster({
    title: "LINK2INK_EXECUTIVE",
    background: { color: "0B0F19" }, // Dark charcoal/navy canvas
    slideNumber: { x: 9.3, y: 7.2, fontSize: 10, color: "475569" },
    margin: [0.5, 0.5, 0.5, 0.5],
  });

  // Cover Slide
  const slide1 = pptx.addSlide({ masterName: "LINK2INK_EXECUTIVE" });

  // Neon style accent lines
  slide1.addShape(pptx.shapes.RECTANGLE, {
    x: 0, y: 0, w: "100%", h: 0.12, fill: { color: "6366F1" } // indigo line
  });

  slide1.addText("LINK2INK STUDIO DOCUMENTATION OUTLINE", {
    x: 0.8, y: 1.6, fontSize: 13, bold: true, color: "818CF8", fontFace: "Segoe UI"
  });

  const cleanTitle = isTemplate ? `${title} (Document Template)` : title;
  slide1.addText(cleanTitle.toUpperCase(), {
    x: 0.8, y: 2.3, w: 8.5, fontSize: 32, bold: true, color: "FFFFFF", fontFace: "Segoe UI"
  });

  slide1.addText(subtitle, {
    x: 0.8, y: 3.6, w: 8.5, fontSize: 15, color: "94A3B8", fontFace: "Segoe UI"
  });

  slide1.addText(`Document Scope: AI Interactive Generation • ${new Date().toLocaleDateString()}`, {
    x: 0.8, y: 5.8, fontSize: 11, color: "475569", fontFace: "Courier New"
  });

  // Slide 2: Graphic Diagram
  const slide2 = pptx.addSlide({ masterName: "LINK2INK_EXECUTIVE" });
  slide2.addText("PRIMARY SCHEMATIC BLUEPRINT", {
    x: 0.8, y: 0.5, fontSize: 18, bold: true, color: "FFFFFF", fontFace: "Segoe UI"
  });

  try {
    const cleanedImage = base64Image.startsWith("data:")
      ? base64Image
      : `data:image/png;base64,${base64Image}`;
      
    slide2.addImage({
      data: cleanedImage,
      x: 1.0,
      y: 1.2,
      w: 8.0,
      h: 5.5
    });
  } catch (err) {
    console.error("PPTX render error", err);
    slide2.addText("[IMAGE COMPONENT FAILURE]", { x: 1.0, y: 2.0, color: "EF4444" });
  }

  // Slide 3+: Analysis Details
  const limitBullets = 4;
  const groups: string[][] = [];
  for (let idx = 0; idx < details.length; idx += limitBullets) {
    groups.push(details.slice(idx, idx + limitBullets));
  }

  groups.forEach((group, index) => {
    const slide = pptx.addSlide({ masterName: "LINK2INK_EXECUTIVE" });
    slide.addText(`COMPREHENSIVE SPECIFICATION (SEC ${index + 1})`, {
      x: 0.8, y: 0.5, fontSize: 18, bold: true, color: "FFFFFF", fontFace: "Segoe UI"
    });

    group.forEach((bullet, bIdx) => {
      const cleanLine = bullet.startsWith("- ") ? bullet.substring(2) : bullet;
      slide.addText(`•  ${cleanLine}`, {
        x: 0.8,
        y: 1.4 + (bIdx * 1.0),
        w: 8.5,
        fontSize: 14,
        color: "E2E8F0",
        fontFace: "Segoe UI"
      });
    });
  });

  pptx.writeFile({ fileName: filename });
}

/**
 * Native Text File Exporter
 */
export function exportToTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
