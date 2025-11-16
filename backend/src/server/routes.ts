//routes.ts
import cors from "cors";
import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import multer from "multer";
import cookieParser from "cookie-parser";
import { storage } from "./storage";
import { storageService } from "./storage-service";
import {
  hashPassword,
  comparePassword,
  generateToken,
  requireAuth,
  requireRole,
  requireDocumentOwnership,
  requireApproverPermission,
  type AuthRequest
} from "./auth";
import { PDFDocument, rgb } from "pdf-lib";
import { aiService } from "./ai-service";

const upload = multer({ storage: multer.memoryStorage() });

// Helper function to generate unique Order ID
function generateOrderId(): string {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORD-${year}${month}-${random}`;
}

// Helper function to generate unique Document ID
function generateDocumentId(): string {
  const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
  return `DOC-${random}`;
}

// Helper function to log activity
async function logActivity(data: {
  orderId?: string;
  documentId?: string;
  action: string;
  byUserId: string;
  byUserName: string;
  notes?: string;
}) {
  await storage.createActivityLog(data);
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.use(express.json());
  app.set('trust proxy', false);
  app.use(cookieParser());
  
  // Configure CORS
  app.use(cors({
    origin: 'http://15.206.230.112',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
  
  // Health check and root endpoint
  app.get("/", (req, res) => {
    res.json({
      status: "online",
      service: "MMX TradeFlow API",
      version: "1.0.0",
      timestamp: new Date().toISOString()
    });
  });

  app.get("/api/health", (req, res) => {
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString()
    });
  });

  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { email, password, name, role } = req.body;

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: "User already exists" });
      }

      const hashedPassword = await hashPassword(password);
      const user = await storage.createUser({
        email,
        password: hashedPassword,
        name,
        role: role || "ReadOnly",
      });

      const token = generateToken(user);
console.log("Request protocol:", req.protocol);
console.log("Request secure:", req.secure);
console.log("X-Forwarded-Proto:", req.get('X-Forwarded-Proto'));
res.setHeader('Set-Cookie', `token=${token}; HttpOnly; Max-Age=604800; Path=/; SameSite=Lax`);     
 res.setHeader('Set-Cookie', `token=${token}; HttpOnly; Max-Age=604800; Path=/; SameSite=Lax`);
      res.json({
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      token,
      });
      } catch (error: any) {
      res.status(500).json({ error: error.message });
      } 
     });

  app.post("/api/auth/login", async (req, res) => {
  try {
    console.log("Login attempt:", req.body.email);
    const { email, password } = req.body;

    console.log("Looking up user by email...");
    const user = await storage.getUserByEmail(email);
    console.log("User found:", !!user);

    if (!user) {
      console.log("User not found");
      return res.status(401).json({ error: "Invalid credentials" });
    }

    console.log("Comparing password...");
    const isValidPassword = await comparePassword(password, user.password);
    console.log("Password valid:", isValidPassword);

    if (!isValidPassword) {
      console.log("Invalid password");
      return res.status(401).json({ error: "Invalid credentials" });
    }

    console.log("Generating token...");
    const token = generateToken(user);
    console.log("Token generated successfully");
    console.log("Request protocol:", req.protocol);
    console.log("Request secure:", req.secure);
    console.log("X-Forwarded-Proto:", req.get('X-Forwarded-Proto'));
    res.setHeader('Set-Cookie', `token=${token}; HttpOnly; Max-Age=604800; Path=/; SameSite=Lax`);
    console.log("Login successful for:", email);
    res.json({
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      token,
    });
  } catch (error: any) {
    console.error('Login error details:', error);
    res.status(500).json({ error: error.message || 'Unknown error' });
  }
});

  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("token");
    res.json({ success: true });
  });

  app.get("/api/auth/me", requireAuth, async (req: AuthRequest, res) => {
    res.json({
      user: {
        id: req.user!.id,
        email: req.user!.email,
        name: req.user!.name,
        role: req.user!.role,
      },
    });
  });

  app.patch("/api/auth/profile", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { name, email } = req.body;

      // Check if email is being changed and if it's already taken
      if (email && email !== req.user!.email) {
        const existingUser = await storage.getUserByEmail(email);
        if (existingUser && existingUser.id !== req.user!.id) {
          return res.status(400).json({ error: "Email already in use" });
        }
      }

      const updatedUser = await storage.updateUser(req.user!.id, {
        name: name || req.user!.name,
        email: email || req.user!.email,
      });

      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          name: updatedUser.name,
          role: updatedUser.role,
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/auth/change-password", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { currentPassword, newPassword } = req.body;

      const user = await storage.getUserById(req.user!.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const isValidPassword = await comparePassword(currentPassword, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Current password is incorrect" });
      }

      const hashedPassword = await hashPassword(newPassword);
      await storage.updateUser(req.user!.id, { password: hashedPassword });

      res.json({ success: true, message: "Password changed successfully" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Orders routes
  app.get("/api/orders", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { stage, status } = req.query;
      const filters: any = {};

      if (stage) filters.stage = stage as string;
      if (status) filters.status = status as string;

      // Role-based filtering
      if (req.user!.role !== "Admin" && req.user!.role !== "Director") {
        filters.userId = req.user!.id;
      }

      const orders = await storage.getOrders(filters);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Orders search endpoint with pagination and filtering (must be before :id route)
  app.get("/api/orders/search", requireAuth, async (req: AuthRequest, res) => {
    try {
      const {
        stage,
        status,
        client,
        owner,
        page = "1",
        limit = "10",
        sortBy = "createdAt",
        sortOrder = "desc"
      } = req.query;

      // Build filters
      const filters: any = {};
      if (stage) filters.stage = stage as string;
      if (status) filters.status = status as string;

      // Role-based filtering
      if (req.user!.role !== "Admin" && req.user!.role !== "Director") {
        filters.userId = req.user!.id;
      } else if (owner) {
        filters.userId = owner as string;
      }

      let orders = await storage.getOrders(filters);

      // Filter by client name if provided
      if (client) {
        const clientLower = (client as string).toLowerCase();
        orders = orders.filter(o =>
          o.clientName.toLowerCase().includes(clientLower)
        );
      }

      // Sort orders
      orders.sort((a, b) => {
        const aVal = a[sortBy as keyof typeof a];
        const bVal = b[sortBy as keyof typeof b];

        if (sortOrder === "asc") {
          return aVal > bVal ? 1 : -1;
        } else {
          return aVal < bVal ? 1 : -1;
        }
      });

      // Pagination
      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = startIndex + limitNum;

      const paginatedOrders = orders.slice(startIndex, endIndex);

      res.json({
        orders: paginatedOrders,
        pagination: {
          total: orders.length,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(orders.length / limitNum),
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/orders/:id", requireAuth, async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(order);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/orders", requireAuth, requireRole("Admin", "Director", "Sales"), async (req: AuthRequest, res) => {
    try {
      const orderId = generateOrderId();
      const order = await storage.createOrder({
        ...req.body,
        orderId,
      });

      await logActivity({
        orderId: order.id,
        action: "Order Created",
        byUserId: req.user!.id,
        byUserName: req.user!.name,
        notes: `Order ${orderId} created`,
      });

      res.status(201).json(order);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/orders/:id", requireAuth, async (req: AuthRequest, res) => {
    try {
      const order = await storage.updateOrder(req.params.id, req.body);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      await logActivity({
        orderId: order.id,
        action: "Order Updated",
        byUserId: req.user!.id,
        byUserName: req.user!.name,
        notes: "Order details updated",
      });

      res.json(order);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Documents routes
  app.get("/api/documents", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { orderId } = req.query;
      if (!orderId) {
        return res.status(400).json({ error: "orderId is required" });
      }

      const documents = await storage.getDocumentsByOrderId(orderId as string);
      res.json(documents);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/documents", requireAuth, upload.array("files", 100), async (req: AuthRequest, res) => {
    try {
      const { orderId, stage, docType, approverRole, approverUserId, logicalFilename } = req.body;
      const files = req.files as Express.Multer.File[];

      const documentId = generateDocumentId();
      const uploadedFiles = [];

      if (files && files.length > 0) {
        for (const file of files) {
          const uploadedFile = await storageService.uploadFile(file, documentId);
          uploadedFiles.push(uploadedFile);
        }
      }

      const document = await storage.createDocument({
        documentId,
        orderId,
        stage,
        docType,
        status: "Draft",
        ownerId: req.user!.id,
        approverRole: approverRole || null,
        approverUserId: approverUserId || null,
        version: 1,
        logicalFilename: logicalFilename || files?.[0]?.originalname,
        files: uploadedFiles as any,
        auditLog: [{
          action: "Document Created",
          byUserId: req.user!.id,
          byUserName: req.user!.name,
          at: new Date().toISOString(),
          notes: "Initial document creation",
        }] as any,
      });

      await logActivity({
        orderId,
        documentId: document.id,
        action: "Document Created",
        byUserId: req.user!.id,
        byUserName: req.user!.name,
        notes: `${docType} document created`,
      });

      res.status(201).json(document);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Submit document for approval (only owner can submit)
  app.post("/api/documents/:id/submit", requireAuth, requireDocumentOwnership, async (req: AuthRequest, res) => {
    try {
      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }

      if (document.status !== "Draft") {
        return res.status(400).json({ error: "Only Draft documents can be submitted" });
      }

      const updatedDoc = await storage.updateDocument(req.params.id, {
        status: "Submitted",
        auditLog: [
          ...(document.auditLog || []),
          {
            action: "Submitted for Approval",
            byUserId: req.user!.id,
            byUserName: req.user!.name,
            at: new Date().toISOString(),
          },
        ] as any,
      });

      // Create approval request
      if (document.approverUserId) {
        await storage.createApproval({
          documentId: document.id,
          requestedById: req.user!.id,
          approverId: document.approverUserId,
          status: "Pending",
        });
      }

      await logActivity({
        orderId: document.orderId,
        documentId: document.id,
        action: "Document Submitted",
        byUserId: req.user!.id,
        byUserName: req.user!.name,
        notes: "Document submitted for approval",
      });

      res.json(updatedDoc);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Approve/Reject/Request Changes (only approver can do this)
  app.post("/api/documents/:id/approve", requireAuth, requireApproverPermission, async (req: AuthRequest, res) => {
    try {
      const { action, comment } = req.body; // action: "Approved" | "Rejected" | "ChangesRequested"
      const document = await storage.getDocument(req.params.id);

      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }

      const updatedDoc = await storage.updateDocument(req.params.id, {
        status: action,
        auditLog: [
          ...(document.auditLog || []),
          {
            action,
            byUserId: req.user!.id,
            byUserName: req.user!.name,
            at: new Date().toISOString(),
            notes: comment,
          },
        ] as any,
      });

      // Update approval record
      const approvals = await storage.getApprovalsByApproverId(req.user!.id);
      const approval = approvals.find(a => a.documentId === document.id && a.status === "Pending");

      if (approval) {
        await storage.updateApproval(approval.id, {
          status: action === "Approved" ? "Approved" : action === "Rejected" ? "Rejected" : "ChangesRequested",
          comment,
        });
      }

      await logActivity({
        orderId: document.orderId,
        documentId: document.id,
        action,
        byUserId: req.user!.id,
        byUserName: req.user!.name,
        notes: comment,
      });

      res.json(updatedDoc);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // New Version endpoint
  app.post("/api/documents/:id/new-version", requireAuth, requireDocumentOwnership, async (req: AuthRequest, res) => {
    try {
      const originalDoc = await storage.getDocument(req.params.id);
      if (!originalDoc) {
        return res.status(404).json({ error: "Document not found" });
      }

      const documentId = generateDocumentId();
      const newDocument = await storage.createDocument({
        documentId,
        orderId: originalDoc.orderId,
        stage: originalDoc.stage,
        docType: originalDoc.docType,
        status: "Draft",
        ownerId: req.user!.id,
        approverRole: originalDoc.approverRole,
        approverUserId: originalDoc.approverUserId,
        version: (originalDoc.version || 1) + 1,
        logicalFilename: originalDoc.logicalFilename,
        files: originalDoc.files, // Preserve files from original version
        auditLog: [{
          action: "New Version Created",
          byUserId: req.user!.id,
          byUserName: req.user!.name,
          at: new Date().toISOString(),
          notes: `Created from version ${originalDoc.version}`,
        }] as any,
      });

      await logActivity({
        orderId: originalDoc.orderId,
        documentId: newDocument.id,
        action: "New Version Created",
        byUserId: req.user!.id,
        byUserName: req.user!.name,
        notes: `Version ${newDocument.version} created from ${originalDoc.documentId}`,
      });

      res.status(201).json(newDocument);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Download document with watermark
  app.get("/api/documents/:id/download", requireAuth, async (req: AuthRequest, res) => {
    try {
      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }

      const order = await storage.getOrder(document.orderId);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      const files = document.files as any[];
      if (!files || files.length === 0) {
        return res.status(404).json({ error: "No files attached to document" });
      }

      const fileToDownload = files[0];
      const fileBuffer = await storageService.getFile(fileToDownload.path);

      // Check if it's a PDF, if so add watermark
      if (fileToDownload.filename.toLowerCase().endsWith('.pdf')) {
        try {
          const pdfDoc = await PDFDocument.load(fileBuffer);
          const pages = pdfDoc.getPages();

          const watermarkText = `${order.orderId} | ${req.user!.name} | ${new Date().toISOString()}`;

          for (const page of pages) {
            const { width, height } = page.getSize();
            page.drawText(watermarkText, {
              x: 50,
              y: height - 30,
              size: 10,
              color: rgb(0.5, 0.5, 0.5),
            });
          }

          const pdfBytes = await pdfDoc.save();
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', `attachment; filename="${fileToDownload.filename}"`);
          res.send(Buffer.from(pdfBytes));
          return;
        } catch (pdfError) {
          console.error("PDF watermark error, sending original:", pdfError);
        }
      }

      // Send original file if not PDF or watermarking failed
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="${fileToDownload.filename}"`);
      res.send(fileBuffer);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Approvals routes
  app.get("/api/approvals", requireAuth, async (req: AuthRequest, res) => {
    try {
      let approvals;

      // Admin and Director can see all pending approvals
      if (req.user!.role === "Admin" || req.user!.role === "Director") {
        approvals = await storage.getAllPendingApprovals();
      } else {
        // Other roles only see approvals where they are the approver
        approvals = await storage.getApprovalsByApproverId(req.user!.id);
      }

      res.json(approvals);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Payments routes
  app.get("/api/payments", requireAuth, requireRole("Admin", "Director", "Finance"), async (req, res) => {
    try {
      const { orderId } = req.query;

      let payments;
      if (orderId) {
        payments = await storage.getPaymentsByOrderId(orderId as string);
      } else {
        payments = await storage.getAllPayments();
      }

      res.json(payments);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/payments", requireAuth, requireRole("Admin", "Director", "Finance"), upload.array("files"), async (req: AuthRequest, res) => {
    try {
      const { orderId, type, amount, currency, date, notes } = req.body;
      const files = req.files as Express.Multer.File[];

      const uploadedFiles = [];
      if (files && files.length > 0) {
        for (const file of files) {
          const uploadedFile = await storageService.uploadFile(file, `payment_${orderId}`);
          uploadedFiles.push(uploadedFile);
        }
      }

      const payment = await storage.createPayment({
        orderId,
        type,
        amount: parseInt(amount),
        currency: currency || "USD",
        date: new Date(date),
        status: "Pending",
        files: uploadedFiles as any,
        notes,
      });

      await logActivity({
        orderId,
        action: "Payment Recorded",
        byUserId: req.user!.id,
        byUserName: req.user!.name,
        notes: `${type} of ${amount} ${currency}`,
      });

      res.status(201).json(payment);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Activity logs routes
  app.get("/api/activity-logs", requireAuth, async (req, res) => {
    try {
      const { orderId, documentId } = req.query;

      let logs;
      if (orderId) {
        logs = await storage.getActivityLogsByOrderId(orderId as string);
      } else if (documentId) {
        logs = await storage.getActivityLogsByDocumentId(documentId as string);
      } else {
        return res.status(400).json({ error: "orderId or documentId is required" });
      }

      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Templates routes
  app.get("/api/templates", requireAuth, async (req, res) => {
    try {
      const templates = await storage.getTemplates();
      res.json(templates);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/templates", requireAuth, requireRole("Admin", "Director"), upload.single("baseFile"), async (req: AuthRequest, res) => {
    try {
      const { name, docType, variables } = req.body;
      const file = req.file;

      let baseFilePath;
      if (file) {
        const uploadedFile = await storageService.uploadFile(file, "template");
        baseFilePath = uploadedFile.path;
      }

      const template = await storage.createTemplate({
        name,
        docType,
        variables: JSON.parse(variables || "[]"),
        baseFilePath,
      });

      res.status(201).json(template);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/templates/:id", requireAuth, requireRole("Admin", "Director"), async (req, res) => {
    try {
      await storage.deleteTemplate(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Customization Preferences routes
  app.get("/api/customization", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.user!.id;
      let preferences = await storage.getCustomizationPreference(userId);

      // If no preferences exist, create default ones
      if (!preferences) {
        preferences = await storage.createCustomizationPreference({
          userId,
          scope: "user",
          dashboardWidgets: ["activeOrders", "approvalsPending", "docsInProgress", "paymentsDue"],
          themeColors: {},
          layoutSettings: {},
          brandingSettings: {},
        });
      }

      res.json(preferences);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/customization", requireAuth, requireRole("Admin", "Director"), async (req: AuthRequest, res) => {
    try {
      const userId = req.user!.id;
      const { dashboardWidgets, themeColors, layoutSettings, brandingSettings, scope } = req.body;

      // Check if preferences exist
      const existing = await storage.getCustomizationPreference(userId);

      let preferences;
      if (existing) {
        // Update existing preferences
        preferences = await storage.updateCustomizationPreference(userId, {
          dashboardWidgets,
          themeColors,
          layoutSettings,
          brandingSettings,
          scope,
        });
      } else {
        // Create new preferences
        preferences = await storage.createCustomizationPreference({
          userId,
          scope: scope || "user",
          dashboardWidgets: dashboardWidgets || ["activeOrders", "approvalsPending", "docsInProgress", "paymentsDue"],
          themeColors: themeColors || {},
          layoutSettings: layoutSettings || {},
          brandingSettings: brandingSettings || {},
        });
      }

      res.json(preferences);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // AI-Powered Document Generation Routes with RBAC and Persistence
  app.post("/api/ai/generate-document", requireAuth, requireRole("Admin", "Director", "DocsTeam", "Sales", "Procurement"), async (req: AuthRequest, res) => {
    try {
      const { orderId, templateId, additionalContext, saveToDatabase = false } = req.body;

      const order = await storage.getOrder(orderId);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      const template = await storage.getTemplate(templateId);
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }

      const generatedDoc = await aiService.generateDocumentFromTemplate(
        order,
        template,
        additionalContext
      );

      // Save to database if requested
      let savedDocument;
      if (saveToDatabase) {
        const documentId = generateDocumentId();

        // Determine approver role using AI
        const approverRole = await aiService.determineApproverRole(
          generatedDoc.docType,
          order.currentStage,
          generatedDoc.content
        );

        // Store generated content with actual text data in metadata
        const contentFile = {
          filename: `${generatedDoc.docType}_AI_Generated.txt`,
          path: `ai_generated_${documentId}.txt`,
          size: Buffer.byteLength(generatedDoc.content, 'utf8'),
          uploadedAt: new Date().toISOString(),
          contentText: generatedDoc.content, // Store actual generated content
        };

        // Create document in database with stored content
        savedDocument = await storage.createDocument({
          documentId,
          orderId: order.id,
          stage: order.currentStage,
          docType: generatedDoc.docType,
          ownerId: req.user!.id,
          approverRole: approverRole as any,
          status: "Submitted", // Set to Submitted to trigger approval
          files: [contentFile] as any,
          logicalFilename: `${generatedDoc.docType}_AI_Generated.txt`,
          auditLog: [
            {
              action: "AI Generated",
              byUserId: req.user!.id,
              byUserName: req.user!.name,
              at: new Date().toISOString(),
              notes: `Generated with ${Math.round(generatedDoc.confidence * 100)}% confidence`,
            },
            {
              action: "Submitted for Approval",
              byUserId: req.user!.id,
              byUserName: req.user!.name,
              at: new Date().toISOString(),
              notes: "Auto-submitted after AI generation",
            },
          ],
        });

        // Find approver user by role - getAllUsers is now guaranteed to exist
        const approvers = await storage.getAllUsers();
        const approver = approvers.find(u => u.role === approverRole);

        if (approver) {
          // Create approval record to trigger workflow
          await storage.createApproval({
            documentId: savedDocument.id,
            requestedById: req.user!.id,
            approverId: approver.id,
            status: "Pending",
          });
        }

        await logActivity({
          orderId: order.id,
          documentId: savedDocument.id,
          action: "AI Document Generated & Submitted",
          byUserId: req.user!.id,
          byUserName: req.user!.name,
          notes: `${generatedDoc.docType} auto-generated and submitted for approval`,
        });
      }

      res.json({
        ...generatedDoc,
        savedDocument,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/ai/generate-bulk-documents", requireAuth, requireRole("Admin", "Director", "DocsTeam"), async (req: AuthRequest, res) => {
    try {
      const { orderId, saveToDatabase = false } = req.body;

      const order = await storage.getOrder(orderId);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      const templates = await storage.getTemplates();
      const generatedDocs = await aiService.generateBulkDocuments(order, templates);

      const savedDocuments = [];

      // Save all documents if requested
      if (saveToDatabase) {
        // Get all users once for approver lookup - getAllUsers is now guaranteed to exist
        const allUsers = await storage.getAllUsers();

        for (const doc of generatedDocs) {
          const documentId = generateDocumentId();

          const approverRole = await aiService.determineApproverRole(
            doc.docType,
            order.currentStage,
            doc.content
          );

          // Store generated content with actual text data in metadata
          const contentFile = {
            filename: `${doc.docType}_AI_Generated.txt`,
            path: `ai_generated_${documentId}.txt`,
            size: Buffer.byteLength(doc.content, 'utf8'),
            uploadedAt: new Date().toISOString(),
            contentText: doc.content, // Store actual generated content
          };

          const savedDoc = await storage.createDocument({
            documentId,
            orderId: order.id,
            stage: order.currentStage,
            docType: doc.docType,
            ownerId: req.user!.id,
            approverRole: approverRole as any,
            status: "Submitted", // Set to Submitted to trigger approval
            files: [contentFile] as any,
            logicalFilename: `${doc.docType}_AI_Generated.txt`,
            auditLog: [
              {
                action: "AI Generated",
                byUserId: req.user!.id,
                byUserName: req.user!.name,
                at: new Date().toISOString(),
                notes: `Auto-generated with ${Math.round(doc.confidence * 100)}% confidence`,
              },
              {
                action: "Submitted for Approval",
                byUserId: req.user!.id,
                byUserName: req.user!.name,
                at: new Date().toISOString(),
                notes: "Auto-submitted after AI generation",
              },
            ],
          });

          // Find approver and create approval record
          const approver = allUsers.find(u => u.role === approverRole);
          if (approver) {
            await storage.createApproval({
              documentId: savedDoc.id,
              requestedById: req.user!.id,
              approverId: approver.id,
              status: "Pending",
            });
          }

          savedDocuments.push(savedDoc);
        }

        await logActivity({
          orderId: order.id,
          action: "Bulk AI Document Generation",
          byUserId: req.user!.id,
          byUserName: req.user!.name,
          notes: `Generated ${generatedDocs.length} documents and submitted for approval`,
        });
      }

      res.json({
        orderId: order.id,
        orderNumber: order.orderId,
        documentsGenerated: generatedDocs.length,
        documents: generatedDocs,
        savedDocuments: saveToDatabase ? savedDocuments : undefined,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/ai/extract-data", requireAuth, requireRole("Admin", "Director", "DocsTeam"), upload.single("file"), async (req: AuthRequest, res) => {
    try {
      const { docType } = req.body;
      const file = req.file;

      if (!file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      // Use real OCR/PDF extraction
      const extractedData = await aiService.extractDataFromDocument(
        file.buffer,
        file.mimetype,
        docType
      );

      res.json({
        filename: file.originalname,
        docType,
        extractedData,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/ai/validate-document", requireAuth, requireRole("Admin", "Director", "DocsTeam", "Sales", "Procurement"), async (req: AuthRequest, res) => {
    try {
      const { documentContent, docType } = req.body;

      const validation = await aiService.validateDocument(documentContent, docType);

      res.json(validation);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/ai/auto-fill", requireAuth, requireRole("Admin", "Director", "DocsTeam", "Sales", "Procurement"), async (req: AuthRequest, res) => {
    try {
      const { documentContent, orderId, existingFields } = req.body;

      const order = await storage.getOrder(orderId);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      const autoFilledFields = await aiService.autoFillFields(
        documentContent,
        order,
        existingFields || {}
      );

      res.json({ fields: autoFilledFields });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/ai/determine-approver", requireAuth, requireRole("Admin", "Director", "DocsTeam"), async (req: AuthRequest, res) => {
    try {
      const { docType, orderStage, documentContent } = req.body;

      const approverRole = await aiService.determineApproverRole(
        docType,
        orderStage,
        documentContent
      );

      res.json({ approverRole });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Stats endpoints
  app.get("/api/stats/active-orders", requireAuth, async (req: AuthRequest, res) => {
    try {
      const filters: any = {};
      if (req.user!.role !== "Admin" && req.user!.role !== "Director") {
        filters.userId = req.user!.id;
      }

      const allOrders = await storage.getOrders(filters);
      const activeOrders = allOrders.filter(o =>
        !["Completed", "OnHold"].includes(o.status)
      ).length;

      res.json({ count: activeOrders });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/stats/approvals-pending", requireAuth, async (req: AuthRequest, res) => {
    try {
      let approvals;

      // Admin and Director can see all pending approvals
      if (req.user!.role === "Admin" || req.user!.role === "Director") {
        approvals = await storage.getAllPendingApprovals();
      } else {
        // Other roles only see approvals where they are the approver
        approvals = await storage.getApprovalsByApproverId(req.user!.id);
        approvals = approvals.filter(a => a.status === "Pending");
      }

      res.json({ count: approvals.length });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/stats/docs-in-progress", requireAuth, async (req: AuthRequest, res) => {
    try {
      const filters: any = {};
      if (req.user!.role !== "Admin" && req.user!.role !== "Director") {
        filters.userId = req.user!.id;
      }

      const allOrders = await storage.getOrders(filters);
      let docsInProgress = 0;

      for (const order of allOrders) {
        const docs = await storage.getDocumentsByOrderId(order.id);
        docsInProgress += docs.filter(d =>
          ["Draft", "Submitted", "UnderReview", "ChangesRequested"].includes(d.status)
        ).length;
      }

      res.json({ count: docsInProgress });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/stats/payments-due", requireAuth, async (req: AuthRequest, res) => {
    try {
      let paymentsDue = 0;

      if (req.user!.role === "Admin" || req.user!.role === "Director" || req.user!.role === "Finance") {
        const filters: any = {};
        if (req.user!.role !== "Admin" && req.user!.role !== "Director") {
          filters.userId = req.user!.id;
        }

        const allOrders = await storage.getOrders(filters);
        for (const order of allOrders) {
          const payments = await storage.getPaymentsByOrderId(order.id);
          const pending = payments.filter(p => p.status === "Pending");
          paymentsDue += pending.reduce((sum, p) => sum + p.amount, 0);
        }
      }

      res.json({ amount: paymentsDue });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // File serving endpoint for local storage
  app.get("/api/files/:filename", requireAuth, async (req, res) => {
    try {
      const fileBuffer = await storageService.getFile(req.params.filename);
      res.setHeader('Content-Type', 'application/octet-stream');
      res.send(fileBuffer);
    } catch (error: any) {
      res.status(404).json({ error: "File not found" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
