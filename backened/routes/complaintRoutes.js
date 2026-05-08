const router = require("express").Router();
const ctrl = require("../controllers/complaintController");

router.post("/", ctrl.createComplaint);
router.get("/", ctrl.getComplaints);
// FIX 3: Support both PUT and PATCH so Dashboard.js (PATCH) works correctly
router.put("/:id", ctrl.updateStatus);
router.patch("/:id", ctrl.updateStatus);

module.exports = router;
