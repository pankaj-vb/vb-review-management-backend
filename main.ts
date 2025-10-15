import express, { Request, Response, NextFunction } from "express"
import { json, urlencoded } from "body-parser"
import cors from "cors"
import path from 'path';
import FeedbackRoutes from "./src/routes/FeedbackSubmissionRoutes"
import FeedbackCycleRoutes from "./src/routes/FeedbackCycleRoutes"
import FeedbackEmailTempRoutes from "./src/routes/FeedbackEmailTempRoutes"
import MeetingRoutes from "./src/routes/MeetingRoutes"
import UserRoutes from "./src/routes/UserRoutes"
import DepartmentRoutes from "./src/routes/DepartmentRoutes"
import KRARoutes from "./src/routes/KRARoutes"

import * as dotenv from "dotenv" // * is used to import all the names
dotenv.config()

// set the env path from the root dir
dotenv.config({ path: '../../.env' });

const app = express()
const PORT = process.env.NODE_PORT || 5000;

// CORS for client APP ie reactJS app
app.use(cors(
  {
    // origin: `http://${process.env.REACT_HOST}:${process.env.REACT_PORT}`,
    // origin: `${process.env.REACT_HOST}`,
    origin: true,
    optionsSuccessStatus: 200,
    credentials: true, // Required for cookies
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'X-Requested-With', 'Accept']
  }
))

// Middleware
app.use(urlencoded({ extended: true }))
// app.use(json())
app.use(express.json({ limit: '10mb' }));
// app.use(login)
// app.use(authRoutes)

// Serve static files from uploads
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));


app.use(FeedbackEmailTempRoutes);
app.use(MeetingRoutes);
app.use(UserRoutes);
app.use(DepartmentRoutes);
app.use(KRARoutes);
app.use(FeedbackRoutes);
app.use(FeedbackCycleRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on http://${process.env.NODE_HOST}:${process.env.NODE_PORT}`);
});
