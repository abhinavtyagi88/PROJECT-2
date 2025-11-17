import express  from "express";
import { login } from "../Controllers/auth.controller.js";

const router = express.Router();
router.post('/signin', login);

export default router;