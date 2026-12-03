const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const privateKeyPath = path.join(__dirname, "../../keys/private.pem");
const publicKeyPath = path.join(__dirname, "../../keys/public.pem");

// Sign certificate details
function signCertificate(certificate) {
    const privateKey = fs.readFileSync(privateKeyPath, "utf8");

    const data = JSON.stringify({
        certificate_id: certificate.certificate_id,
        recipient_name: certificate.recipient_name,
        achievement: certificate.achievement,
        issue_date: certificate.issue_date
    });

    const signature = crypto.sign(
        null,
        Buffer.from(data),
        privateKey
    );

    return signature.toString("base64");
}

// Verify certificate signature
function verifyCertificate(certificate, signature) {
    const publicKey = fs.readFileSync(publicKeyPath, "utf8");

    const data = JSON.stringify({
        certificate_id: certificate.certificate_id,
        recipient_name: certificate.recipient_name,
        achievement: certificate.achievement,
        issue_date: certificate.issue_date
    });

    return crypto.verify(
        null,
        Buffer.from(data),
        publicKey,
        Buffer.from(signature, "base64")
    );
}

module.exports = {
    signCertificate,
    verifyCertificate
};
