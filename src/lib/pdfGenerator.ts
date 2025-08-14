import { jsPDF } from "jspdf";
import type { AnalysisHistoryItem } from "@/services/historyService";

export const generateCertificatePdf = (item: Omit<AnalysisHistoryItem, 'id' | 'date' | 'recurring'>) => {
    const doc = new jsPDF();
    const pageHeight = doc.internal.pageSize.height;
    let y = 20;

    const addImageToPdf = (imgData: string) => {
      // Set font
      doc.setFont("times", "normal");
      
      // Title
      doc.setFontSize(24);
      doc.setFont("times", "bold");
      doc.text("Certificat d'Analyse de Santé", 105, y, { align: "center" });
      y += 10;

      // Subtitle
      doc.setFontSize(16);
      doc.setFont("times", "normal");
      doc.text("AgriSure AI", 105, y, { align: "center" });
      y += 15;
      
      doc.setLineWidth(0.5);
      doc.line(20, y - 5, 190, y-5);

      // Report Details in a table-like structure
      doc.setFontSize(12);
      doc.setFont("times", "bold");
      doc.text("ID de l'animal:", 20, y);
      doc.setFont("times", "normal");
      doc.text(item.animalId, 70, y);
      y += 10;

      doc.setFont("times", "bold");
      doc.text("Nom de l'animal:", 20, y);
      doc.setFont("times", "normal");
      doc.text(item.animal || 'N/A', 70, y);
      y += 10;

      doc.setFont("times", "bold");
      doc.text("État de santé (Gravité):", 20, y);
      doc.setFont("times", "normal");
      const healthStatus = item.status || 'N/A';
      const isCritical = healthStatus.toLowerCase().includes('critique');
      doc.setTextColor(isCritical ? '#dc2626' : '#000000');
      doc.text(healthStatus, 70, y);
      doc.setTextColor('#000000');
      y += 10;
      
      doc.setFont("times", "bold");
      doc.text("Urgence d'intervention:", 20, y);
      doc.setFont("times", "normal");
      const urgency = item.urgency || 'N/A';
      doc.text(urgency, 70, y);
      y += 10;


      doc.setFont("times", "bold");
      doc.text("Assurance déclenchée:", 20, y);
      doc.setFont("times", "normal");
      doc.text(item.insuranceTriggered ? 'Oui' : 'Non', 70, y);
      y += 15;

      doc.line(20, y - 5, 190, y-5);
      y += 5;

      // Add image
      doc.addImage(imgData, 'JPEG', 20, y, 60, 60);
      y += 70;


      // Summary
      doc.setFontSize(16);
      doc.setFont("times", "bold");
      doc.text("Résumé", 20, y);
      y += 8;
      doc.setFontSize(12);
      doc.setFont("times", "normal");
      const summaryLines = doc.splitTextToSize(item.summary, 170);
      doc.text(summaryLines, 20, y);
      y += summaryLines.length * 7 + 10;


      // Detected Risks / Potential Issues
      doc.setFontSize(16);
      doc.setFont("times", "bold");
      doc.text("Risques et Problèmes Détectés", 20, y);
      y += 8;

      const issues = item.detectedRisks || [];
      
      if (issues.length > 0) {
          issues.forEach(issue => {
              if (y > pageHeight - 30) {
                  doc.addPage();
                  y = 20;
              }
              doc.setFontSize(14);
              doc.setFont("times", "bold");
              doc.setTextColor("#dc2626");
              doc.setCharSpace(0.5);
              const issueLines = doc.splitTextToSize(`- ${issue}`, 170);
              doc.text(issueLines, 25, y);
              y += issueLines.length * 7 + 4;
          });
          doc.setTextColor("#000000");
          doc.setCharSpace(0);
      } else {
          doc.setFontSize(12);
          doc.setFont("times", "normal");
          doc.text("Aucun problème ou risque spécifique détecté.", 25, y);
          y += 7;
      }
      y += 10;


      // Recommendations
      doc.setFontSize(16);
      doc.setFont("times", "bold");
      doc.text("Recommandations", 20, y);
      y += 8;
      doc.setFontSize(12);
      doc.setFont("times", "normal");
      const recommendationsLines = doc.splitTextToSize(item.recommendations, 170);
       if (y + recommendationsLines.length * 7 > pageHeight - 30) {
          doc.addPage();
          y = 20;
      }
      doc.text(recommendationsLines, 20, y);
      y += recommendationsLines.length * 7 + 10;

      // Detailed Report
      doc.setFontSize(16);
      doc.setFont("times", "bold");
      doc.text("Rapport Détaillé", 20, y);
      y += 8;
      doc.setFontSize(12);
      doc.setFont("times", "normal");
      const reportLines = doc.splitTextToSize(item.report, 170);
       if (y + reportLines.length * 7 > pageHeight - 30) {
          doc.addPage();
          y = 20;
      }
      doc.text(reportLines, 20, y);
      
      // Footer
      const finalPage = doc.getNumberOfPages();
      for (let i = 1; i <= finalPage; i++) {
        doc.setPage(i);
        const pageY = pageHeight - 20;
        doc.line(20, pageY, 190, pageY);
        doc.setFontSize(10);
        doc.setFont("times", "italic");
        doc.text(`Généré le: ${new Date().toLocaleDateString()}`, 20, pageY + 10);
        doc.text("Ce rapport est généré par une IA et doit être utilisé à titre indicatif.", 190, pageY + 10, { align: "right" });
      }

      doc.save(`AgriSure-Certificat-${item.animalId}.pdf`);
    };

    // Convert potential blob URL to base64 data URI
    fetch(item.image)
      .then(response => response.blob())
      .then(blob => {
        const reader = new FileReader();
        reader.onloadend = () => {
          addImageToPdf(reader.result as string);
        };
        reader.readAsDataURL(blob);
      });
}
