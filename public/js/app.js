const issueForm = document.getElementById("issueForm");

issueForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const recipientName = document.getElementById("recipientName").value.trim();
    const achievement = document.getElementById("achievement").value.trim();
    const message = document.getElementById("issueMessage");

    try {
        const response = await fetch("/api/issue", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                recipient_name: recipientName,
                achievement: achievement
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Certificate issuance failed.");
        }

        message.textContent = "Certificate issued! ID: " + data.certificateId;
        message.style.color = "green";

        issueForm.reset();
        loadCertificates();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
});


async function loadCertificates() {
    const list = document.getElementById("certificateList");

    try {
        const response = await fetch("/api/certificates");

        if (!response.ok) {
            throw new Error("Could not load certificates.");
        }

        const certificates = await response.json();

        document.getElementById("totalCount").textContent = certificates.length;

        document.getElementById("activeCount").textContent =
            certificates.filter(c => c.status === "ACTIVE").length;

        document.getElementById("revokedCount").textContent =
            certificates.filter(c => c.status === "REVOKED").length;

        list.replaceChildren();

        if (certificates.length === 0) {
            list.innerHTML = '<tr><td colspan="5">No certificates issued yet.</td></tr>';
            return;
        }

        certificates.forEach(certificate => {
            const row = document.createElement("tr");

            const values = [
                certificate.certificate_id,
                certificate.recipient_name,
                certificate.achievement,
                certificate.status
            ];

            values.forEach((value, index) => {
                const cell = document.createElement("td");

                if (index === 3) {
                    const badge = document.createElement("span");
                    badge.className = "status " +
                        (value === "ACTIVE" ? "active" : "revoked");
                    badge.textContent = value;
                    cell.appendChild(badge);
                } else {
                    cell.textContent = value;
                }

                row.appendChild(cell);
            });

            const actions = document.createElement("td");

            const download = document.createElement("button");
            download.textContent = "PDF";
            download.className = "action-btn";

            download.addEventListener("click", () => {
                window.open(
                    `/api/certificate/${encodeURIComponent(certificate.certificate_id)}/pdf`,
                    "_blank"
                );
            });

            actions.appendChild(download);

            if (certificate.status === "ACTIVE") {
                const revoke = document.createElement("button");
                revoke.textContent = "Revoke";
                revoke.className = "action-btn danger";

                revoke.addEventListener("click", () => {
                    revokeCertificate(certificate.certificate_id);
                });

                actions.appendChild(revoke);
            }

            row.appendChild(actions);
            list.appendChild(row);
        });

    } catch (error) {
        list.innerHTML = '<tr><td colspan="5">Unable to load certificates. Is the server running?</td></tr>';
        console.error(error);
    }
}


async function revokeCertificate(id) {
    if (!confirm("Are you sure you want to revoke this certificate?")) {
        return;
    }

    try {
        const response = await fetch(
            `/api/revoke/${encodeURIComponent(id)}`,
            { method: "POST" }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Revocation failed.");
        }

        alert("Certificate revoked successfully.");
        loadCertificates();

    } catch (error) {
        alert(error.message);
    }
}

loadCertificates();
