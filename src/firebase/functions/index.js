// functions/index.js
import * as functions from "firebase-functions";
import admin from "firebase-admin";
import { Storage } from "@google-cloud/storage";

// Initialize Firebase Admin
admin.initializeApp();
const db = admin.firestore();
const storage = new Storage();
