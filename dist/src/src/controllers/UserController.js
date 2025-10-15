"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.googleAuthLogin = exports.getAllUsersRoles = exports.findUserByEmail = exports.getAllManagers = exports.getAllUsers = exports.updateUser = exports.createUser = void 0;
const upload_1 = __importDefault(require("../middleware/upload"));
const UserModel_1 = __importDefault(require("../models/UserModel"));
const google_auth_library_1 = require("google-auth-library");
const client = new google_auth_library_1.OAuth2Client(process.env.GOOGLE_CLIENT_ID);
// Handle Users
const createUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { uid } = req.params || null;
    upload_1.default.single('file')(req, res, (err) => __awaiter(void 0, void 0, void 0, function* () {
        console.log(req.body, 'req.body controller');
        // console.log(req.file, 'req.file controller')
        // get the User data
        // const bodyData = JSON.parse(req.body.user);
        // const avatar = req.file;
        const { employee_id, email, grade, department_id, manager_uid, reporting_since_date, reporting_till_date, name, status, joining_date, dob, roles, } = req.body;
        try {
            const newUser = {
                employee_id: employee_id,
                email: email,
                grade: grade,
                department_id: department_id,
                manager_uid: manager_uid,
                reporting_since_date: reporting_since_date,
                reporting_till_date: reporting_till_date,
                name: name,
                status: status,
                joining_date: joining_date,
                dob: dob,
                roles: roles
            };
            console.log(newUser, 'newUser controller');
            // First validate if user already exists via email id
            UserModel_1.default.findUserByEmail(email, (err, results) => {
                if (err) {
                    console.error('DB Query Error:', err);
                    return res.status(500).json({ error: 'Failed to check existing user.' });
                }
                console.log(results, 'results User by email');
                if (results.length > 0) {
                    return res.status(409).json({ error: 'User already exists.' });
                }
                // If no user found by email id then create a new one
                UserModel_1.default.createUser(newUser, (err, result) => {
                    if (err) {
                        console.error('DB Insert Error:', err);
                        res.status(500).json({ error: 'Failed to save user info.' });
                    }
                    res.status(201).json({
                        message: 'User saved successfully.',
                        result: Object.assign({ id: result.insertId }, newUser),
                    });
                });
            });
        }
        catch (error) {
            console.error('DB Insert Error:', error);
            res.status(500).json({ error: 'Failed to save user info.' });
        }
    }));
});
exports.createUser = createUser;
// Update User
const updateUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { uid } = req.params;
    // Check if uid is provided
    if (!uid) {
        res.status(400).json({ error: 'User ID (uid) is required.' });
    }
    upload_1.default.single('file')(req, res, (err) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const { employee_id, email, grade, department_id, manager_uid, reporting_since_date, reporting_till_date, name, status, joining_date, dob, roles, } = req.body;
            // Validate required fields
            if (!email || !name) {
                return res.status(400).json({ error: 'Email and name are required fields.' });
            }
            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                return res.status(400).json({ error: 'Invalid email format.' });
            }
            // Prepare update data
            const updateData = {
                uid: Number(uid),
                employee_id,
                email,
                grade,
                department_id,
                manager_uid,
                reporting_since_date,
                reporting_till_date,
                name,
                status,
                joining_date,
                dob,
                roles,
            };
            console.log(updateData, 'updateData controller');
            // First, check if the user exists by uid
            UserModel_1.default.getUserById(uid, (err, existingUser) => {
                if (err) {
                    console.error('DB Query Error:', err);
                    return res.status(500).json({ error: 'Failed to check existing user.' });
                }
                if (existingUser.length === 0) {
                    return res.status(404).json({ error: 'User not found.' });
                }
                // Check if email is being changed and if it already exists for another user
                if (email !== existingUser[0].email) {
                    UserModel_1.default.findUserByEmail(email, (err, emailResults) => {
                        if (err) {
                            console.error('DB Query Error:', err);
                            return res.status(500).json({ error: 'Failed to check email availability.' });
                        }
                        // If email exists and belongs to another user
                        if (emailResults.length > 0 && emailResults[0].uid !== uid) {
                            return res.status(409).json({ error: 'Email already exists for another user.' });
                        }
                        // Proceed with update if email is available
                        performUpdate();
                    });
                }
                else {
                    // Email not changed, proceed with update directly
                    performUpdate();
                }
            });
            // Helper function to perform the actual update
            const performUpdate = () => {
                UserModel_1.default.updateUser(updateData, (err, result) => {
                    if (err) {
                        console.error('DB Update Error:', err);
                        return res.status(500).json({ error: 'Failed to update user info.' });
                    }
                    if (result.affectedRows === 0) {
                        return res.status(404).json({ error: 'User not found or no changes made.' });
                    }
                    res.status(200).json({
                        message: 'User updated successfully.',
                        result: Object.assign({ uid: uid }, updateData),
                    });
                });
            };
        }
        catch (error) {
            console.error('Update User Error:', error);
            res.status(500).json({ error: 'Failed to update user info.' });
        }
    }));
});
exports.updateUser = updateUser;
// Get all Users
const getAllUsers = (req, res) => {
    UserModel_1.default.getAllUsers((err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to retrieve users.' });
        }
        res.json(results);
    });
};
exports.getAllUsers = getAllUsers;
const getAllManagers = (req, res) => {
    UserModel_1.default.getAllManagers((err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to retrieve users.' });
        }
        res.json(results);
    });
};
exports.getAllManagers = getAllManagers;
// find user by email
const findUserByEmail = (req, res) => {
    const email = req.params.email;
    UserModel_1.default.findUserByEmail(email, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to retrieve user details .' });
        }
        // res.json(results);
    });
};
exports.findUserByEmail = findUserByEmail;
// Get all Users Roles
const getAllUsersRoles = (req, res) => {
    UserModel_1.default.getAllUsersRoles((err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to retrieve users.' });
        }
        res.json(results);
    });
};
exports.getAllUsersRoles = getAllUsersRoles;
// Google Auth Login
const googleAuthLogin = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { token } = req.body;
    try {
        const ticket = yield client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        if (!payload) {
            return res.status(400).json({ message: 'Invalid token payload' });
        }
        const { name, email, picture } = payload;
        console.log(payload, 'payload google auth');
        //Check DB for user or create user here
        if (email) {
            UserModel_1.default.findUserByEmail(email, (err, results) => {
                if (err) {
                    return res.status(500).json({ error: 'Failed to retrieve user details .' });
                }
                console.log(results, 'user results');
                // If user exists then login
                if (results.length > 0) {
                    return res.status(200).json({
                        message: 'Login successful',
                        user: payload,
                        results: results[0]
                    });
                }
                else {
                    return res.status(200).json({
                        message: 'No account with us. Please contact admin.',
                    });
                }
            });
        }
    }
    catch (err) {
        console.error('Token verification failed:', err);
        return res.status(401).json({ message: 'Unauthorized' });
    }
});
exports.googleAuthLogin = googleAuthLogin;
