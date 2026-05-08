const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema({
    text: { type: String, required: true },
    clientName: { type: String, default: "Anonymous" },
    email: { type: String },
    category: { type: String, default: "General" },
    imageUrl: { type: String },
    status: { type: String, default: "Pending" },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Complaint", complaintSchema);
