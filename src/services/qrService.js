const QRCode = require("qrcode");

async function generateQRCode(certificateId) {
    const verificationURL =
        `http://localhost:3000/verify.html?id=${encodeURIComponent(certificateId)}`;

    try {
        const qrCode = await QRCode.toDataURL(verificationURL, {
            width: 300,
            margin: 2,
            errorCorrectionLevel: "H",
            color: {
                dark: "#101C35",
                light: "#FFFFFF"
            }
        });

        return qrCode;

    } catch (error) {
        console.error("QR generation failed:", error);
        throw error;
    }
}

module.exports = { generateQRCode };
