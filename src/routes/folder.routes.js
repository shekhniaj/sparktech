import { Router } from "express";
import { createFolder, deleteFolder, getAllFolders, updateFolder } from "../controllers/folder.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/").get(getAllFolders).post(createFolder);

router.route("/:folderId").patch(updateFolder).delete(deleteFolder);

export default router;