import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
  integer,
  decimal,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - required for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  region: varchar("region").default("uk-england"),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Regions table
export const regions = pgTable("regions", {
  id: varchar("id").primaryKey(),
  name: varchar("name").notNull(),
  country: varchar("country").notNull(),
  displayName: varchar("display_name").notNull(),
});

// Task categories
export const taskCategories = pgTable("task_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  color: varchar("color").default("sage"),
  icon: varchar("icon"),
});

// Tasks table
export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  categoryId: varchar("category_id").references(() => taskCategories.id).notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  status: varchar("status").default("not_started"), // not_started, started, completed
  priority: varchar("priority").default("medium"), // high, medium, low
  dueDate: timestamp("due_date"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  completedBy: varchar("completed_by").references(() => users.id), // User who completed the task
  notes: text("notes"),
  regionId: varchar("region_id").references(() => regions.id),
  isRegionSpecific: boolean("is_region_specific").default(false),
  displayOrder: integer("display_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Default tasks template
export const defaultTasks = pgTable("default_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  categoryId: varchar("category_id").references(() => taskCategories.id).notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  priority: varchar("priority").default("medium"),
  estimatedDays: integer("estimated_days"),
  regionId: varchar("region_id").references(() => regions.id),
  isRegionSpecific: boolean("is_region_specific").default(false),
});

// Donations table
export const donations = pgTable("donations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency").default("GBP"),
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  status: varchar("status").default("pending"), // pending, completed, failed
  message: text("message"),
  isAnonymous: boolean("is_anonymous").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// User documents
export const userDocuments = pgTable("user_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  fileName: varchar("file_name").notNull(),
  fileSize: integer("file_size"),
  mimeType: varchar("mime_type"),
  objectPath: varchar("object_path").notNull(),
  category: varchar("category"), // legal, funeral, estate, other
  createdAt: timestamp("created_at").defaultNow(),
});




export const userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  reminderFrequency: varchar("reminder_frequency", { enum: ["daily", "weekly", "as_needed"] }).default("as_needed"),
  preferredTime: varchar("preferred_time").default("09:00"), // Format: HH:MM
  communicationStyle: varchar("communication_style", { enum: ["gentle", "direct", "minimal"] }).default("gentle"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User onboarding progress tracking
export const userOnboarding = pgTable("user_onboarding", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  currentStep: integer("current_step").default(0), // Current onboarding step
  isCompleted: boolean("is_completed").default(false),
  personalInfo: jsonb("personal_info").$type<{
    situation?: "recent_loss" | "anticipated_loss" | "helping_family" | "planning_ahead";
    relationship?: "spouse" | "parent" | "child" | "sibling" | "friend" | "other";
    timeframe?: "immediate" | "within_week" | "within_month" | "planning";
    primaryConcerns?: string[];
    hasLegalWill?: boolean;
    needsLegalHelp?: boolean;
    hasInsurance?: boolean;
    hasFuneralPlans?: boolean;
  }>(),
  preferences: jsonb("preferences").$type<{
    communicationStyle?: "gentle" | "direct" | "minimal";
    reminderFrequency?: "daily" | "weekly" | "as_needed";
    preferredTime?: string;
    enableFamilySharing?: boolean;
    enableReminders?: boolean;
  }>(),
  completedSteps: integer("completed_steps").array().default([]),
  skippedSteps: integer("skipped_steps").array().default([]),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  lastActiveAt: timestamp("last_active_at").defaultNow(),
});

