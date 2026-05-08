const Complaint = require("../models/complaint");
const categorize = require("../utils/categorize");
const sendEmail = require("../utils/email");

exports.createComplaint = async (req, res) => {
    try {
        const { text, clientName, email } = req.body;

        if (!text) return res.status(400).json({ message: "Complaint text is required." });

        const department = categorize(text);

        const complaint = await Complaint.create({
            text,
            clientName: clientName || "Anonymous",
            email: email || "",
            category: department,
        });

        // FIX 1: Use backtick template literals (were single-quoted strings before)
        await sendEmail(
            "demo@dept.com",
            "New Complaint Received",
            `Department: ${department}\nComplaint: ${text}\nFrom: ${clientName || "Anonymous"}`
        );

        // FIX 2: Return the created complaint (was returning undefined 'data')
        res.status(201).json(complaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const updated = await Complaint.findByIdAndUpdate(
            id,
            { status: status || "Resolved" },
            { new: true }
        );

        if (!updated) return res.status(404).json({ message: "Complaint not found." });

        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find().sort({ createdAt: -1 });
        res.status(200).json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
