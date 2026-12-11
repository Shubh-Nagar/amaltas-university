// Registration sheets are Google Forms exports living in public/assets — the
// header names below were read directly from those files.
//
// Each nameBox is calibrated (PDF points, bottom-left origin) to its own
// template's blank "This is to certify that ______" line — the two designs
// differ, so they are NOT interchangeable. Recalibrate if a template is
// replaced with a different layout.
export const WORKSHOPS = {
  ICD11: {
    label: "ICD-11 Workshop (9th – 10th December 2026)",
    // Transcribed from the signed attendance sheet: name + email only, with
    // titles stripped (the template already prints "Dr./Mr./Ms.").
    excelPath: "/assets/ICD-11%20Workshop.xlsx",
    templatePath: "/assets/certificate/ICD-11%20Workshop.pdf",
    nameKey: "Full Name",
    emailKey: "Email",
    // Alegreya Bold Italic (the template's serif) in near-black.
    fontPath: "/assets/certificate/fonts/Alegreya-BoldItalic.ttf",
    textColor: [0.1, 0.1, 0.1],
    // 1500×1060.5 pt page from a 2000×1414 px image (1 px = 0.75 pt); the
    // line after "Dr./Mr./Ms." spans x ≈ 383–1375 pt at y ≈ 553 pt.
    nameBox: {
      textCenterX: 880,
      baselineY: 568,
      maxWidth: 920,
      maxFontSize: 50,
      minFontSize: 16,
    },
  },
  ACCLMPCON_CRM: {
    label: "ACCLMPCON 13th Pre-Conference CME – The Cardio-Renal-Metabolic (CRM) Continuum",
    // Trimmed copy of the ticket-buyer list: name + email only (no phones).
    excelPath: "/assets/ACCLMPCON%20CRM%20CME.xlsx",
    templatePath: "/assets/certificate/ACCLMPCON%20CRM%20CME.pdf",
    nameKey: "Full Name",
    emailKey: "Email",
    // Serif bold in the template's dark navy, like its body text.
    font: "TimesRomanBold",
    textColor: [0.11, 0.15, 0.33],
    // 1200×847.5 pt page built from a 1600×1130 px image (1 px = 0.75 pt);
    // the name sits between "This is to certify that" and the diamond rule
    // (rule spans x ≈ 205–995 pt at y ≈ 418 pt).
    nameBox: {
      textCenterX: 600,
      baselineY: 432,
      maxWidth: 720,
      maxFontSize: 30,
      minFontSize: 14,
    },
  },
  ICAAICON_TC: {
    label: "ICAAICON 2026 – Tobacco Cessation Workshop",
    excelPath: "/assets/ICAAICON%20Tobacco%20Cessation.xlsx",
    templatePath: "/assets/certificate/ICAAICON%20Tobacco%20Cessation.pdf",
    nameKey: "Full Name",
    emailKey: "Email ID",
    // 960×720 pt page built from a 1280×960 px image (1 px = 0.75 pt); the
    // blank line spans x 160–799 at y ≈ 262.
    nameBox: {
      textCenterX: 480,
      baselineY: 270,
      maxWidth: 600,
      maxFontSize: 26,
      minFontSize: 12,
    },
  },
  ICAAICON_PR: {
    label: "ICAAICON 2026 – Pulmonary Rehabilitation Workshop",
    excelPath: "/assets/ICAAICAON%20Pulmonary%20Rehabilitation.xlsx",
    templatePath: "/assets/certificate/ICAAICON%20Pulmonary%20Rehabilitation.pdf",
    nameKey: "Full Name",
    // The sheet also has a mostly-empty "Email Address" column; "Email" is
    // the one filled in for every registrant.
    emailKey: "Email",
    // Same 960×720 pt layout as the Tobacco Cessation template; the blank
    // line spans x 160–799 at y ≈ 262.
    nameBox: {
      textCenterX: 480,
      baselineY: 270,
      maxWidth: 600,
      maxFontSize: 26,
      minFontSize: 12,
    },
  },
  GCP: {
    label: "GCP Workshop",
    excelPath: "/assets/GCP%20Workshop.xlsx",
    templatePath: "/assets/certificate/GCP.pdf",
    nameKey: "Full Name",
    emailKey: "Email Address",
    nameBox: {
      textCenterX: 470, // horizontal center of the blank line, for centering the name
      baselineY: 311,   // baseline the printed name sits on, above the underline
      maxWidth: 370,    // shrink font until the name fits this width
      maxFontSize: 20,
      minFontSize: 10,
    },
  },
  ICF: {
    label: "ICF Workshop",
    excelPath: "/assets/ICF%20Workshop.xlsx",
    templatePath: "/assets/certificate/ICF.pdf",
    nameKey: "Name",
    emailKey: "Email Address",
    nameBox: {
      textCenterX: 413,
      baselineY: 348, // above the underline
      maxWidth: 340,
      maxFontSize: 20,
      minFontSize: 10,
    },
  },
  NPW: {
    label: "National Pharmacovigilance Week",
    excelPath: "/assets/National%20Pharmacovigilance%20Week.xlsx",
    templatePath: "/assets/certificate/National%20Pharmacovigilance%20Week.pdf",
    nameKey: "Full Name",
    emailKey: "Email",
    // This template's MediaBox starts at y=8.58, so PDF y = 604.08 − the y a
    // viewer/PyMuPDF reports from the top.
    nameBoxes: [
      {
        textCenterX: 468, // the "Dr./Mr./Ms. ____" line runs x 288–648
        baselineY: 375,   // clears the underline, descenders included
        maxWidth: 340,
        maxFontSize: 20,
        minFontSize: 10,
      },
      {
        textCenterX: 377, // pledge line: "I, Dr./Mr./Ms.……," dots run x 171–583
        baselineY: 226,   // clears the dots (their baseline is ≈221), descenders included
        maxWidth: 380,
        maxFontSize: 16,  // matches the surrounding 16pt pledge text
        minFontSize: 9,
      },
    ],
  },
};
