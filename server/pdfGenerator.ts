import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { marked } from "marked";

interface PDFOptions {
  title: string;
  author?: string;
  subject?: string;
  content: string; // Markdown content
}

/**
 * Génère un PDF professionnel à partir de contenu Markdown
 */
export async function generatePDF(options: PDFOptions): Promise<Uint8Array> {
  const { title, author, subject, content } = options;

  // Créer un nouveau document PDF
  const pdfDoc = await PDFDocument.create();
  
  // Définir les métadonnées
  pdfDoc.setTitle(title);
  if (author) pdfDoc.setAuthor(author);
  if (subject) pdfDoc.setSubject(subject);
  pdfDoc.setCreator("BilanCompetence.AI");
  pdfDoc.setProducer("BilanCompetence.AI");
  pdfDoc.setCreationDate(new Date());

  // Charger les polices
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  // Dimensions de la page A4
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 50;
  const contentWidth = pageWidth - 2 * margin;

  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let yPosition = pageHeight - margin;

  // Couleurs
  const primaryColor = rgb(0.2, 0.3, 0.8); // Bleu professionnel
  const textColor = rgb(0.1, 0.1, 0.1); // Noir légèrement atténué
  const lightGray = rgb(0.9, 0.9, 0.9);

  // En-tête avec logo et titre
  page.drawRectangle({
    x: 0,
    y: pageHeight - 80,
    width: pageWidth,
    height: 80,
    color: primaryColor,
  });

  page.drawText(title, {
    x: margin,
    y: pageHeight - 50,
    size: 24,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  yPosition = pageHeight - 100;

  // Convertir le Markdown en texte brut avec formatage basique
  const lines = content.split("\n");
  
  for (const line of lines) {
    // Vérifier si on a besoin d'une nouvelle page
    if (yPosition < margin + 50) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      yPosition = pageHeight - margin;
    }

    let fontSize = 11;
    let font = fontRegular;
    let color = textColor;
    let text = line;

    // Titre de niveau 1 (# Titre)
    if (line.startsWith("# ")) {
      text = line.substring(2);
      fontSize = 18;
      font = fontBold;
      color = primaryColor;
      yPosition -= 10; // Espace avant
    }
    // Titre de niveau 2 (## Titre)
    else if (line.startsWith("## ")) {
      text = line.substring(3);
      fontSize = 16;
      font = fontBold;
      color = primaryColor;
      yPosition -= 8;
    }
    // Titre de niveau 3 (### Titre)
    else if (line.startsWith("### ")) {
      text = line.substring(4);
      fontSize = 14;
      font = fontBold;
      yPosition -= 6;
    }
    // Liste à puces (- item ou * item)
    else if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
      text = "• " + line.trim().substring(2);
      fontSize = 11;
    }
    // Texte en gras (**texte**)
    else if (line.includes("**")) {
      text = line.replace(/\*\*(.*?)\*\*/g, "$1");
      font = fontBold;
    }
    // Texte en italique (*texte*)
    else if (line.includes("*")) {
      text = line.replace(/\*(.*?)\*/g, "$1");
      font = fontItalic;
    }

    // Gérer les lignes vides
    if (text.trim() === "") {
      yPosition -= 8;
      continue;
    }

    // Découper le texte en plusieurs lignes si nécessaire
    const words = text.split(" ");
    let currentLine = "";
    
    for (const word of words) {
      const testLine = currentLine + (currentLine ? " " : "") + word;
      const textWidth = font.widthOfTextAtSize(testLine, fontSize);
      
      if (textWidth > contentWidth) {
        // Dessiner la ligne actuelle
        if (currentLine) {
          page.drawText(currentLine, {
            x: margin,
            y: yPosition,
            size: fontSize,
            font: font,
            color: color,
          });
          yPosition -= fontSize + 4;
          
          // Vérifier si on a besoin d'une nouvelle page
          if (yPosition < margin + 50) {
            page = pdfDoc.addPage([pageWidth, pageHeight]);
            yPosition = pageHeight - margin;
          }
        }
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    
    // Dessiner la dernière ligne
    if (currentLine) {
      page.drawText(currentLine, {
        x: margin,
        y: yPosition,
        size: fontSize,
        font: font,
        color: color,
      });
      yPosition -= fontSize + 6;
    }
  }

  // Pied de page sur toutes les pages
  const pages = pdfDoc.getPages();
  pages.forEach((p, index) => {
    p.drawText(`Page ${index + 1} sur ${pages.length}`, {
      x: pageWidth / 2 - 30,
      y: 30,
      size: 9,
      font: fontRegular,
      color: rgb(0.5, 0.5, 0.5),
    });
    
    p.drawText("Généré par BilanCompetence.AI", {
      x: margin,
      y: 30,
      size: 8,
      font: fontRegular,
      color: rgb(0.5, 0.5, 0.5),
    });
    
    p.drawText(new Date().toLocaleDateString("fr-FR"), {
      x: pageWidth - margin - 80,
      y: 30,
      size: 8,
      font: fontRegular,
      color: rgb(0.5, 0.5, 0.5),
    });
  });

  // Retourner le PDF en bytes
  return await pdfDoc.save();
}

/**
 * Génère un document de synthèse de bilan
 */
export async function generateBilanSynthesePDF(data: {
  beneficiaireName: string;
  consultantName: string;
  bilanTitle: string;
  dateDebut: Date;
  dateFin?: Date;
  synthese: string; // Contenu Markdown
}): Promise<Uint8Array> {
  const content = `
# Document de Synthèse - Bilan de Compétences

## Informations générales

**Bénéficiaire :** ${data.beneficiaireName}

**Consultant :** ${data.consultantName}

**Titre du bilan :** ${data.bilanTitle}

**Date de début :** ${data.dateDebut.toLocaleDateString("fr-FR")}

${data.dateFin ? `**Date de fin :** ${data.dateFin.toLocaleDateString("fr-FR")}` : ""}

---

${data.synthese}
`;

  return await generatePDF({
    title: `Synthèse - ${data.bilanTitle}`,
    author: data.consultantName,
    subject: "Document de synthèse du bilan de compétences",
    content,
  });
}

/**
 * Génère un plan d'action personnalisé
 */
export async function generatePlanActionPDF(data: {
  beneficiaireName: string;
  bilanTitle: string;
  objectifs: string[];
  actions: Array<{
    titre: string;
    description: string;
    echeance?: string;
    priorite: "haute" | "moyenne" | "basse";
  }>;
}): Promise<Uint8Array> {
  const actionsContent = data.actions
    .map(
      (action, index) =>
        `
### ${index + 1}. ${action.titre}

**Priorité :** ${action.priorite === "haute" ? "🔴 Haute" : action.priorite === "moyenne" ? "🟡 Moyenne" : "🟢 Basse"}

${action.echeance ? `**Échéance :** ${action.echeance}` : ""}

${action.description}
`
    )
    .join("\n");

  const content = `
# Plan d'Action Personnalisé

## Bénéficiaire

${data.beneficiaireName}

## Objectifs

${data.objectifs.map((obj, i) => `${i + 1}. ${obj}`).join("\n")}

---

## Actions à mettre en œuvre

${actionsContent}

---

## Suivi et évaluation

Ce plan d'action sera revu régulièrement avec votre consultant pour ajuster les priorités et mesurer les progrès accomplis.
`;

  return await generatePDF({
    title: `Plan d'Action - ${data.bilanTitle}`,
    author: data.beneficiaireName,
    subject: "Plan d'action personnalisé",
    content,
  });
}
