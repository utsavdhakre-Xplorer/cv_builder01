import express from "express";
import { optionalAuth } from "../middleware/optionalAuth.js";
import { aiGuestLimiter } from "../middleware/aiLimiter.js";
import {
  suggestBullets,
  adjustTone,
  matchKeywords,
  quantifyExperience,
  generateInterviewPrep,
  generateCoverLetter,
  exportDocx,
} from "../controllers/aiAssistantController.js";

const router = express.Router();

router.post("/suggest-bullets",  optionalAuth, aiGuestLimiter, suggestBullets);
router.post("/adjust-tone",      optionalAuth, aiGuestLimiter, adjustTone);
router.post("/match-keywords",   optionalAuth, aiGuestLimiter, matchKeywords);
router.post("/quantify",         optionalAuth, aiGuestLimiter, quantifyExperience);
router.post("/interview-prep",   optionalAuth, aiGuestLimiter, generateInterviewPrep);
router.post("/cover-letter",     optionalAuth, aiGuestLimiter, generateCoverLetter);
router.post("/export-docx",      optionalAuth, exportDocx);

export default router;
