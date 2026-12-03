const {
    signCertificate,
    verifyCertificate
} = require("../services/cryptoService");

const certificate = {
    certificate_id: "CERT-001",
    recipient_name: "Rahul Sharma",
    achievement: "Hackathon Winner",
    issue_date: "2026-12-03"
};

// Sign the certificate
const signature = signCertificate(certificate);

console.log("Original certificate:",
    verifyCertificate(certificate, signature)
);

// Modify the certificate
const modifiedCertificate = {
    ...certificate,
    recipient_name: "Amit Sharma"
};

console.log("Modified certificate:",
    verifyCertificate(modifiedCertificate, signature)
);
