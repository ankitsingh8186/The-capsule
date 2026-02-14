const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const FILE = path.join(__dirname, "capsules.json");

function readCapsules() {
    if (!fs.existsSync(FILE)) {
        fs.writeFileSync(FILE, "[]");
    }
    return JSON.parse(fs.readFileSync(FILE));
}

function writeCapsules(data) {
    fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

app.post("/create", (req, res) => {
    const { message, unlockDate } = req.body;

    if (!message || !unlockDate) {
        return res.json({ status: "Message or date missing" });
    }

    const capsules = readCapsules();

    const capsule = {
        id: Date.now(),
        message,
        unlockDate
    };

    capsules.push(capsule);
    writeCapsules(capsules);

    res.json({
        status: "Capsule created",
        id: capsule.id
    });
});

app.get("/open/:id", (req, res) => {
    const id = Number(req.params.id);
    const capsules = readCapsules();

    const capsule = capsules.find(c => c.id === id);

    if (!capsule) {
        return res.json({ status: "Capsule not found" });
    }

    const now = new Date();
    const unlockTime = new Date(capsule.unlockDate);

    if (now < unlockTime) {
        return res.json({
            status: "locked",
            message: "Locked until " + unlockTime.toLocaleString()
        });
    }

    res.json({
        status: "opened",
        message: capsule.message
    });
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
