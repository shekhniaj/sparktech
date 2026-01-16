import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);

app.use(express.json({ limit: "50kb" }));
app.use(express.urlencoded({ extended: true, limit: "50kb" }));
app.use(cookieParser());

// import routers
import authRouter from "./routes/auth.routes.js"
import fileRouter from "./routes/file.routes.js"
import folderRouter from "./routes/folder.routes.js"
import noteRouter from "./routes/note.routes.js"

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/files", fileRouter);
app.use("/api/v1/folders", folderRouter);
app.use("/api/v1/notes", noteRouter);

export {app}