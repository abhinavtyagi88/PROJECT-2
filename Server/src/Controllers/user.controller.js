import User from '../Models/user.model.js';
import { successResponse, errorResponse } from '../Helpers/response.helper.js';


// export const createUser = async (req, res) => {
//     try {
//         const { username, email, phoneNumber, password, role } = req.body;
//         const existingUser = await User.findOne({
//             $or: [{ email }, { phoneNumber }]
//         });
//         if (existingUser) {
//             return errorResponse(res, 'User with this email or phone number already exists', 409);
//         }
//         const user = new User({
//             username,
//             email,
//             phoneNumber,
//             password,
//             role
//         });
//         await user.save();
//         successResponse(res, 'User created successfully', { user }, 201);
//     } catch (error) {
//         console.error('Create user error:', error);
//         errorResponse(res, 'Failed to create user');
//     }
// };

export const getUsers = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search,
            role,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

        // Build filter
        const filter = {};

        if (search) {
            filter.$or = [
                { username: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        if (role) {
            filter.role = role;
        }

        const users = await User.find(filter)
            .sort(sort)
            .skip(skip)
            .limit(parseInt(limit));

        const totalUsers = await User.countDocuments(filter);
        const totalPages = Math.ceil(totalUsers / limit);

        successResponse(res, 'Users retrieved successfully', {
            users,
            pagination: {
                currentPage: parseInt(page),
                totalPages,
                totalUsers,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        });

    } catch (error) {
        console.error('Get users error:', error);
        errorResponse(res, 'Failed to get users');
    }
};

export const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return errorResponse(res, 'User not found', 404);
        }

        successResponse(res, 'User retrieved successfully', { user });

    } catch (error) {
        console.error('Get user error:', error);
        errorResponse(res, 'Failed to get user');
    }
};

export const updateUser = async (req, res) => {
    try {
        const { username, email, phoneNumber, role, isActive } = req.body;

        const user = await User.findById(req.params.id);

        if (!user) {
            return errorResponse(res, 'User not found', 404);
        }

        // Update fields
        if (username) user.username = username;
        if (email) user.email = email;
        if (phoneNumber) user.phoneNumber = phoneNumber;
        if (role) user.role = role;
        if (isActive !== undefined) user.isActive = isActive;

        await user.save();

        successResponse(res, 'User updated successfully', { user });

    } catch (error) {
        console.error('Update user error:', error);
        
        if (error.code === 11000) {
            return errorResponse(res, 'Email or phone number already exists', 409);
        }
        
        errorResponse(res, 'Failed to update user');
    }
};

export const deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return errorResponse(res, 'User not found', 404);
        }

        successResponse(res, 'User deleted successfully');

    } catch (error) {
        console.error('Delete user error:', error);
        errorResponse(res, 'Failed to delete user');
    }
};