import express from 'express';
import 'dotenv/config'; 
import { geminiControllerfunc } from './controllers/geminiController.js';
import multer from 'multer';
import {upload } from './utility/fileParserUtility.js';
import cors from 'cors'; 




const app = express();
app.use(express.json());
const port = 3000; 
// Configure CORS to allow your Angular app
app.use(cors({
 origin: [
    'http://localhost:4200', 
    'https://career-pathfinder-clinet-service.onrender.com'] , // Allow only your frontend
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 2. Define a simple route for the UI
app.post('/ai-analysis',upload.single('resume'), geminiControllerfunc);

// 4. Start the server
app.listen(port, () => {
  console.log(`AI Service running at http://localhost:${port}`);
  
});