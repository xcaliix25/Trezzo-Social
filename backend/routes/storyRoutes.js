// routes/storyRoutes.js
// -----------------------------------------------------------------------------
// TrezzoMarket – Stories API (PROD-ready, SSoT auth scoped to /stories/*)
// DŮLEŽITÉ: router je mountnutý na /api (server.js: app.use("/api", storyRoutes))
// => auth middleware NESMÍ běžet globálně, jinak blokuje /api/auth/*.
// -----------------------------------------------------------------------------

import express, { Router } from "express";
import mongoose from "mongoose";
import {
  requireAuthWithUser,
  optionalAuth,
  attachUser,
} from "../middleware/authMiddleware.js";

import {
  createStory,
  getStoryFeed,
  getStory,
  deliverStoryMedia,
  deliverStoryMusic,
  markStorySeen,
  reactToStory,
  deleteStory,
  listStoryViewers,
  listStoryReactions,
  replyToStory,
} from "../controllers/social/storyController.js";

const router = Router();

// robust JSON (i kdyby router byl mountnut dřív než globální json)
router.use(express.json({ limit: "256kb" }));
router.use(express.urlencoded({ extended: true, limit: "256kb" }));

// ✅ SSoT auth POUZE pro /stories/* (ne pro /api/*)
router.get("/stories/feed", optionalAuth, attachUser, getStoryFeed);
// ----------------------------------------------------------------------------
// Param validation
// ----------------------------------------------------------------------------
function validateStoryId(req, res, next) {
  const storyId = String(req.params?.storyId || "").trim();
  if (!mongoose.isValidObjectId(storyId)) {
    return res
      .status(400)
      .json({
        ok: false,
        code: "BAD_REQUEST",
        message: "storyId není validní ObjectId.",
      });
  }
  return next();
}

// Public GET (guest allowed only for visibility=public; auth optional)
router.get(
  "/stories/:storyId",
  optionalAuth,
  attachUser,
  validateStoryId,
  getStory,
);
router.get(
  "/stories/:storyId/media",
  optionalAuth,
  attachUser,
  validateStoryId,
  deliverStoryMedia,
);
router.get(
  "/stories/:storyId/music",
  optionalAuth,
  attachUser,
  validateStoryId,
  deliverStoryMusic,
);

// ✅ SSoT auth POUZE pro /stories/* (ne pro /api/*)
router.use("/stories", requireAuthWithUser);

// ----------------------------------------------------------------------------
// Routes
// ----------------------------------------------------------------------------
router.post("/stories", createStory);

router
  .route("/stories/:storyId")
  .all(validateStoryId)
  .get(getStory)
  .delete(deleteStory);

router
  .route("/stories/:storyId/media")
  .all(validateStoryId)
  .get(deliverStoryMedia);

router
  .route("/stories/:storyId/music")
  .all(validateStoryId)
  .get(deliverStoryMusic);

router
  .route("/stories/:storyId/viewers")
  .all(validateStoryId)
  .get(listStoryViewers);

router
  .route("/stories/:storyId/reactions")
  .all(validateStoryId)
  .get(listStoryReactions)
  .post(reactToStory);

router.route("/stories/:storyId/seen").all(validateStoryId).post(markStorySeen);

router.route("/stories/:storyId/react").all(validateStoryId).post(reactToStory);

router.route("/stories/:storyId/reply").all(validateStoryId).post(replyToStory);

export default router;
