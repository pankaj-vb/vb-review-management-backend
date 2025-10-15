// src/controllers/FileController.ts
import { Request, Response } from 'express';
import upload from '../middleware/upload';
import UserModel from '../models/UserModel';
import { User } from '../types/User';
import fs from "fs";
import { OAuth2Client } from 'google-auth-library';
import dotenv from 'dotenv';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Handle Users
export const createUser = async (req: Request, res: Response): Promise<void> => {

  const { uid } = req.params || null;

  upload.single('file')(req, res, async (err: any) => {

    console.log(req.body, 'req.body controller')
    // console.log(req.file, 'req.file controller')

    // get the User data
    // const bodyData = JSON.parse(req.body.user);

    // const avatar = req.file;

    const {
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
    } = req.body;

    try {
      const newUser: User = {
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
      UserModel.findUserByEmail(email, (err, results) => {
        if (err) {
          console.error('DB Query Error:', err);
          return res.status(500).json({ error: 'Failed to check existing user.' });
        }

        console.log(results, 'results User by email');

        if (results.length > 0) {
          return res.status(409).json({ error: 'User already exists.' });
        }

        // If no user found by email id then create a new one
        UserModel.createUser(newUser, (err, result) => {
          if (err) {
            console.error('DB Insert Error:', err);
            res.status(500).json({ error: 'Failed to save user info.' });
          }
          res.status(201).json({
            message: 'User saved successfully.',
            result: {
              id: result.insertId,
              ...newUser,
            },
          });
        });
      });
    } catch (error) {
      console.error('DB Insert Error:', error);
      res.status(500).json({ error: 'Failed to save user info.' });
    }

  });
};

// Update User
export const updateUser = async (req: Request, res: Response): Promise<void> => {
  const { uid } = req.params;

  // Check if uid is provided
  if (!uid) {
    res.status(400).json({ error: 'User ID (uid) is required.' });
  }

  upload.single('file')(req, res, async (err: any) => {
    try {
      const {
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
      } = req.body;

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
      const updateData: User = {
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
      UserModel.getUserById(uid, (err, existingUser) => {
        if (err) {
          console.error('DB Query Error:', err);
          return res.status(500).json({ error: 'Failed to check existing user.' });
        }

        if (existingUser.length === 0) {
          return res.status(404).json({ error: 'User not found.' });
        }

        // Check if email is being changed and if it already exists for another user
        if (email !== existingUser[0].email) {
          UserModel.findUserByEmail(email, (err, emailResults) => {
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
        } else {
          // Email not changed, proceed with update directly
          performUpdate();
        }
      });

      // Helper function to perform the actual update
      const performUpdate = () => {
        UserModel.updateUser(updateData, (err, result) => {
          if (err) {
            console.error('DB Update Error:', err);
            return res.status(500).json({ error: 'Failed to update user info.' });
          }

          if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'User not found or no changes made.' });
          }

          res.status(200).json({
            message: 'User updated successfully.',
            result: {
              uid: uid,
              ...updateData,
            },
          });
        });
      };

    } catch (error) {
      console.error('Update User Error:', error);
      res.status(500).json({ error: 'Failed to update user info.' });
    }
  });
};

// Get all Users
export const getAllUsers = (req: Request, res: Response) => {
  UserModel.getAllUsers((err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to retrieve users.' });
    }
    res.json(results);
  });
};

export const getAllManagers = (req: Request, res: Response) => {
  UserModel.getAllManagers((err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to retrieve users.' });
    }
    res.json(results);
  });
};

// find user by email
export const findUserByEmail = (req: Request, res: Response) => {
  const email = req.params.email;
  UserModel.findUserByEmail(email, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to retrieve user details .' });
    }
    // res.json(results);
  });
};

// Get all Users Roles
export const getAllUsersRoles = (req: Request, res: Response) => {
  UserModel.getAllUsersRoles((err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to retrieve users.' });
    }
    res.json(results);
  });
};

// Google Auth Login
export const googleAuthLogin = async (req: Request, res: Response) => {
  const { token } = req.body;

  try {
    const ticket = await client.verifyIdToken({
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
      UserModel.findUserByEmail(email, (err, results) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to retrieve user details .' });
        }
        console.log(results, 'user results');

        // If user exists then login
        if(results.length > 0) {
          return res.status(200).json({
            message: 'Login successful',
            user: payload,
            results: results[0]
          });
        } else {
          return res.status(200).json({
            message: 'No account with us. Please contact admin.',
          });
        }
      });

    }
  } catch (err) {
    console.error('Token verification failed:', err);
    return res.status(401).json({ message: 'Unauthorized' });
  }
};
