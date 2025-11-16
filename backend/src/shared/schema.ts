//shared/schema.ts
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, json, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const roleEnum = pgEnum("role", ["Admin", "Director", "Sales", "Procurement", "DocsTeam", "Finance", "ReadOnly"]);
export const stageEnum = pgEnum("stage", ["Sales", "Procurement", "ExportDocs", "Finance"]);
export const orderStatusEnum = pgEnum("order_status", [
  "Enquiry", "QuotationSent", "CostingApproved", "POReceived", 
  "DocsInProgress", "PaymentPending", "Shipped", "Completed", "OnHold"
]);
export const documentStatusEnum = pgEnum("document_status", [
  "Draft", "Submitted", "UnderReview", "ChangesRequested", "Approved", "Rejected"
]);
export const approvalStatusEnum = pgEnum("approval_status", [
  "Pending", "Approved", "ChangesRequested", "Rejected"
]);
export const paymentTypeEnum = pgEnum("payment_type", ["ClientRemittance", "VendorPayment"]);
export const paymentStatusEnum = pgEnum("payment_status", ["Pending", "Cleared", "OnHold"]);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: roleEnum("role").notNull().default("ReadOnly"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Orders table
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: text("order_id").notNull().unique(),
  
  // Client information
  clientName: text("client_name").notNull(),
  clientEmail: text("client_email").notNull(),
  clientPhone: text("client_phone"),
  billingAddress: text("billing_address"),
  shippingAddress: text("shipping_address"),
  
  // Order details
  currentStage: stageEnum("current_stage").notNull().default("Sales"),
  status: orderStatusEnum("status").notNull().default("Enquiry"),
  
  // Owners
  salesOwnerId: varchar("sales_owner_id").references(() => users.id),
  procurementOwnerId: varchar("procurement_owner_id").references(() => users.id),
  docsOwnerId: varchar("docs_owner_id").references(() => users.id),
  financeOwnerId: varchar("finance_owner_id").references(() => users.id),
  
  valueEstimate: integer("value_estimate"),
  dueDate: timestamp("due_date"),
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

// Documents table
export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  documentId: text("document_id").notNull().unique(),
  orderId: varchar("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  
  stage: stageEnum("stage").notNull(),
  docType: text("doc_type").notNull(),
  status: documentStatusEnum("status").notNull().default("Draft"),
  
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  approverRole: roleEnum("approver_role"),
  approverUserId: varchar("approver_user_id").references(() => users.id),
  
  version: integer("version").notNull().default(1),
  logicalFilename: text("logical_filename"),
  
  // Array of file metadata: [{filename, path, size, uploadedAt}]
  files: json("files").$type<Array<{
    filename: string;
    path: string;
    size: number;
    uploadedAt: string;
  }>>().default(sql`'[]'::json`),
  
  // Audit log: [{action, byUserId, byUserName, at, notes}]
  auditLog: json("audit_log").$type<Array<{
    action: string;
    byUserId: string;
    byUserName: string;
    at: string;
    notes?: string;
  }>>().default(sql`'[]'::json`),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;

// Approvals table
export const approvals = pgTable("approvals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  documentId: varchar("document_id").notNull().references(() => documents.id, { onDelete: "cascade" }),
  requestedById: varchar("requested_by_id").notNull().references(() => users.id),
  approverId: varchar("approver_id").notNull().references(() => users.id),
  
  status: approvalStatusEnum("status").notNull().default("Pending"),
  comment: text("comment"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertApprovalSchema = createInsertSchema(approvals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertApproval = z.infer<typeof insertApprovalSchema>;
export type Approval = typeof approvals.$inferSelect;

// Payments table
export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  
  type: paymentTypeEnum("type").notNull(),
  amount: integer("amount").notNull(),
  currency: text("currency").notNull().default("USD"),
  date: timestamp("date").notNull(),
  status: paymentStatusEnum("status").notNull().default("Pending"),
  
  files: json("files").$type<Array<{
    filename: string;
    path: string;
    size: number;
    uploadedAt: string;
  }>>().default(sql`'[]'::json`),
  
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

// Activity Logs table
export const activityLogs = pgTable("activity_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").references(() => orders.id, { onDelete: "cascade" }),
  documentId: varchar("document_id").references(() => documents.id, { onDelete: "cascade" }),
  
  action: text("action").notNull(),
  byUserId: varchar("by_user_id").notNull().references(() => users.id),
  byUserName: text("by_user_name").notNull(),
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertActivityLogSchema = createInsertSchema(activityLogs).omit({
  id: true,
  createdAt: true,
});

export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type ActivityLog = typeof activityLogs.$inferSelect;

// Templates table
export const templates = pgTable("templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  docType: text("doc_type").notNull(),
  
  variables: json("variables").$type<string[]>().default(sql`'[]'::json`),
  baseFilePath: text("base_file_path"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertTemplateSchema = createInsertSchema(templates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertTemplate = z.infer<typeof insertTemplateSchema>;
export type Template = typeof templates.$inferSelect;

// Customization Preferences table
export const customizationPreferences = pgTable("customization_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  scope: text("scope").notNull().default("user"), // "user" or "global"
  
  dashboardWidgets: json("dashboard_widgets").$type<string[]>().default(sql`'["activeOrders", "approvalsPending", "docsInProgress", "paymentsDue"]'::json`),
  themeColors: json("theme_colors").$type<Record<string, string>>().default(sql`'{}'::json`),
  layoutSettings: json("layout_settings").$type<Record<string, any>>().default(sql`'{}'::json`),
  brandingSettings: json("branding_settings").$type<Record<string, string>>().default(sql`'{}'::json`),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertCustomizationPreferenceSchema = createInsertSchema(customizationPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertCustomizationPreference = z.infer<typeof insertCustomizationPreferenceSchema>;
export type CustomizationPreference = typeof customizationPreferences.$inferSelect;
