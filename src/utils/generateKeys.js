const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const keysDir = path.join(__dirname, "../../keys");

if (!fs.existsSync(keysDir)) {
    fs.mkdirSync(keysDir, { recursive: true });
}

const privateKeyPath = path.join(keysDir, "private.pem");
const publicKeyPath = path.join(keysDir, "public.pem");

// Avoid accidentally replacing existing keys
if (fs.existsSync(privateKeyPath) || fs.existsSync(publicKeyPath)) {
    console.log("Keys already exist. No changes made.");
    process.exit(0);
}

const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");

fs.writeFileSync(
    privateKeyPath,
    privateKey.export({ type: "pkcs8", format: "pem" })
);

fs.writeFileSync(
    publicKeyPath,
    publicKey.export({ type: "spki", format: "pem" })
);

console.log("Ed25519 keys generated successfully!");
