import { Router } from "express";
import { optionalAuth, attachUser } from "../middleware/authMiddleware.js";
import {
  getFeed,
  createPost,
  updatePost,
  hidePost,
  deletePost,
  toggleLikePost,
  listPostLikes,
  listPostComments,
  createComment,
  updateComment,
  deleteComment,
  toggleLikeComment,
  listCommentLikes,
  listConnections,
  connectProvider,
  disconnectProvider,
  startProviderOAuth,
  handleProviderOAuthCallback,
} from "../controllers/social/socialController.js";

const router = Router();

/* TM_SOCIAL_OAUTH_ROUTES_V1 */
router.get("/oauth/:provider/start", optionalAuth, attachUser, startProviderOAuth);
router.get(
  "/oauth/:provider/callback",
  optionalAuth,
  attachUser,
  handleProviderOAuthCallback,
);
/* /TM_SOCIAL_OAUTH_ROUTES_V1 */

/* TM_SOCIAL_CONNECTIONS_ROUTES_V1 */
router.get("/connections", optionalAuth, attachUser, listConnections);
router.post(
  "/connections/:provider/connect",
  optionalAuth,
  attachUser,
  connectProvider,
);
router.post(
  "/connections/:provider/disconnect",
  optionalAuth,
  attachUser,
  disconnectProvider,
);
/* /TM_SOCIAL_CONNECTIONS_ROUTES_V1 */

router.get("/feed", optionalAuth, attachUser, getFeed);

router.post("/posts", optionalAuth, attachUser, createPost);

router.patch("/posts/:id", optionalAuth, attachUser, updatePost);

router.patch("/posts/:id/hide", optionalAuth, attachUser, hidePost);

router.delete("/posts/:id", optionalAuth, attachUser, deletePost);

router.post("/posts/:id/like", optionalAuth, attachUser, toggleLikePost);

router.get("/posts/:id/likes", optionalAuth, attachUser, listPostLikes);

router.get("/posts/:id/comments", optionalAuth, attachUser, listPostComments);
router.post("/posts/:id/comments", optionalAuth, attachUser, createComment);
router.patch("/comments/:commentId", optionalAuth, attachUser, updateComment);
router.delete("/comments/:commentId", optionalAuth, attachUser, deleteComment);
router.post(
  "/comments/:commentId/like",
  optionalAuth,
  attachUser,
  toggleLikeComment,
);
router.get(
  "/comments/:commentId/likes",
  optionalAuth,
  attachUser,
  listCommentLikes,
);

export default router;
