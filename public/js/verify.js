const verifyForm = document.getElementById("verifyForm");

verifyForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const id = document.getElementById("certificateId").value.trim();
    verifyCertificate(id);
});


async function verifyCertificate(id) {
    const result = document.getElementById("verificationResult");

    if (!id) return;

    result.textContent = "Checking certificate...";

    try {
        const response = await fetch(
            `/api/verify/${encodeURIComponent(id)}`
        );

        const data = await response.json();

        result.replaceChildren();

        const card = document.createElement("div");
        card.className = "result-card";

        const heading = document.createElement("h3");

        if (data.status === "GENUINE") {
            heading.textContent = "✓ Genuine Certificate";
            card.appendChild(heading);

            const details = [
                ["Recipient", data.certificate.recipientName],
                ["Achievement", data.certificate.achievement],
                ["Issue Date", data.certificate.issueDate],
                ["Certificate ID", data.certificate.certificateId]
            ];

            details.forEach(([label, value]) => {
                const paragraph = document.createElement("p");
                paragraph.textContent = `${label}: ${value}`;
                card.appendChild(paragraph);
            });

        } else {
            card.classList.add("error");
            heading.textContent = data.status === "REVOKED"
                ? "Certificate Revoked"
                : data.status === "TAMPERED"
                    ? "Certificate Integrity Failed"
                    : "Certificate Not Verified";

            card.appendChild(heading);
            const paragraph = document.createElement("p");
            paragraph.textContent = data.message || "This certificate could not be verified.";
            card.appendChild(paragraph);
        }

        result.appendChild(card);

    } catch (error) {
        result.textContent = "Unable to connect to the verification server.";
        console.error(error);
    }
}


// Automatically verify when opened through a QR code URL.
const params = new URLSearchParams(window.location.search);
const certificateId = params.get("id");

if (certificateId) {
    document.getElementById("certificateId").value = certificateId;
    verifyCertificate(certificateId);
}
