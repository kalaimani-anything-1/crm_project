//auth.ts
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { storage } from "./storage";
import type { User } from "../shared/schema";

const JWT_SECRET = process.env.SESSION_SECRET || "mmx-trading-secret-key-change-in-production";
const JWT_EXPIRES_IN = "7d";

export interface AuthRequest extends Request {
  user?: User;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(user: User): string {
  return jwt.sign(
    { 
      id: user.id, 
      email: user.email, 
      role: user.role,
      name: user.name 
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

// Middleware to require authentication
export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.token || req.headers.authorization?.replace("Bearer ", "");
    
    if (!token) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }

    const user = await storage.getUser(payload.id);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: "Authentication failed" });
  }
}

// Middleware to require specific roles
export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: "Insufficient permissions",
        required: roles,
        current: req.user.role
      });
    }

    next();
  };
}

// Middleware to check if user is document owner
export async function requireDocumentOwnership(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const documentId = req.params.id || req.params.documentId;
    
    if (!documentId) {
      return res.status(400).json({ error: "Document ID required" });
    }

    const document = await storage.getDocument(documentId);
    
    if (!document) {
      return res.status(404).json({ error: "Document not found" });
    }

    // Admin and Director can access any document
    if (req.user?.role === "Admin" || req.user?.role === "Director") {
      return next();
    }

    // Owner can access their own document
    if (document.ownerId === req.user?.id) {
      return next();
    }

    return res.status(403).json({ error: "You are not the owner of this document" });
  } catch (error) {
    res.status(500).json({ error: "Failed to verify ownership" });
  }
}

// Middleware to check if user can approve
export async function requireApproverPermission(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const documentId = req.params.id || req.params.documentId || req.body.documentId;
    
    if (!documentId) {
      return res.status(400).json({ error: "Document ID required" });
    }

    const document = await storage.getDocument(documentId);
    
    if (!document) {
      return res.status(404).json({ error: "Document not found" });
    }

    // Admin and Director can approve anything
    if (req.user?.role === "Admin" || req.user?.role === "Director") {
      return next();
    }

    // Check if user is the assigned approver
    if (document.approverUserId === req.user?.id) {
      return next();
    }

    // Check if user's role matches the approver role
    if (document.approverRole && document.approverRole === req.user?.role) {
      return next();
    }

    return res.status(403).json({ 
      error: "You are not authorized to approve this document",
      approverRole: document.approverRole,
      approverUserId: document.approverUserId
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to verify approver permission" });
  }
}
