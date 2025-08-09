import { NextFunction, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/user.model';
import { AppError } from '../middleware/error.middleware';
import { AuthRequest } from '../types/request.types';
import config from '../config/config';
import EmailService from '../utils/email.utils';
import { ITransaction, IResponse } from '../types/payment.types';
import { initializeTransaction, verifyTransaction } from '../services/payment.service';
import Account from '../models/account.model';

// Register a new user
export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError('User already exists with this email', 400));
    }

    // Create new user
    const user = new User({
      name,
      email,
      password
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id },
      config.jwt.secret,
    );

    const link = `${req.protocol}://${req.get("host")}/api/v1/users/email/verify/${token}`
    EmailService.sendVerificationMail(user as IUser, link)

    // Return user info without password
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt
    };

    res.status(201).json({
      success: true,
      message: 'A verification link has been sent to your email',
      data: userResponse,
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    next(error)
  }
};

// verify user email
export const verifyEmail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    //get the verification token
    const {token} = req.params
    if(!token){
     return next(new AppError("Invalid Link", 400))
    }

    // decode the token
    const decoded = jwt.verify(token, config.jwt.secret) as {id: string}

    // find the user
    const user = await User.findById(decoded.id)
    if(!user){
      return next(new AppError('User not found', 404))
    }
    // check if the user is already verified
    if(user.isEmailVerified){
      return next(new AppError('User alread verified', 400))
    }
    // verify the user
    user.isEmailVerified = true
    await user.save()

    res.status(201).json({
      success: true,
      message: 'Verification Successful',
    })

    // res.redirect('https://finwise-success-verification.com')
  } catch (error) {
    next(error)
  }
}

// Login user
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return next(new AppError('Email and password are required', 400));
    }

    // Find user
    const user = await User.findOne({ email }).select('+password').populate('account', '-user');
    if (!user) {
      return next(new AppError('Invalid credentials', 401));
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return next(new AppError('Invalid credentials', 401));
    }

    if(!user.isEmailVerified){
      return next(new AppError('Email not verified! Kindly verify your email to continue', 400));
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id },
      config.jwt.secret,
      { expiresIn: config.jwt.accessExpirationInterval }
    );

    // Return user info without password
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      userName: user.userName,
      accountDetails: user.account,
      createdAt: user.createdAt
    };

    res.status(200).json({
      success: true,
      data: userResponse,
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    next(error)
  }
};

// Get current user profile
export const getProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user?.id).populate('account', '-user');
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    res.status(200).json({
      success: true,
      data: {user}
    });
  } catch (error) {
    console.error('Get profile error:', error);
    next(error)
  }
};

// Update user profile
export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, userName, DOB, country, state, city, address, postalCode } = req.body;

    const user = await User.findById(req.user?.id)
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    // structure the editable data
    const data = {
      name: name ? name : user.name,
      userName: userName ? userName : user.userName,
      DOB: DOB ? DOB : user.DOB,
      country: country ? country : user.country,
      state: state ? state : user.state,
      city: city ? city : user.city,
      address: address ? address : user.address,
      postalCode: postalCode ? postalCode : user.postalCode,
    }

    const updateUser = await User.findByIdAndUpdate(
      req.user?.id,
      data,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: {updateUser}
    });
  } catch (error) {
    console.error('Update profile error:', error);
    next(error)
  }
};

// Change password
export const changePassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return next(new AppError('Current password and new password are required', 400));
    }

    if (newPassword.length < 8) {
      return next(new AppError('New password must be at least 8 characters', 400));
    }

    // Get user with password
    const user = await User.findById(req.user?.id).select('+password');
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return next(new AppError('Current password is incorrect', 401));
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    next(error)
  }
};

export const createPin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {

    const {pin} = req.body

    if (typeof pin !== 'number' || !pin || isNaN(Number(pin))) {
      return next(new AppError('PIN cnnot be empty and must be a number', 400))
    }

    const user = await User.findById(req.user?.id)
    if(!user){
      return next(new AppError('user not found', 404))
    }
    if(!user.transferPin){
      return next(new AppError('user already has an existing pin', 400))
    }

    user.transferPin = pin
    await user.save()

    res.status(200).json({
      success: true,
      message: "Transfer pin created successful"
    })
    
  } catch (error) {
    console.error('pin creation error: ', error);
    next(error)
  }
}

export const changePin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { currentPin, newPin } = req.body;

    if (typeof newPin !== 'number' || !newPin || !currentPin || isNaN(Number(newPin))) {
      return next(new AppError('New pin & current pin cannot be empty and must be a number', 400))
    }

    if (newPin < 4) {
      return next(new AppError('New password must be at least 4 numbers', 400));
    }

    // Get user with password
    const user = await User.findById(req.user?.id).select('+transferPin');
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    // Verify current password
    if (user.transferPin !== currentPin) {
      return next(new AppError('Current transferPin is incorrect', 401));
    }

    user.transferPin = newPin;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'transferPin updated successfully'
    });
  } catch (error) {
    console.error('Change transferPin error:', error);
    next(error)
  }
};
