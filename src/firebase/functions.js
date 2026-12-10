import { getFunctions } from "firebase/functions";
import app from "./config";

const functions = getFunctions(app, "us-central1");

export default functions;
