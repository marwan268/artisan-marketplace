import express from "express";
import { translateText } from "../controller/translation.controller.ts";

const router = express.Router();

router.post("/translate", translateText);

export default router;
