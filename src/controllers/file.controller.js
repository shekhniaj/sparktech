import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { isEmptyValue, isValidObjectId } from "../utils/inputValidation.js";
import { Folder } from "../models/folder.model.js";
import { File } from "../models/file.model.js";
import {
  uploadOnCloudinary,
  removeFromCloudinary,
} from "../utils/cloudinary.js";

const getAllImages = asyncHandler(async (req, res) => {
  // I am not adding pagination based on any query
  const files = await File.find({
    fileType: "image",
    owner: req.user._id,
  })
    .select("-owner -publicId -url -parentFolder")
    .lean();

  return res
    .status(200)
    .json(new ApiResponse(200, files, "files fetched successfully"));
});

const getAllPdfs = asyncHandler(async (req, res) => {
  // I am not adding pagination based on any query
  const files = await File.find({
    fileType: "raw",
    owner: req.user._id,
  })
    .select("-owner -publicId -url -parentFolder")
    .lean();

  return res
    .status(200)
    .json(new ApiResponse(200, files, "files fetched successfully"));
});

const getFileById = asyncHandler(async (req, res) => {
  const { fileId } = req.params;
  isValidObjectId("fileId", fileId);

  const file = await File.findOne({
    _id: fileId,
    owner: req.user._id,
  })
    .select("name url")
    .lean();

  if (!file) throw new ApiError(404, "file not found");

  return res
    .status(200)
    .json(new ApiResponse(200, file, "file data fetched successfully"));
});

const uploadFile = asyncHandler(async (req, res) => {
  // get file local path and check
  // upload on cloudinary and check
  // save on db
  // destructure puplic id from response obj
  // send response
  let { parentFolder } = req.body || {};

  isEmptyValue("file", req.file);
  const fileLocalPath = req.file?.path;

  if (!fileLocalPath) throw new ApiError(400, "file path is missing");

  if (!parentFolder) parentFolder = null;

  if (parentFolder) {
    isValidObjectId("parentFolder", parentFolder);

    const parent = await Folder.findOne({
      _id: parentFolder,
      owner: req.user._id,
    });

    if (!parent) throw new ApiError(400, "invalid parent folder");
  }

  const file = await uploadOnCloudinary(fileLocalPath);

  if (!file || !file?.secure_url)
    throw new ApiError(500, "error while file uploading on cloudinary");

  const fileDoc = await File.create({
    name: `${file.original_filename}.${file.format}`,
    url: file.secure_url,
    publicId: file.public_id,
    fileType: file.resource_type,
    parentFolder,
    owner: req.user._id,
  });

  const { publicId, ...responseObj } = fileDoc.toObject();

  return res
    .status(200)
    .json(new ApiResponse(200, responseObj, "file uploaded successfully"));
});

const deleteFile = asyncHandler(async (req, res) => {
  // get the file id and validate
  // find the file with file id and owner id
  // delete the file from cloudinary
  // delete file doc from db
  // send response

  const { fileId } = req.params;
  isValidObjectId("fileId", fileId);

  const file = await File.findOne({
    _id: fileId,
    owner: req.user._id,
  });

  if (!file) throw new ApiError(404, "file not found");

  await removeFromCloudinary(file.publicId, file.fileType);
  await file.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, null, "file deleted successfully"));
});

const renameFile = asyncHandler(async (req, res) => {
  // get input and validate
  // find file from db
  // update the name of the file
  // send response
  const { name } = req.body || {};
  const { fileId } = req.params;

  isValidObjectId("fileId", fileId);
  isEmptyValue("name", name.trim());

  const updated = await File.findOneAndUpdate(
    {
      _id: fileId,
      owner: req.user._id,
    },
    { name },
    { new: true }
  );

  if (!updated) throw new ApiError(404, "file not found");

  const { publicId, ...updatedFile } = updated.toObject();

  return res
    .status(200)
    .json(new ApiResponse(200, updatedFile, "file name updated successfully"));
});

export {getAllImages, getAllPdfs, getFileById, uploadFile, deleteFile, renameFile};
