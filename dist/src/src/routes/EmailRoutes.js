"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const EmailController_1 = require("../controllers/EmailController");
const router = (0, express_1.Router)();
// Send Email
router.post('/api/send-email', EmailController_1.sendEmail);
exports.default = router;
