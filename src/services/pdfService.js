const PDFDocument = require("pdfkit");
const { generateQRCode } = require("./qrService");

async function generateCertificatePDF(certificate) {
    const doc = new PDFDocument({
        size: "A4",
        layout: "landscape",
        margin: 40
    });

    const chunks = [];

    return new Promise(async (resolve, reject) => {
        try {
            doc.on("data", chunk => chunks.push(chunk));

            doc.on("end", () => {
                resolve(Buffer.concat(chunks));
            });

            doc.on("error", reject);

            // Generate QR code
            const qrDataURL = await generateQRCode(
                certificate.certificate_id
            );

            const qrBuffer = Buffer.from(
                qrDataURL.split(",")[1],
                "base64"
            );

            // Background
            doc.rect(0, 0, 842, 595)
                .fill("#F4F7FB");

            // Outer border
            doc.lineWidth(5)
                .strokeColor("#101C35")
                .rect(20, 20, 802, 555)
                .stroke();

            // Inner border
            doc.lineWidth(2)
                .strokeColor("#159F91")
                .rect(30, 30, 782, 535)
                .stroke();

            // Title
            doc.fillColor("#101C35")
                .fontSize(34)
                .font("Helvetica-Bold")
                .text("CERTITRUST", 0, 85, {
                    align: "center"
                });

            doc.fillColor("#159F91")
                .fontSize(14)
                .font("Helvetica")
                .text("CERTIFICATE OF ACHIEVEMENT", 0, 135, {
                    align: "center"
                });

            doc.moveTo(260, 175)
                .lineTo(582, 175)
                .strokeColor("#159F91")
                .stroke();

            // Recipient name
            doc.fillColor("#142746")
                .fontSize(30)
                .font("Helvetica-Bold")
                .text(certificate.recipient_name, 80, 215, {
                    width: 682,
                    align: "center"
                });

            doc.fillColor("#444444")
                .fontSize(16)
                .font("Helvetica")
                .text("has successfully achieved", 0, 275, {
                    align: "center"
                });

            // Achievement
            doc.fillColor("#159F91")
                .fontSize(24)
                .font("Helvetica-Bold")
                .text(certificate.achievement, 80, 315, {
                    width: 682,
                    align: "center"
                });

            // Certificate details
            doc.fillColor("#444444")
                .fontSize(11)
                .font("Helvetica")
                .text(
                    `Certificate ID: ${certificate.certificate_id}`,
                    65,
                    465
                );

            doc.text(
                `Issue Date: ${certificate.issue_date}`,
                65,
                485
            );

            // QR code
            doc.image(qrBuffer, 690, 425, {
                width: 90,
                height: 90
            });

            doc.fillColor("#444444")
                .fontSize(9)
                .text("SCAN TO VERIFY", 680, 520, {
                    width: 110,
                    align: "center"
                });

            doc.end();

        } catch (error) {
            reject(error);
        }
    });
}

module.exports = { generateCertificatePDF };