// Family members table for multi-user collaboration
export const familyMembers = pgTable("family_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  primaryUserId: varchar("primary_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  memberUserId: varchar("member_user_id").references(() => users.id, { onDelete: "cascade" }), // null if invited but not yet registered
  inviteEmail: varchar("invite_email"), // for pending invitations
  role: varchar("role").notNull().default("member"), // primary, member, viewer
  status: varchar("status").notNull().default("pending"), // pending, accepted, declined
  inviteToken: varchar("invite_token").unique(),
  permissions: jsonb("permissions").$type<{
    canEditTasks: boolean;
    canDeleteTasks: boolean;
    canInviteMembers: boolean;
    canViewAllTasks: boolean;
  }>().default({
    canEditTasks: false,
    canDeleteTasks: false,
    canInviteMembers: false,
    canViewAllTasks: true,
  }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Task assignments for multi-user collaboration
export const taskAssignments = pgTable("task_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: varchar("task_id").notNull().references(() => tasks.id, { onDelete: "cascade" }),
  assignedToUserId: varchar("assigned_to_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  assignedByUserId: varchar("assigned_by_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  assignedAt: timestamp("assigned_at").defaultNow(),
  status: varchar("status").notNull().default("assigned"), // assigned, accepted, declined, completed
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Task comments for collaboration
export const taskComments = pgTable("task_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: varchar("task_id").notNull().references(() => tasks.id, { onDelete: "cascade" }),
  authorId: varchar("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  isInternal: boolean("is_internal").default(false), // internal notes vs family-visible comments
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Family activity logs for tracking collaboration
export const familyActivityLogs = pgTable("family_activity_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  taskId: varchar("task_id").references(() => tasks.id, { onDelete: "cascade" }),
  type: varchar("type").notNull(), // task_assigned, task_completed, member_joined, comment_added, etc.
  description: varchar("description").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// OCR Document scanning table
export const ocrDocuments = pgTable("ocr_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  fileName: varchar("file_name").notNull(),
  fileUrl: text("file_url").notNull(), // URL to the uploaded document
  documentType: varchar("document_type"), // death_certificate, will, bank_statement, insurance_policy, etc.
  extractedText: text("extracted_text"), // Raw OCR text
  extractedData: jsonb("extracted_data"), // Structured data extracted from the document
  confidence: decimal("confidence", { precision: 5, scale: 2 }), // OCR confidence score
  status: varchar("status").default("processing"), // processing, completed, failed
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Forum categories for organizing discussions
export const forumCategories = pgTable("forum_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  color: varchar("color").default("sage"),
  icon: varchar("icon"),
  displayOrder: integer("display_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Forum posts/topics
export const forumPosts = pgTable("forum_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  categoryId: varchar("category_id").notNull().references(() => forumCategories.id, { onDelete: "cascade" }),
  authorId: varchar("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  status: varchar("status").default("active"), // active, closed, moderated
  isPinned: boolean("is_pinned").default(false),
  isAnonymous: boolean("is_anonymous").default(false), // Allow anonymous posts for sensitive topics
  viewCount: integer("view_count").default(0),
  replyCount: integer("reply_count").default(0),
  lastReplyAt: timestamp("last_reply_at"),
  lastReplyBy: varchar("last_reply_by").references(() => users.id),
  regionId: varchar("region_id").references(() => regions.id), // Optional regional filtering
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Forum replies to posts
export const forumReplies = pgTable("forum_replies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull().references(() => forumPosts.id, { onDelete: "cascade" }),
  authorId: varchar("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  isAnonymous: boolean("is_anonymous").default(false),
  parentReplyId: varchar("parent_reply_id"), // For nested replies
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Expert profiles for consultation booking
export const experts = pgTable("experts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  specialization: varchar("specialization").notNull(), // legal, grief_counseling, financial, funeral_planning
  title: varchar("title").notNull(), // Professional title
  bio: text("bio"),
  credentials: text("credentials"),
  hourlyRate: decimal("hourly_rate", { precision: 10, scale: 2 }),
  currency: varchar("currency").default("USD"),
  isActive: boolean("is_active").default(true),
  regionCoverage: varchar("region_coverage").array(), // Array of regions they serve
  languages: varchar("languages").array(), // Languages they speak
  averageRating: decimal("average_rating", { precision: 3, scale: 2 }),
  totalReviews: integer("total_reviews").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Expert availability schedules
export const expertAvailability = pgTable("expert_availability", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  expertId: varchar("expert_id").notNull().references(() => experts.id, { onDelete: "cascade" }),
  dayOfWeek: integer("day_of_week").notNull(), // 0-6 (Sunday-Saturday)
  startTime: varchar("start_time").notNull(), // HH:MM format
  endTime: varchar("end_time").notNull(), // HH:MM format
  timezone: varchar("timezone").notNull(),
  isActive: boolean("is_active").default(true),
});

// Consultation bookings
export const consultations = pgTable("consultations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expertId: varchar("expert_id").notNull().references(() => experts.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  description: text("description"),
  scheduledAt: timestamp("scheduled_at").notNull(),
  duration: integer("duration").default(60), // Duration in minutes
  status: varchar("status").default("scheduled"), // scheduled, completed, cancelled, no_show
  meetingLink: varchar("meeting_link"), // Video call link
  notes: text("notes"), // Expert's consultation notes
  rating: integer("rating"), // 1-5 rating from client
  feedback: text("feedback"), // Client feedback
  amount: decimal("amount", { precision: 10, scale: 2 }),
  currency: varchar("currency").default("USD"),
  paymentStatus: varchar("payment_status").default("pending"), // pending, paid, refunded
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Expert reviews and ratings
export const expertReviews = pgTable("expert_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  consultationId: varchar("consultation_id").notNull().references(() => consultations.id, { onDelete: "cascade" }),
  expertId: varchar("expert_id").notNull().references(() => experts.id, { onDelete: "cascade" }),
  clientId: varchar("client_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(), // 1-5 stars
  review: text("review"),
  isAnonymous: boolean("is_anonymous").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Support resources for the Interactive Regional Support Network Visualizer
export const supportResources = pgTable("support_resources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  regionId: varchar("region_id").references(() => regions.id).notNull(),
  name: varchar("name").notNull(),
  type: varchar("type").notNull(), // bereavement_counselor, funeral_director, legal_aid, financial_advisor, support_group, helpline
  category: varchar("category").notNull(), // emotional, legal, financial, practical, spiritual
  description: text("description"),
  contactPhone: varchar("contact_phone"),
  contactEmail: varchar("contact_email"),
  website: varchar("website"),
  address: text("address"),
  coordinates: varchar("coordinates"), // lat,lng format for mapping
  availability: varchar("availability"), // "24/7", "Mon-Fri 9-5", etc
  specializations: text("specializations").array(),
  languages: text("languages").array(),
  cost: varchar("cost"), // "free", "sliding_scale", "fee_for_service", etc
  isVerified: boolean("is_verified").default(false),
  rating: decimal("rating", { precision: 3, scale: 2 }), // 0.00 to 5.00
  reviewCount: integer("review_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  tasks: many(tasks),
  donations: many(donations),
  documents: many(userDocuments),

  preferences: one(userPreferences),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  user: one(users, {
    fields: [tasks.userId],
    references: [users.id],
  }),
  category: one(taskCategories, {
    fields: [tasks.categoryId],
    references: [taskCategories.id],
  }),
  region: one(regions, {
    fields: [tasks.regionId],
    references: [regions.id],
  }),
}));

export const taskCategoriesRelations = relations(taskCategories, ({ many }) => ({
  tasks: many(tasks),
  defaultTasks: many(defaultTasks),
}));

export const regionsRelations = relations(regions, ({ many }) => ({
  tasks: many(tasks),
  defaultTasks: many(defaultTasks),
}));

export const donationsRelations = relations(donations, ({ one }) => ({
  user: one(users, {
    fields: [donations.userId],
    references: [users.id],
  }),
}));

export const userDocumentsRelations = relations(userDocuments, ({ one }) => ({
  user: one(users, {
    fields: [userDocuments.userId],
    references: [users.id],
  }),
}));



export const userPreferencesRelations = relations(userPreferences, ({ one }) => ({
  user: one(users, {
    fields: [userPreferences.userId],
    references: [users.id],
  }),
}));

export const familyMembersRelations = relations(familyMembers, ({ one }) => ({
  primaryUser: one(users, {
    fields: [familyMembers.primaryUserId],
    references: [users.id],
  }),
  memberUser: one(users, {
    fields: [familyMembers.memberUserId],
    references: [users.id],
  }),
}));

export const ocrDocumentsRelations = relations(ocrDocuments, ({ one }) => ({
  user: one(users, {
    fields: [ocrDocuments.userId],  
    references: [users.id],
  }),
}));

export const forumCategoriesRelations = relations(forumCategories, ({ many }) => ({
  posts: many(forumPosts),
}));

export const forumPostsRelations = relations(forumPosts, ({ one, many }) => ({
  category: one(forumCategories, {
    fields: [forumPosts.categoryId],
    references: [forumCategories.id],
  }),
  author: one(users, {
    fields: [forumPosts.authorId],
    references: [users.id],
  }),
  replies: many(forumReplies),
  region: one(regions, {
    fields: [forumPosts.regionId],
    references: [regions.id],
  }),
}));

export const forumRepliesRelations = relations(forumReplies, ({ one }) => ({
  post: one(forumPosts, {
    fields: [forumReplies.postId],
    references: [forumPosts.id],
  }),
  author: one(users, {
    fields: [forumReplies.authorId],
    references: [users.id],
  }),
  parentReply: one(forumReplies, {
    fields: [forumReplies.parentReplyId],
    references: [forumReplies.id],
  }),
}));

export const expertsRelations = relations(experts, ({ one, many }) => ({
  user: one(users, {
    fields: [experts.userId],
    references: [users.id],
  }),
  availability: many(expertAvailability),
  consultations: many(consultations),
  reviews: many(expertReviews),
}));

export const expertAvailabilityRelations = relations(expertAvailability, ({ one }) => ({
  expert: one(experts, {
    fields: [expertAvailability.expertId],
    references: [experts.id],
  }),
}));

export const consultationsRelations = relations(consultations, ({ one, many }) => ({
  client: one(users, {
    fields: [consultations.clientId],
    references: [users.id],
  }),
  expert: one(experts, {
    fields: [consultations.expertId],
    references: [experts.id],
  }),
  review: one(expertReviews),
}));

export const expertReviewsRelations = relations(expertReviews, ({ one }) => ({
  consultation: one(consultations, {
    fields: [expertReviews.consultationId],
    references: [consultations.id],
  }),
  expert: one(experts, {
    fields: [expertReviews.expertId],
    references: [experts.id],
  }),
  client: one(users, {
    fields: [expertReviews.clientId],
    references: [users.id],
  }),
}));

export const taskAssignmentsRelations = relations(taskAssignments, ({ one }) => ({
  task: one(tasks, {
    fields: [taskAssignments.taskId],
    references: [tasks.id],
  }),
  assignedTo: one(users, {
    fields: [taskAssignments.assignedToUserId],
    references: [users.id],
  }),
  assignedBy: one(users, {
    fields: [taskAssignments.assignedByUserId],
    references: [users.id],
  }),
}));

export const taskCommentsRelations = relations(taskComments, ({ one }) => ({
  task: one(tasks, {
    fields: [taskComments.taskId],
    references: [tasks.id],
  }),
  author: one(users, {
    fields: [taskComments.authorId],  
    references: [users.id],
  }),
}));

export const familyActivityLogsRelations = relations(familyActivityLogs, ({ one }) => ({
  user: one(users, {
    fields: [familyActivityLogs.userId],
    references: [users.id],
  }),
  task: one(tasks, {
    fields: [familyActivityLogs.taskId],
    references: [tasks.id],
  }),
}));

export const supportResourcesRelations = relations(supportResources, ({ one }) => ({
  region: one(regions, {
    fields: [supportResources.regionId],
    references: [regions.id],
  }),
}));

// Schemas
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
  region: true,
});

export const upsertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
}).partial();

export const insertDonationSchema = createInsertSchema(donations).omit({
  id: true,
  createdAt: true,
});

export const insertDocumentSchema = createInsertSchema(userDocuments).omit({
  id: true,
  createdAt: true,
});



export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserOnboardingSchema = createInsertSchema(userOnboarding).omit({
  id: true,
  userId: true,
});

export const insertFamilyMemberSchema = createInsertSchema(familyMembers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTaskAssignmentSchema = createInsertSchema(taskAssignments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTaskCommentSchema = createInsertSchema(taskComments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOcrDocumentSchema = createInsertSchema(ocrDocuments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateOcrDocumentSchema = createInsertSchema(ocrDocuments).omit({
  userId: true,
  createdAt: true,
  updatedAt: true,
}).partial();

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type TaskCategory = typeof taskCategories.$inferSelect;
export type Region = typeof regions.$inferSelect;
export type DefaultTask = typeof defaultTasks.$inferSelect;
export type Donation = typeof donations.$inferSelect;
export type UserDocument = typeof userDocuments.$inferSelect;

export type UserPreferences = typeof userPreferences.$inferSelect;
export type UserOnboarding = typeof userOnboarding.$inferSelect;
export type FamilyMember = typeof familyMembers.$inferSelect;
export type TaskAssignment = typeof taskAssignments.$inferSelect;
export type TaskComment = typeof taskComments.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type UpdateTask = z.infer<typeof updateTaskSchema>;
export type InsertDonation = z.infer<typeof insertDonationSchema>;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;

export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
export type InsertUserOnboarding = z.infer<typeof insertUserOnboardingSchema>;
export type InsertFamilyMember = z.infer<typeof insertFamilyMemberSchema>;
export type InsertTaskAssignment = z.infer<typeof insertTaskAssignmentSchema>;
export type InsertTaskComment = z.infer<typeof insertTaskCommentSchema>;
export type OcrDocument = typeof ocrDocuments.$inferSelect;
export type InsertOcrDocument = z.infer<typeof insertOcrDocumentSchema>;
export type UpdateOcrDocument = z.infer<typeof updateOcrDocumentSchema>;

// Forum and Expert types
export type ForumCategory = typeof forumCategories.$inferSelect;
export type InsertForumCategory = typeof forumCategories.$inferInsert;
export type ForumPost = typeof forumPosts.$inferSelect;
export type InsertForumPost = typeof forumPosts.$inferInsert;
export type ForumReply = typeof forumReplies.$inferSelect;
export type InsertForumReply = typeof forumReplies.$inferInsert;
export type Expert = typeof experts.$inferSelect;
export type InsertExpert = typeof experts.$inferInsert;
export type ExpertAvailability = typeof expertAvailability.$inferSelect;
export type InsertExpertAvailability = typeof expertAvailability.$inferInsert;
export type Consultation = typeof consultations.$inferSelect;
export type InsertConsultation = typeof consultations.$inferInsert;
export type ExpertReview = typeof expertReviews.$inferSelect;
export type InsertExpertReview = typeof expertReviews.$inferInsert;

// Forum and Expert Zod schemas
export const insertForumCategorySchema = createInsertSchema(forumCategories).omit({
  id: true,
  createdAt: true,
});

export const insertForumPostSchema = createInsertSchema(forumPosts).omit({
  id: true,
  viewCount: true,
  replyCount: true,
  lastReplyAt: true,
  lastReplyBy: true,
  createdAt: true,
  updatedAt: true,
});

export const insertForumReplySchema = createInsertSchema(forumReplies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertExpertSchema = createInsertSchema(experts).omit({
  id: true,
  averageRating: true,
  totalReviews: true,
  createdAt: true,
  updatedAt: true,
});

export const insertConsultationSchema = createInsertSchema(consultations).omit({
  id: true,
  rating: true,
  feedback: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
});

export const insertExpertReviewSchema = createInsertSchema(expertReviews).omit({
  id: true,
  createdAt: true,
});

export const insertSupportResourceSchema = createInsertSchema(supportResources).omit({
  id: true,
  rating: true,
  reviewCount: true,
  createdAt: true,
  updatedAt: true,
});

// Support resource types
export type SupportResource = typeof supportResources.$inferSelect;
export type InsertSupportResource = z.infer<typeof insertSupportResourceSchema>;
