import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { isEmptyValue, isValidObjectId } from "../utils/inputValidation.js";
import { Note } from "../models/note.model.js";
import { Folder } from "../models/folder.model.js";

const getAllNotes = asyncHandler(async (req, res) => {
  // I am not adding pagination based on any query
  const notes = await Note.find({
    owner: req.user._id,
  })
    .select("-title -details -parentFolder -owner")
    .lean();

  return res
    .status(200)
    .json(new ApiResponse(200, files, "notes fetched successfully"));
});

const getNoteById = asyncHandler(async (req, res) => {
  const { noteId } = req.params;
  isValidObjectId("noteId", noteId);

  const note = await Note.findOne({
    _id: noteId,
    owner: req.user._id,
  })
    .select("name title details")
    .lean();

  if (!note) throw new ApiError(404, "note not found");

  return res
    .status(200)
    .json(new ApiResponse(200, file, "note data fetched successfully"));
});

const createNote = asyncHandler(async (req, res) => {
  let { name, title, details, parentFolder } = req.body || {};

  // if parentFolder is empty than it will not be inside any folder.
  isEmptyValue("name", name?.trim());
  isEmptyValue("details", details?.trim());
  if (!parentFolder) parentFolder = null;

  if (parentFolder) {
    isValidObjectId("parentFolder", parentFolder);

    const parent = await Folder.findOne({
      _id: parentFolder,
      owner: req.user._id,
    });

    if (!parent) throw new ApiError(400, "invalid parent folder");
  }

  const note = await Note.create({
    name,
    title,
    details,
    parentFolder,
    owner: req.user._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, note, "note created successfully"));
});

const updateNote = asyncHandler(async (req, res) => {
  const { name, title, details } = req.body || {};
  const { noteId } = req.params;

  isEmptyValue("noteId", noteId);
  isValidObjectId("noteId", noteId);

  if (!name?.trim() && !title?.trim() && !details?.trim())
    throw new ApiError(400, "at least one field is required");

  const note = await Note.findById(noteId);

  if (!note) throw new ApiError(404, "note not found");

  // check if owner and loggedInUser is same user or not
  if (note.owner.toString() !== req.user._id.toString())
    throw new ApiError(403, "you are unauthorized to update this note");

  if (name?.trim()) note.name = name.trim();
  if (title?.trim()) note.title = title.trim();
  if (details?.trim()) note.details = details.trim();
  await note.save();

  return res
    .status(200)
    .json(new ApiResponse(200, note, "note updated successfully"));
});

const deleteNote = asyncHandler(async (req, res) => {
  const { noteId } = req.params;
  isValidObjectId("noteId", noteId);

  const deleted = await Note.findOneAndDelete({
    _id: noteId,
    owner: req.user._id,
  });

  if (!deleted) throw new ApiError(404, "note not found");

  return res
    .status(200)
    .json(new ApiResponse(200, null, "note deleted successfully"));
});

export { createNote, updateNote, deleteNote, getNoteById, getAllNotes };
