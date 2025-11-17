import User from '../Models/user.model.js';
import { generateToken } from '../Helpers/jwt.helper.js';
import { successResponse, errorResponse } from '../Helpers/response.helper.js';

export const register = async (req, res) => {
    try {
        const { username, email, phoneNumber, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email }, { phoneNumber }]
        });

        if (existingUser) {
            return errorResponse(res, 'User with this email or phone number already exists', 409);
        }

        const user = new User({
            username,
            email,
            phoneNumber,
            password
        });

        await user.save();

        const token = generateToken(user);

        successResponse(res, 'User registered successfully', {
            user,
            token
        }, 201);

    } catch (error) {
        console.error('Register error:', error);
        errorResponse(res, 'Registration failed');
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user and include password for comparison
        const user = await User.findOne({ email }).select('+password');

        if (!user || !(await user.comparePassword(password))) {
            return errorResponse(res, 'Invalid email or password', 401);
        }

        if (!user.isActive) {
            return errorResponse(res, 'Account is deactivated', 403);
        }

        // Update last login
        user.lastLogin = new Date();
        await user.save();

        const token = generateToken(user);

        successResponse(res, 'Login successful', {
            user,
            token
        });

    } catch (error) {
        console.error('Login error:', error);
        errorResponse(res, 'Login failed');
    }
};

export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        
        if (!user) {
            return errorResponse(res, 'User not found', 404);
        }

        successResponse(res, 'Profile retrieved successfully', { user });

    } catch (error) {
        console.error('Get profile error:', error);
        errorResponse(res, 'Failed to get profile');
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { username, phoneNumber } = req.body;
        const updates = {};

        if (username) updates.username = username;
        if (phoneNumber) updates.phoneNumber = phoneNumber;

        const user = await User.findByIdAndUpdate(
            req.user._id,
            updates,
            { new: true, runValidators: true }
        );

        successResponse(res, 'Profile updated successfully', { user });

    } catch (error) {
        console.error('Update profile error:', error);
        
        if (error.code === 11000) {
            return errorResponse(res, 'Phone number already exists', 409);
        }
        
        errorResponse(res, 'Failed to update profile');
    }
};