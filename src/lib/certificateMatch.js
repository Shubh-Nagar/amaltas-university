import * as XLSX from "xlsx";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";

// Gmail ignores dots in the username (a.b@gmail.com == ab@gmail.com), so
// strip them there — handwritten sheets often leave dots ambiguous.
function normalizeEmail(v) {
  const e = String(v || "").trim().toLowerCase().replace(/\s+/g, "");
  const [user, domain] = e.split("@");
  if (domain === "gmail.com" || domain === "googlemail.com") {
    return `${user.replace(/\./g, "")}@gmail.com`;
  }
  return e;
}

// Looks up registrants in the workshop's Excel sheet by email. Several people
// sometimes registered under one shared email, so every matching row is
// returned (empty array if none).
export async function findRegistrants(workshop, email) {
  const res = await fetch(workshop.excelPath);
  if (!res.ok) throw new Error("Could not load the registrant list");
  const buf = await res.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array", cellDates: true });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

  const targetEmail = normalizeEmail(email);

  return rows.filter((row) => normalizeEmail(row[workshop.emailKey]) === targetEmail);
}

// Loads the workshop's certificate template and stamps the matched
// registrant's name onto its blank name line, returning the resulting PDF
// as a Blob.
export async function generateCertificate(workshop, fullName) {
  const res = await fetch(workshop.templatePath);
  const templateBytes = await res.arrayBuffer();

  // A missing static file on some SPA hosts still resolves with a 200
  // (index.html served as a fallback), so a status check alone isn't
  // reliable — confirm the bytes actually start with a PDF header.
  const header = new TextDecoder().decode(templateBytes.slice(0, 5));
  if (!res.ok || header !== "%PDF-") {
    throw new Error("The certificate for this workshop isn't available yet. Please contact the administration office.");
  }


  const pdfDoc = await PDFDocument.load(templateBytes);
  const page = pdfDoc.getPage(0);
  // A workshop can pick a standard font (e.g. "TimesRomanBold") or a
  // `fontPath`, and an RGB
  // colour (0–1) to match its template's lettering; default is Helvetica Bold.
  // `fontPath` embeds a custom TTF (to match the template's own typeface).
  let font;
  if (workshop.fontPath) {
    pdfDoc.registerFontkit(fontkit);
    const fontRes = await fetch(workshop.fontPath);
    if (!fontRes.ok) throw new Error("Could not load the certificate font");
    // Variable fonts don't survive subsetting reliably, so embed whole.
    font = await pdfDoc.embedFont(await fontRes.arrayBuffer(), { subset: false });
  } else {
    font = await pdfDoc.embedFont(StandardFonts[workshop.font] || StandardFonts.HelveticaBold);
  }
  const [r, g, b] = workshop.textColor || [0.08, 0.08, 0.08];

  // A template may have more than one blank for the name (e.g. a pledge line).
  const boxes = workshop.nameBoxes || [workshop.nameBox];

  for (const { textCenterX, baselineY, maxWidth, maxFontSize, minFontSize } of boxes) {
    let fontSize = maxFontSize;
    while (fontSize > minFontSize && font.widthOfTextAtSize(fullName, fontSize) > maxWidth) {
      fontSize -= 1;
    }
    const textWidth = font.widthOfTextAtSize(fullName, fontSize);

    page.drawText(fullName, {
      x: textCenterX - textWidth / 2,
      y: baselineY,
      size: fontSize,
      font,
      color: rgb(r, g, b),
    });
  }

  const bytes = await pdfDoc.save();
  return new Blob([bytes], { type: "application/pdf" });
}
