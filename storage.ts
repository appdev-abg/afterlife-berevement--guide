import {
  users,
  tasks,
  regions,
  taskCategories,
  defaultTasks,
  donations,
  userDocuments,
  userPreferences,
  userOnboarding,
  familyMembers,
  taskAssignments,
  taskComments,
  familyActivityLogs,
  ocrDocuments,
  supportResources,
  type User,
  type UpsertUser,
  type Task,
  type Region,
  type TaskCategory,
  type DefaultTask,
  type Donation,
  type UserDocument,
  type UserPreferences,
  type UserOnboarding,
  type FamilyMember,
  type TaskAssignment,
  type TaskComment,
  type OcrDocument,
  type InsertTask,
  type UpdateTask,
  type InsertDonation,
  type InsertDocument,
  type InsertUserPreferences,
  type InsertFamilyMember,
  type InsertTaskAssignment,
  type InsertTaskComment,
  type InsertOcrDocument,
  type UpdateOcrDocument,
  type SupportResource,
  type InsertSupportResource,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, inArray, isNull, or } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations - required for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserRegion(userId: string, region: string): Promise<void>;
  updateUserStripeInfo(userId: string, customerId: string, subscriptionId?: string): Promise<void>;

  // Region operations
  getAllRegions(): Promise<Region[]>;
  getRegion(id: string): Promise<Region | undefined>;
  upsertRegion(regionData: { id: string; name: string; country: string; displayName: string }): Promise<void>;

  // Task category operations
  getAllCategories(): Promise<TaskCategory[]>;
  getCategory(id: string): Promise<TaskCategory | undefined>;
  upsertCategory(categoryData: { id: string; name: string; description: string; color: string; icon: string }): Promise<void>;

  // Task operations
  getUserTasks(userId: string): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask & { userId: string }): Promise<Task>;
  updateTask(id: string, task: UpdateTask): Promise<Task>;
  deleteTask(id: string): Promise<void>;
  getTasksByCategory(userId: string, categoryId: string): Promise<Task[]>;
  clearRegionSpecificTasks(userId: string, regionId?: string): Promise<void>;
  createDefaultTasksForUser(userId: string, regionId: string): Promise<void>;

  // Default tasks operations
  getDefaultTasksForRegion(regionId: string): Promise<DefaultTask[]>;

  // Donation operations
  createDonation(donation: InsertDonation): Promise<Donation>;
  updateDonationStatus(id: string, status: string, paymentIntentId?: string): Promise<Donation>;
  getUserDonations(userId: string): Promise<Donation[]>;

  // Document operations
  createDocument(document: InsertDocument): Promise<UserDocument>;
  getUserDocuments(userId: string): Promise<UserDocument[]>;
  deleteDocument(id: string): Promise<void>;



  // User preferences operations
  getUserPreferences(userId: string): Promise<UserPreferences | undefined>;
  upsertUserPreferences(userId: string, preferences: InsertUserPreferences): Promise<UserPreferences>;

  // Family collaboration operations
  getFamilyMembers(primaryUserId: string): Promise<FamilyMember[]>;
  inviteFamilyMember(invite: InsertFamilyMember): Promise<FamilyMember>;
  updateFamilyMemberStatus(inviteToken: string, status: string, memberUserId?: string): Promise<void>;
  getFamilyMemberByToken(token: string): Promise<FamilyMember | undefined>;
  removeFamilyMember(memberId: string): Promise<void>;

  // Task assignment operations
  assignTask(assignment: InsertTaskAssignment): Promise<TaskAssignment>;
  getTaskAssignments(taskId: string): Promise<TaskAssignment[]>;
  getUserAssignments(userId: string): Promise<TaskAssignment[]>;
  updateAssignmentStatus(assignmentId: string, status: string): Promise<void>;

  // Task comment operations
  addTaskComment(comment: InsertTaskComment): Promise<TaskComment>;
  getTaskComments(taskId: string): Promise<TaskComment[]>;
  deleteTaskComment(commentId: string): Promise<void>;

  // OCR document operations
  getOcrDocumentsByUserId(userId: string): Promise<OcrDocument[]>;
  getOcrDocumentById(id: string): Promise<OcrDocument | undefined>;
  createOcrDocument(document: InsertOcrDocument): Promise<OcrDocument>;
  updateOcrDocument(id: string, updates: Partial<InsertOcrDocument>): Promise<OcrDocument>;
  deleteOcrDocument(id: string): Promise<void>;

  // Additional methods needed by routes
  getAllCategories(): Promise<TaskCategory[]>;
  getAllRegions(): Promise<Region[]>;
  getUserTasks(userId: string): Promise<Task[]>;
  getTasksByCategory(userId: string, categoryId: string): Promise<Task[]>;
  clearRegionSpecificTasks(userId: string): Promise<void>;
  updateUserRegion(userId: string, regionId: string): Promise<void>;
  createDefaultTasksForUser(userId: string, regionId: string): Promise<void>;
  getUniversalStandardTasks(): Promise<DefaultTask[]>;
  initializeRegionSpecificTasks(userId: string, regionId: string): Promise<{ createdCount: number }>;
  initializeUniversalTasks(userId: string): Promise<{ createdCount: number }>;
  reorderTasks(userId: string, taskIds: string[]): Promise<void>;
  getUserDonations(userId: string): Promise<Donation[]>;
  createDocument(document: InsertDocument): Promise<UserDocument>;
  getUserDocuments(userId: string): Promise<UserDocument[]>;
  upsertUserPreferences(userId: string, preferences: InsertUserPreferences): Promise<UserPreferences>;

  // Support Resources operations
  getSupportResourcesByRegion(regionId: string): Promise<SupportResource[]>;
  createSupportResource(data: InsertSupportResource): Promise<SupportResource>;
  getAllSupportResources(): Promise<SupportResource[]>;
  
  // Family Activity operations
  getFamilyActivity(userId: string): Promise<any[]>;
  
  // Onboarding operations
  getUserOnboarding(userId: string): Promise<UserOnboarding | undefined>;
  upsertUserOnboarding(userId: string, data: Partial<UserOnboarding>): Promise<UserOnboarding>;

  // Default task management operations
  createDefaultTask(data: any): Promise<DefaultTask>;
  getDefaultTasksByRegion(regionId: string): Promise<DefaultTask[]>;
  getRegionById(regionId: string): Promise<Region | undefined>;
}

