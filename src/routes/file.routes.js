import { Router } from "express";
import {
  deleteFile,
  getAllImages,
  getAllPdfs,
  getFileById,
  renameFile,
  uploadFile,
} from "../controllers/file.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/upload").post(upload.single("file"), uploadFile);

router.route("/:fileId").get(getFileById).delete(deleteFile).patch(renameFile);

router.route("/images").get(getAllImages);

router.route("/pdfs").get(getAllPdfs);

export default router;
