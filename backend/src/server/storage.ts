//storage.ts
import { db } from "./db";
import { 
  users, orders, documents, approvals, payments, activityLogs, templates, customizationPreferences,
  type User, type InsertUser, 
  type Order, type InsertOrder,
  type Document, type InsertDocument,
  type Approval, type InsertApproval,
  type Payment, type InsertPayment,
  type ActivityLog, type InsertActivityLog,
  type Template, type InsertTemplate,
  type CustomizationPreference, type InsertCustomizationPreference
} from "../shared/schema";
import { eq, and, or, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserById(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  
  // Orders
  getOrder(id: string): Promise<Order | undefined>;
  getOrderByOrderId(orderId: string): Promise<Order | undefined>;
  getOrders(filters?: { stage?: string; status?: string; userId?: string; userRole?: string }): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, order: Partial<InsertOrder>): Promise<Order | undefined>;
  
  // Documents
  getDocument(id: string): Promise<Document | undefined>;
  getDocumentsByOrderId(orderId: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  updateDocument(id: string, document: Partial<InsertDocument>): Promise<Document | undefined>;
  
  // Approvals
  getApproval(id: string): Promise<Approval | undefined>;
  getApprovalsByApproverId(approverId: string): Promise<Approval[]>;
  getAllPendingApprovals(): Promise<Approval[]>;
  createApproval(approval: InsertApproval): Promise<Approval>;
  updateApproval(id: string, approval: Partial<InsertApproval>): Promise<Approval | undefined>;
  
  // Payments
  getPayment(id: string): Promise<Payment | undefined>;
  getPaymentsByOrderId(orderId: string): Promise<Payment[]>;
  getAllPayments(): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, payment: Partial<InsertPayment>): Promise<Payment | undefined>;
  
  // Activity Logs
  getActivityLogsByOrderId(orderId: string): Promise<ActivityLog[]>;
  getActivityLogsByDocumentId(documentId: string): Promise<ActivityLog[]>;
  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;
  
  // Templates
  getTemplate(id: string): Promise<Template | undefined>;
  getTemplates(): Promise<Template[]>;
  createTemplate(template: InsertTemplate): Promise<Template>;
  updateTemplate(id: string, template: Partial<InsertTemplate>): Promise<Template | undefined>;
  deleteTemplate(id: string): Promise<void>;
  
  // Customization Preferences
  getCustomizationPreference(userId: string): Promise<CustomizationPreference | undefined>;
  createCustomizationPreference(preference: InsertCustomizationPreference): Promise<CustomizationPreference>;
  updateCustomizationPreference(userId: string, preference: Partial<InsertCustomizationPreference>): Promise<CustomizationPreference | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserById(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async getAllUsers(): Promise<User[]> {
    return db.select().from(users);
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  async updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined> {
    const result = await db.update(users)
      .set(user)
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  // Orders
  async getOrder(id: string): Promise<Order | undefined> {
    const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    return result[0];
  }

  async getOrderByOrderId(orderId: string): Promise<Order | undefined> {
    const result = await db.select().from(orders).where(eq(orders.orderId, orderId)).limit(1);
    return result[0];
  }

  async getOrders(filters?: { stage?: string; status?: string; userId?: string; userRole?: string }): Promise<Order[]> {
    let query = db.select().from(orders);
    
    if (filters) {
      const conditions = [];
      if (filters.stage) conditions.push(eq(orders.currentStage, filters.stage as any));
      if (filters.status) conditions.push(eq(orders.status, filters.status as any));
      if (filters.userId) {
        conditions.push(
          or(
            eq(orders.salesOwnerId, filters.userId),
            eq(orders.procurementOwnerId, filters.userId),
            eq(orders.docsOwnerId, filters.userId),
            eq(orders.financeOwnerId, filters.userId)
          )!
        );
      }
      if (conditions.length > 0) {
        query = query.where(and(...conditions)!) as any;
      }
    }
    
    return query.orderBy(desc(orders.createdAt));
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const result = await db.insert(orders).values(order).returning();
    return result[0];
  }

  async updateOrder(id: string, order: Partial<InsertOrder>): Promise<Order | undefined> {
    const result = await db.update(orders)
      .set({ ...order, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return result[0];
  }

  // Documents
  async getDocument(id: string): Promise<Document | undefined> {
    const result = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
    return result[0];
  }

  async getDocumentsByOrderId(orderId: string): Promise<Document[]> {
    return db.select().from(documents).where(eq(documents.orderId, orderId)).orderBy(desc(documents.createdAt));
  }

  async createDocument(document: InsertDocument): Promise<Document> {
    const result = await db.insert(documents).values(document).returning();
    return result[0];
  }

  async updateDocument(id: string, document: Partial<InsertDocument>): Promise<Document | undefined> {
    const result = await db.update(documents)
      .set({ ...document, updatedAt: new Date() })
      .where(eq(documents.id, id))
      .returning();
    return result[0];
  }

  // Approvals
  async getApproval(id: string): Promise<Approval | undefined> {
    const result = await db.select().from(approvals).where(eq(approvals.id, id)).limit(1);
    return result[0];
  }

  async getApprovalsByApproverId(approverId: string): Promise<Approval[]> {
    return db.select().from(approvals).where(eq(approvals.approverId, approverId)).orderBy(desc(approvals.createdAt));
  }

  async getAllPendingApprovals(): Promise<Approval[]> {
    return db.select().from(approvals).where(eq(approvals.status, "Pending")).orderBy(desc(approvals.createdAt));
  }

  async createApproval(approval: InsertApproval): Promise<Approval> {
    const result = await db.insert(approvals).values(approval).returning();
    return result[0];
  }

  async updateApproval(id: string, approval: Partial<InsertApproval>): Promise<Approval | undefined> {
    const result = await db.update(approvals)
      .set({ ...approval, updatedAt: new Date() })
      .where(eq(approvals.id, id))
      .returning();
    return result[0];
  }

  // Payments
  async getPayment(id: string): Promise<Payment | undefined> {
    const result = await db.select().from(payments).where(eq(payments.id, id)).limit(1);
    return result[0];
  }

  async getPaymentsByOrderId(orderId: string): Promise<Payment[]> {
    return db.select().from(payments).where(eq(payments.orderId, orderId)).orderBy(desc(payments.createdAt));
  }

  async getAllPayments(): Promise<Payment[]> {
    return db.select().from(payments).orderBy(desc(payments.createdAt));
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const result = await db.insert(payments).values(payment).returning();
    return result[0];
  }

  async updatePayment(id: string, payment: Partial<InsertPayment>): Promise<Payment | undefined> {
    const result = await db.update(payments)
      .set({ ...payment, updatedAt: new Date() })
      .where(eq(payments.id, id))
      .returning();
    return result[0];
  }

  // Activity Logs
  async getActivityLogsByOrderId(orderId: string): Promise<ActivityLog[]> {
    return db.select().from(activityLogs).where(eq(activityLogs.orderId, orderId)).orderBy(desc(activityLogs.createdAt));
  }

  async getActivityLogsByDocumentId(documentId: string): Promise<ActivityLog[]> {
    return db.select().from(activityLogs).where(eq(activityLogs.documentId, documentId)).orderBy(desc(activityLogs.createdAt));
  }

  async createActivityLog(log: InsertActivityLog): Promise<ActivityLog> {
    const result = await db.insert(activityLogs).values(log).returning();
    return result[0];
  }

  // Templates
  async getTemplate(id: string): Promise<Template | undefined> {
    const result = await db.select().from(templates).where(eq(templates.id, id)).limit(1);
    return result[0];
  }

  async getTemplates(): Promise<Template[]> {
    return db.select().from(templates).orderBy(desc(templates.createdAt));
  }

  async createTemplate(template: InsertTemplate): Promise<Template> {
    const result = await db.insert(templates).values(template).returning();
    return result[0];
  }

  async updateTemplate(id: string, template: Partial<InsertTemplate>): Promise<Template | undefined> {
    const result = await db.update(templates)
      .set({ ...template, updatedAt: new Date() })
      .where(eq(templates.id, id))
      .returning();
    return result[0];
  }

  async deleteTemplate(id: string): Promise<void> {
    await db.delete(templates).where(eq(templates.id, id));
  }

  // Customization Preferences
  async getCustomizationPreference(userId: string): Promise<CustomizationPreference | undefined> {
    const result = await db.select().from(customizationPreferences).where(eq(customizationPreferences.userId, userId)).limit(1);
    return result[0];
  }

  async createCustomizationPreference(preference: InsertCustomizationPreference): Promise<CustomizationPreference> {
    const result = await db.insert(customizationPreferences).values(preference).returning();
    return result[0];
  }

  async updateCustomizationPreference(userId: string, preference: Partial<InsertCustomizationPreference>): Promise<CustomizationPreference | undefined> {
    const result = await db.update(customizationPreferences)
      .set({ ...preference, updatedAt: new Date() })
      .where(eq(customizationPreferences.userId, userId))
      .returning();
    return result[0];
  }
}

export const storage = new DatabaseStorage();