// DatabaseStorage class implementing IStorage
export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }
  
  // Region operations
  async getRegions(): Promise<Region[]> {
    return await db.select().from(regions).orderBy(asc(regions.country), asc(regions.name));
  }

  async getRegion(id: string): Promise<Region | undefined> {
    const [region] = await db.select().from(regions).where(eq(regions.id, id));
    return region;
  }

  // Task category operations
  async getTaskCategories(): Promise<TaskCategory[]> {
    return await db.select().from(taskCategories).orderBy(asc(taskCategories.name));
  }

  async createTaskCategory(category: typeof taskCategories.$inferInsert): Promise<TaskCategory> {
    const [newCategory] = await db.insert(taskCategories).values(category).returning();
    return newCategory;
  }

  // Task operations
  async getTasks(userId: string, regionId?: string): Promise<Task[]> {
    const conditions = [eq(tasks.userId, userId)];
    if (regionId) {
      conditions.push(
        or(
          eq(tasks.regionId, regionId),
          isNull(tasks.regionId)
        )!
      );
    }
    
    return await db.select().from(tasks).where(and(...conditions)).orderBy(desc(tasks.createdAt));
  }

  async getTask(id: string): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task;
  }

  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db.insert(tasks).values(task).returning();
    return newTask;
  }

  async updateTask(id: string, updates: UpdateTask): Promise<Task> {
    const [updatedTask] = await db
      .update(tasks)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    return updatedTask;
  }

  async deleteTask(id: string): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  // Default task operations
  async getDefaultTasks(regionId?: string, category?: string): Promise<DefaultTask[]> {
    const conditions = [];
    if (regionId) {
      conditions.push(eq(defaultTasks.regionId, regionId));
    }
    if (category) {
      conditions.push(eq(defaultTasks.categoryId, category));
    }
    
    return await db.select().from(defaultTasks)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(asc(defaultTasks.priority), asc(defaultTasks.title));
  }

  async createDefaultTask(task: typeof defaultTasks.$inferInsert): Promise<DefaultTask> {
    const [newTask] = await db.insert(defaultTasks).values(task).returning();
    return newTask;
  }

  // Donation operations
  async createDonation(donation: InsertDonation): Promise<Donation> {
    const [newDonation] = await db.insert(donations).values(donation).returning();
    return newDonation;
  }

  async updateDonationStatus(donationId: string, status: string, paymentIntentId?: string): Promise<Donation> {
    const updateData: any = { status };
    if (paymentIntentId) {
      updateData.paymentIntentId = paymentIntentId;
    }
    
    const [updatedDonation] = await db
      .update(donations)
      .set(updateData)
      .where(eq(donations.id, donationId))
      .returning();
    return updatedDonation;
  }

  // User preferences operations
  async getUserPreferences(userId: string): Promise<UserPreferences | undefined> {
    const [preferences] = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId));
    return preferences;
  }

  async updateUserPreferences(userId: string, preferences: InsertUserPreferences): Promise<UserPreferences> {
    const [updatedPreferences] = await db
      .insert(userPreferences)
      .values({ ...preferences, userId })
      .onConflictDoUpdate({
        target: userPreferences.userId,
        set: preferences,
      })
      .returning();
    return updatedPreferences;
  }

  // Family member operations
  async getFamilyMembers(userId: string): Promise<FamilyMember[]> {
    return await db.select().from(familyMembers)
      .where(eq(familyMembers.primaryUserId, userId))
      .orderBy(desc(familyMembers.createdAt));
  }

  async createFamilyMemberInvite(invite: InsertFamilyMember): Promise<FamilyMember> {
    const inviteToken = randomUUID();
    const [newInvite] = await db.insert(familyMembers).values({
      ...invite,
      inviteToken,
    }).returning();
    return newInvite;
  }

  async inviteFamilyMember(invite: InsertFamilyMember): Promise<FamilyMember> {
    return this.createFamilyMemberInvite(invite);
  }

  async updateFamilyMemberStatus(inviteToken: string, status: string, memberUserId?: string): Promise<void> {
    const updateData: any = { status };
    if (memberUserId) {
      updateData.memberUserId = memberUserId;
    }
    
    await db
      .update(familyMembers)
      .set(updateData)
      .where(eq(familyMembers.inviteToken, inviteToken));
  }

  async getFamilyMemberByToken(token: string): Promise<FamilyMember | undefined> {
    const [member] = await db.select().from(familyMembers).where(eq(familyMembers.inviteToken, token));
    return member;
  }

  async removeFamilyMember(memberId: string): Promise<void> {
    await db.delete(familyMembers).where(eq(familyMembers.id, memberId));
  }

  // Task assignment operations
  async assignTask(assignment: InsertTaskAssignment): Promise<TaskAssignment> {
    const [newAssignment] = await db.insert(taskAssignments).values(assignment).returning();
    return newAssignment;
  }

  async getTaskAssignments(taskId: string): Promise<TaskAssignment[]> {
    return await db.select().from(taskAssignments).where(eq(taskAssignments.taskId, taskId));
  }

  async getUserAssignments(userId: string): Promise<TaskAssignment[]> {
    return await db.select().from(taskAssignments).where(eq(taskAssignments.assignedToUserId, userId));
  }

  async updateAssignmentStatus(assignmentId: string, status: string): Promise<void> {
    await db
      .update(taskAssignments)
      .set({ status })
      .where(eq(taskAssignments.id, assignmentId));
  }

  // Task comment operations
  async addTaskComment(comment: InsertTaskComment): Promise<TaskComment> {
    const [newComment] = await db.insert(taskComments).values(comment).returning();
    return newComment;
  }

  async getTaskComments(taskId: string): Promise<TaskComment[]> {
    return await db.select().from(taskComments)
      .where(eq(taskComments.taskId, taskId))
      .orderBy(asc(taskComments.createdAt));
  }

  async deleteTaskComment(commentId: string): Promise<void> {
    await db.delete(taskComments).where(eq(taskComments.id, commentId));
  }

  // Family activity operations
  async getFamilyActivity(userId: string): Promise<any[]> {
    return await db.select().from(familyActivityLogs)
      .where(eq(familyActivityLogs.userId, userId))
      .orderBy(desc(familyActivityLogs.createdAt))
      .limit(20);
  }

  async logFamilyActivity(activity: any): Promise<void> {
    await db.insert(familyActivityLogs).values(activity);
  }

  // OCR document operations
  async getOcrDocumentsByUserId(userId: string): Promise<OcrDocument[]> {
    return await db.select().from(ocrDocuments)
      .where(eq(ocrDocuments.userId, userId))
      .orderBy(desc(ocrDocuments.createdAt));
  }

  async getOcrDocumentById(id: string): Promise<OcrDocument | undefined> {
    const [document] = await db.select().from(ocrDocuments).where(eq(ocrDocuments.id, id));
    return document;
  }

  async createOcrDocument(document: InsertOcrDocument): Promise<OcrDocument> {
    const [newDocument] = await db.insert(ocrDocuments).values(document).returning();
    return newDocument;
  }

  async updateOcrDocument(id: string, updates: Partial<InsertOcrDocument>): Promise<OcrDocument> {
    const [updatedDocument] = await db
      .update(ocrDocuments)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(ocrDocuments.id, id))
      .returning();
    return updatedDocument;
  }

  async deleteOcrDocument(id: string): Promise<void> {
    await db.delete(ocrDocuments).where(eq(ocrDocuments.id, id));
  }

  // Additional methods needed by routes
  async getAllCategories(): Promise<TaskCategory[]> {
    return await db.select().from(taskCategories).orderBy(asc(taskCategories.name));
  }

  async getAllRegions(): Promise<Region[]> {
    return await db.select().from(regions).orderBy(asc(regions.country), asc(regions.name));
  }

  async clearRegionSpecificTasks(userId: string): Promise<void> {
    await db.delete(tasks).where(and(
      eq(tasks.userId, userId),
      eq(tasks.isRegionSpecific, true)
    ));
  }

  async updateUserRegion(userId: string, regionId: string): Promise<void> {
    await db.update(users)
      .set({ region: regionId })
      .where(eq(users.id, userId));
  }

  async createDefaultTasksForUser(userId: string, regionId: string): Promise<void> {
    await this.initializeRegionSpecificTasks(userId, regionId);
  }

  async getUniversalStandardTasks(): Promise<DefaultTask[]> {
    return await db.select()
      .from(defaultTasks)
      .where(isNull(defaultTasks.regionId))
      .orderBy(asc(defaultTasks.priority), asc(defaultTasks.title));
  }

  async getUserTasks(userId: string): Promise<Task[]> {
    return await db.select().from(tasks)
      .where(eq(tasks.userId, userId))
      .orderBy(desc(tasks.createdAt));
  }

  async getTasksByCategory(userId: string, categoryId: string): Promise<Task[]> {
    return await db.select().from(tasks)
      .where(and(
        eq(tasks.userId, userId),
        eq(tasks.categoryId, categoryId)
      ))
      .orderBy(desc(tasks.createdAt));
  }

  async initializeRegionSpecificTasks(userId: string, regionId: string): Promise<{ createdCount: number }> {
    console.log(`Initializing region-specific tasks for user ${userId} in region ${regionId}`);
    
    // Get existing tasks for this user and region to avoid duplicates
    const existingTasks = await db.select({ title: tasks.title })
      .from(tasks)
      .where(and(
        eq(tasks.userId, userId),
        eq(tasks.regionId, regionId)
      ));
    
    const existingTitles = new Set(existingTasks.map(t => t.title));
    
    // Get default tasks for this region
    const regionDefaultTasks = await db.select()
      .from(defaultTasks)
      .where(eq(defaultTasks.regionId, regionId))
      .orderBy(asc(defaultTasks.priority), asc(defaultTasks.title));
    
    let createdCount = 0;
    
    for (const defaultTask of regionDefaultTasks) {
      // Skip if task already exists
      if (existingTitles.has(defaultTask.title)) {
        continue;
      }
      
      // Calculate due date based on priority (high = 7 days, medium = 14 days, low = 30 days)
      const daysToAdd = defaultTask.priority === 'high' ? 7 : defaultTask.priority === 'medium' ? 14 : 30;
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + daysToAdd);
      
      const taskData: InsertTask = {
        userId,
        categoryId: defaultTask.categoryId,
        title: defaultTask.title,
        description: defaultTask.description,
        priority: defaultTask.priority,
        status: 'not_started',
        dueDate,
        regionId: regionId,
        isRegionSpecific: true,
      };
      
      await db.insert(tasks).values(taskData);
      createdCount++;
    }
    
    console.log(`Created ${createdCount} region-specific tasks for ${regionId}`);
    return { createdCount };
  }

  async initializeUniversalTasks(userId: string): Promise<{ createdCount: number }> {
    console.log(`Initializing universal life management tasks for user ${userId}`);
    
    // Get existing universal tasks for this user to avoid duplicates
    const existingTasks = await db.select({ title: tasks.title })
      .from(tasks)
      .where(and(
        eq(tasks.userId, userId),
        isNull(tasks.regionId)
      ));
    
    const existingTitles = new Set(existingTasks.map(t => t.title));
    
    // Get universal default tasks (those without regionId)
    const universalDefaultTasks = await db.select()
      .from(defaultTasks)
      .where(isNull(defaultTasks.regionId))
      .orderBy(asc(defaultTasks.priority), asc(defaultTasks.title));
    
    let createdCount = 0;
    
    for (const defaultTask of universalDefaultTasks) {
      // Skip if task already exists
      if (existingTitles.has(defaultTask.title)) {
        continue;
      }
      
      // Calculate due date based on priority
      const daysToAdd = defaultTask.priority === 'high' ? 7 : defaultTask.priority === 'medium' ? 14 : 30;
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + daysToAdd);
      
      const taskData: InsertTask = {
        userId,
        categoryId: defaultTask.categoryId,
        title: defaultTask.title,
        description: defaultTask.description,
        priority: defaultTask.priority,
        status: 'not_started',
        dueDate,
        regionId: null,
        isRegionSpecific: false,
      };
      
      await db.insert(tasks).values(taskData);
      createdCount++;
    }
    
    console.log(`Created ${createdCount} universal tasks`);
    return { createdCount };
  }

  async reorderTasks(userId: string, taskIds: string[]): Promise<void> {
    // Update display order for tasks
    for (let i = 0; i < taskIds.length; i++) {
      await db.update(tasks)
        .set({ displayOrder: i })
        .where(and(
          eq(tasks.id, taskIds[i]),
          eq(tasks.userId, userId)
        ));
    }
  }

  async getUserDonations(userId: string): Promise<Donation[]> {
    return await db.select().from(donations)
      .where(eq(donations.userId, userId))
      .orderBy(desc(donations.createdAt));
  }

  async createDocument(document: InsertDocument): Promise<UserDocument> {
    const [newDocument] = await db.insert(userDocuments).values(document).returning();
    return newDocument;
  }

  async getUserDocuments(userId: string): Promise<UserDocument[]> {
    return await db.select().from(userDocuments)
      .where(eq(userDocuments.userId, userId))
      .orderBy(desc(userDocuments.createdAt));
  }

  async upsertUserPreferences(userId: string, preferences: InsertUserPreferences): Promise<UserPreferences> {
    return await this.updateUserPreferences(userId, preferences);
  }

  // Support Resources operations
  async getSupportResourcesByRegion(regionId: string): Promise<SupportResource[]> {
    return await db
      .select()
      .from(supportResources)
      .where(eq(supportResources.regionId, regionId))
      .orderBy(asc(supportResources.name));
  }

  async createSupportResource(data: InsertSupportResource): Promise<SupportResource> {
    const [resource] = await db
      .insert(supportResources)
      .values(data)
      .returning();
    return resource;
  }

  async getAllSupportResources(): Promise<SupportResource[]> {
    return await db
      .select()
      .from(supportResources)
      .orderBy(asc(supportResources.regionId), asc(supportResources.name));
  }

  // Onboarding operations
  async getUserOnboarding(userId: string): Promise<UserOnboarding | undefined> {
    const [onboarding] = await db
      .select()
      .from(userOnboarding)
      .where(eq(userOnboarding.userId, userId));
    return onboarding;
  }

  async upsertUserOnboarding(userId: string, data: Partial<UserOnboarding>): Promise<UserOnboarding> {
    const [onboarding] = await db
      .insert(userOnboarding)
      .values({
        userId,
        currentStep: data.currentStep || 0,
        isCompleted: data.isCompleted || false,
        personalInfo: data.personalInfo || {},
        preferences: data.preferences || {},
        completedSteps: data.completedSteps || [],
        skippedSteps: data.skippedSteps || [],
        lastActiveAt: new Date()
      })
      .onConflictDoUpdate({
        target: userOnboarding.userId,
        set: {
          currentStep: data.currentStep,
          isCompleted: data.isCompleted,
          personalInfo: data.personalInfo,
          preferences: data.preferences,
          completedSteps: data.completedSteps,
          skippedSteps: data.skippedSteps,
          lastActiveAt: new Date()
        }
      })
      .returning();
    return onboarding;
  }

  // Default task management operations - Fix method name to match interface
  async getDefaultTasksByRegion(regionId: string): Promise<DefaultTask[]> {
    return await db
      .select()
      .from(defaultTasks)
      .where(eq(defaultTasks.regionId, regionId))
      .orderBy(asc(defaultTasks.priority), asc(defaultTasks.title));
  }

  async getDefaultTasksForRegion(regionId: string): Promise<DefaultTask[]> {
    return this.getDefaultTasksByRegion(regionId);
  }

  async deleteDocument(id: string): Promise<void> {
    await db.delete(userDocuments).where(eq(userDocuments.id, id));
  }

  async getRegionById(regionId: string): Promise<Region | undefined> {
    const [region] = await db
      .select()
      .from(regions)
      .where(eq(regions.id, regionId));
    return region;
  }

  // Missing methods to implement IStorage interface
  async updateUserStripeInfo(userId: string, stripeInfo: any): Promise<void> {
    await db
      .update(users)
      .set({ stripeCustomerId: stripeInfo.stripeCustomerId, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  async upsertRegion(regionData: any): Promise<void> {
    await db
      .insert(regions)
      .values(regionData)
      .onConflictDoUpdate({
        target: regions.id,
        set: { ...regionData }
      });
  }

  async getCategory(id: string): Promise<TaskCategory | undefined> {
    const [category] = await db.select().from(taskCategories).where(eq(taskCategories.id, id));
    return category;
  }

  async upsertCategory(categoryData: any): Promise<void> {
    await db
      .insert(taskCategories)
      .values(categoryData)
      .onConflictDoUpdate({
        target: taskCategories.id,
        set: { ...categoryData }
      });
  }
}

export const storage = new DatabaseStorage();
