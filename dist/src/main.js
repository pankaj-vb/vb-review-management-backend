"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const body_parser_1 = require("body-parser");
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const FeedbackSubmissionRoutes_1 = __importDefault(require("./src/routes/FeedbackSubmissionRoutes"));
const FeedbackCycleRoutes_1 = __importDefault(require("./src/routes/FeedbackCycleRoutes"));
const FeedbackEmailTempRoutes_1 = __importDefault(require("./src/routes/FeedbackEmailTempRoutes"));
const MeetingRoutes_1 = __importDefault(require("./src/routes/MeetingRoutes"));
const UserRoutes_1 = __importDefault(require("./src/routes/UserRoutes"));
const DepartmentRoutes_1 = __importDefault(require("./src/routes/DepartmentRoutes"));
const KRARoutes_1 = __importDefault(require("./src/routes/KRARoutes"));
const dotenv = __importStar(require("dotenv")); // * is used to import all the names
dotenv.config();
// set the env path from the root dir
dotenv.config({ path: '../../.env' });
const app = (0, express_1.default)();
const PORT = process.env.NODE_PORT || 5000;
// CORS for client APP ie reactJS app
app.use((0, cors_1.default)({
    // origin: `http://${process.env.REACT_HOST}:${process.env.REACT_PORT}`,
    // origin: `${process.env.REACT_HOST}`,
    origin: true,
    optionsSuccessStatus: 200,
    credentials: true, // Required for cookies
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'X-Requested-With', 'Accept']
}));
// Middleware
app.use((0, body_parser_1.urlencoded)({ extended: true }));
// app.use(json())
app.use(express_1.default.json({ limit: '10mb' }));
// app.use(login)
// app.use(authRoutes)
// Serve static files from uploads
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, '../../uploads')));
app.use(FeedbackEmailTempRoutes_1.default);
app.use(MeetingRoutes_1.default);
app.use(UserRoutes_1.default);
app.use(DepartmentRoutes_1.default);
app.use(KRARoutes_1.default);
app.use(FeedbackSubmissionRoutes_1.default);
app.use(FeedbackCycleRoutes_1.default);
app.listen(PORT, () => {
    console.log(`Server is running on http://${process.env.NODE_HOST}:${process.env.NODE_PORT}`);
});
