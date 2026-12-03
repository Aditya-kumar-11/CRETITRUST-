
const express = require("express");
const router = express.Router();
const crypto = require("crypto");

const db = require("../config/database");

const {
    signCertificate,
    verifyCertificate
} = require("../services/cryptoService");

const {
    generateCertificatePDF
} = require("../services/pdfService");


// =====================================
// 1. ISSUE A NEW CERTIFICATE
// =====================================

router.post("/issue", (req, res) => {
    try {
        const { recipient_name, achievement } = req.body;

        if (
            typeof recipient_name !== "string" ||
            typeof achievement !== "string" ||
            !recipient_name.trim() ||
            !achievement.trim()
        ) {
            return res.status(400).json({
                error: "Recipient name and achievement are required"
            });
        }

        const certificate = {
            certificate_id: "CERT-" + crypto.randomUUID(),
            recipient_name: recipient_name.trim(),
            achievement: achievement.trim(),
            issue_date: new Date().toISOString().split("T")[0]
        };

        const signature = signCertificate(certificate);

        db.prepare(`
            INSERT INTO certificates
            (certificate_id, recipient_name, achievement, issue_date, signature)
            VALUES (?, ?, ?, ?, ?)
        `).run(
            certificate.certificate_id,
            certificate.recipient_name,
            certificate.achievement,
            certificate.issue_date,
            signature
        );

        db.prepare(`
            INSERT INTO certificate_history
            (certificate_id, action, details, timestamp)
            VALUES (?, ?, ?, ?)
        `).run(
            certificate.certificate_id,
            "ISSUED",
            "Certificate created",
            new Date().toISOString()
        );

        res.status(201).json({
            message: "Certificate issued successfully",
            certificateId: certificate.certificate_id
        });

    } catch (error) {
        console.error("Issue error:", error);

        res.status(500).json({
            error: "Failed to issue certificate"
        });
    }
});


// =====================================
// 2. GET ALL CERTIFICATES
// =====================================

router.get("/certificates", (req, res) => {
    try {
        const certificates = db.prepare(`
            SELECT
                certificate_id,
                recipient_name,
                achievement,
                issue_date,
                status
            FROM certificates
            ORDER BY issue_date DESC
        `).all();

        res.json(certificates);

    } catch (error) {
        console.error("Fetch error:", error);

        res.status(500).json({
            error: "Failed to fetch certificates"
        });
    }
});


// =====================================
// 3. VERIFY A CERTIFICATE
// =====================================

router.get("/verify/:id", (req, res) => {
    try {
        const certificate = db.prepare(`
            SELECT *
            FROM certificates
            WHERE certificate_id = ?
        `).get(req.params.id);

        if (!certificate) {
            return res.status(404).json({
                status: "NOT_FOUND",
                message: "Certificate not found"
            });
        }

        const isValid = verifyCertificate(
            certificate,
            certificate.signature
        );

        if (!isValid) {
            return res.json({
                status: "TAMPERED",
                message: "Certificate data has been modified"
            });
        }

        if (certificate.status === "REVOKED") {
            return res.json({
                status: "REVOKED",
                message: "This certificate has been revoked"
            });
        }

        res.json({
            status: "GENUINE",
            certificate: {
                certificateId: certificate.certificate_id,
                recipientName: certificate.recipient_name,
                achievement: certificate.achievement,
                issueDate: certificate.issue_date
            }
        });

    } catch (error) {
        console.error("Verification error:", error);

        res.status(500).json({
            error: "Verification failed"
        });
    }
});


// =====================================
// 4. REVOKE A CERTIFICATE
// =====================================

router.post("/revoke/:id", (req, res) => {
    try {
        const certificate = db.prepare(`
            SELECT *
            FROM certificates
            WHERE certificate_id = ?
        `).get(req.params.id);

        if (!certificate) {
            return res.status(404).json({
                status: "NOT_FOUND",
                message: "Certificate not found"
            });
        }

        if (certificate.status === "REVOKED") {
            return res.status(400).json({
                status: "ALREADY_REVOKED",
                message: "Certificate is already revoked"
            });
        }

        db.prepare(`
            UPDATE certificates
            SET status = 'REVOKED'
            WHERE certificate_id = ?
        `).run(req.params.id);

        db.prepare(`
            INSERT INTO certificate_history
            (certificate_id, action, details, timestamp)
            VALUES (?, ?, ?, ?)
        `).run(
            req.params.id,
            "REVOKED",
            "Certificate revoked by issuer",
            new Date().toISOString()
        );

        res.json({
            status: "REVOKED",
            message: "Certificate revoked successfully"
        });

    } catch (error) {
        console.error("Revocation error:", error);

        res.status(500).json({
            error: "Failed to revoke certificate"
        });
    }
});


// =====================================
// 5. DOWNLOAD CERTIFICATE AS PDF
// =====================================

router.get("/certificate/:id/pdf", async (req, res) => {
    try {
        const certificate = db.prepare(`
            SELECT *
            FROM certificates
            WHERE certificate_id = ?
        `).get(req.params.id);

        if (!certificate) {
            return res.status(404).json({
                error: "Certificate not found"
            });
        }

        // Verify digital signature
        const isValid = verifyCertificate(
            certificate,
            certificate.signature
        );

        if (!isValid) {
            return res.status(400).json({
                error: "Certificate integrity check failed"
            });
        }

        if (certificate.status === "REVOKED") {
            return res.status(400).json({
                error: "Cannot download a revoked certificate"
            });
        }

        const pdfBuffer = await generateCertificatePDF(certificate);

        res.setHeader("Content-Type", "application/pdf");

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${certificate.certificate_id}.pdf"`
        );

        res.send(pdfBuffer);

    } catch (error) {
        console.error("PDF generation error:", error);

        res.status(500).json({
            error: "Failed to generate certificate PDF"
        });
    }
});


// =====================================
// EXPORT ROUTER
// =====================================

module.exports = router;
