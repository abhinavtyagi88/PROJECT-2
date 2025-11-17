import jwt from "jsonwebtoken";
import User from "../Models/user.model.js";

export const authenticate = async (req, res, next) => {
    try {
        const token =  req.cookies?.token || req.header('Authorization')?.replace('Bearer ', '');
        console.log(req.cookies?.token , req.header('Authorization')?.replace('Bearer ', ''));
        
        

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access token required'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        req.user = {
            _id: decoded.id,
            email: decoded.email,
            role: decoded.role,
            username: decoded.username
        };

        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expired'
            });
        }

        res.status(401).json({
            success: false,
            message: 'Authentication failed'
        });
    }
};

export const authorize = (roles = []) => {
    if (typeof roles === 'string') {
        roles = [roles];
    }

    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        if (roles.length > 0 && !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Insufficient permissions. Required role: ${roles.join(', ')}`
            });
        }

        next();
    };
};

export const auth = (roles = []) => {
    return async (req, res, next) => {
        try {
            const token =  req.cookies?.token||req.header('Authorization')?.replace('Bearer ', '');
            console.log(req.cookies?.token , req.header('Authorization')?.replace('Bearer ', ''));
            
            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: 'Access token required'
                });
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            req.user = {
                _id: decoded.id,
                email: decoded.email,
                role: decoded.role,
                username: decoded.username
            };
            console.log(req.user);

            if (decoded.role !== 'admin') {
                return res.status(401).json({ success: false, message: 'You Are Not Authirized To Take This ACTION' });
            }
            
            // if (roles.length > 0 && !roles.includes(req.user.role)) {
            //     return res.status(403).json({
            //         success: false,
            //         message: `Insufficient permissions. Required role: 
            //         `
            //     });
            // }

            next();
        } catch (error) {
            if (error.name === 'JsonWebTokenError') {
                return res.status(401).json({ success: false, message: 'Invalid token' });
            }
            
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({ success: false, message: 'Token expired' });
            }
            
            res.status(401).json({ success: false, message: 'Authentication failed' });
        }
    };
};

export const requireAdmin = auth('admin');
// export const requireUser = auth('user');