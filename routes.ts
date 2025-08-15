import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import path from "path";
import Stripe from "stripe";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { ObjectPermission } from "./objectAcl";
import { createPaypalOrder, capturePaypalOrder, loadPaypalDefault } from "./paypal";
import { sendEmail, createFamilyInviteEmail } from "./emailService";

// Extend session interface for development
declare module 'express-session' {
  interface SessionData {
    isLoggedIn?: boolean;
    hasLoggedOut?: boolean;
  }
}

import { 
  insertTaskSchema, 
  updateTaskSchema, 
  insertDonationSchema, 
  insertDocumentSchema,
  insertUserPreferencesSchema
} from "@shared/schema";
import { z } from "zod";
import { randomUUID } from "crypto";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-07-30.basil",
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Mock authentication middleware for development
  app.use((req: any, res, next) => {
    // Simple session-only authentication - no cookies to conflict
    req.isAuthenticated = () => req.session?.isLoggedIn === true;
    req.user = req.session?.isLoggedIn === true ? { 
      id: 'dev-user', 
      email: 'developer@example.com',
      name: 'Development User',
      claims: {
        sub: 'dev-user',
        email: 'developer@example.com'
      }
    } : null;
    next();
  });

  // Development login route for testing
  if (process.env.NODE_ENV === 'development') {
    // Manual login for development
    app.post("/api/dev-login", (req, res) => {
      console.log("Development login: setting up session");
      if (!req.session) {
        return res.status(500).json({ error: "Session not available" });
      }
      
      // Set login session - no cookies needed
      req.session.isLoggedIn = true;
      
      res.json({ message: "Logged in successfully" });
    });
  }

  // Initialize regions and categories data

  // Simple login for development only
  if (process.env.NODE_ENV === 'development') {
    app.get('/api/login', (req: any, res) => {
      console.log("✅ Development login: setting up session");
      
      // Create or restore session for development
      if (!req.session) {
        req.session = {};
      }
      req.session.isLoggedIn = true;
      res.redirect('/');
    });
    // Add logout route for development - session-only, no problematic cookies
    app.get("/api/logout", (req: any, res) => {
      console.log("🔄 Development logout: clearing session and redirecting");
      
      // Clear session completely - no extra cookies needed
      if (req.session) {
        req.session.destroy((err: any) => {
          if (err) {
            console.error('Session destroy error:', err);
          }
          // Clear the session cookie
          res.clearCookie('connect.sid');
          res.redirect('/');
        });
      } else {
        res.clearCookie('connect.sid');
        res.redirect('/');
      }
    });
    
    // Test route to verify API routing works
    app.get("/api/test-route", (req: any, res) => {
      res.json({ message: "API routing is working!" });
    });
  } else {
    // Production: Setup Replit Auth
    setupAuth(app);
  }

  // Auth routes - environment-specific implementation
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      if (process.env.NODE_ENV === 'development') {
        // Development mode - simple session-based authentication
        if (!req.session || req.session.isLoggedIn !== true) {
          return res.status(401).json({ message: "Not authenticated" });
        }

        const userId = "dev-user";
        const user = await storage.getUser(userId);
        if (!user) {
          // Create a dev user if it doesn't exist
          const newUser = await storage.upsertUser({
            id: userId,
            email: "dev@example.com",
            firstName: "Dev",
            lastName: "User",
            profileImageUrl: null,
          });
          return res.json(newUser);
        }
        
        res.json(user);
      } else {
        // Production mode - use Replit auth
        if (!req.isAuthenticated() || !req.user) {
          return res.status(401).json({ message: "Not authenticated" });
        }

        const userId = req.user.claims?.sub;
        if (!userId) {
          return res.status(401).json({ message: "Invalid user data" });
        }

        const user = await storage.getUser(userId);
        if (!user) {
          // Create user from Replit auth data
          const newUser = await storage.upsertUser({
            id: userId,
            email: req.user.claims?.email || '',
            firstName: req.user.claims?.given_name || '',
            lastName: req.user.claims?.family_name || '',
            profileImageUrl: req.user.claims?.picture || null,
          });
          return res.json(newUser);
        }
        
        res.json(user);
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Get any user by ID (for displaying completion information)
  app.get('/api/users/:userId', async (req: any, res) => {
    try {
      const { userId } = req.params;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      // Only return public information
      res.json({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Region routes
  app.get('/api/regions', async (req, res) => {
    try {
      const regions = await storage.getAllRegions();
      res.json(regions);
    } catch (error) {
      console.error("Error fetching regions:", error);
      res.status(500).json({ message: "Failed to fetch regions" });
    }
  });

  app.post('/api/users/region', async (req: any, res) => {
    try {
      const userId = "dev-user"; // Temporary for development
      const { regionId } = req.body;

      if (!regionId) {
        return res.status(400).json({ message: "Region ID is required" });
      }

      console.log(`Updating region for user ${userId} to ${regionId}`);

      // Clear existing region-specific tasks
      await storage.clearRegionSpecificTasks(userId);
      console.log(`Cleared existing tasks for user ${userId}`);

      // Update user region
      await storage.updateUserRegion(userId, regionId);
      console.log(`Updated user region to ${regionId}`);

      // Create new region-specific tasks
      await storage.createDefaultTasksForUser(userId, regionId);
      console.log(`Created default tasks for user ${userId} in region ${regionId}`);

      // Verify tasks were created
      const userTasks = await storage.getUserTasks(userId);
      console.log(`User now has ${userTasks.length} tasks`);

      res.json({ success: true });
    } catch (error) {
      console.error("Error updating user region:", error);
      res.status(500).json({ message: "Failed to update region" });
    }
  });

  // Add missing essential tasks for existing users
  app.post("/api/users/add-essential-tasks", async (req: any, res) => {
    try {
      const userId = "dev-user"; // Temporary for development
      
      console.log(`Adding missing essential tasks for user ${userId}`);

      // Get current user tasks
      const existingTasks = await storage.getUserTasks(userId);
      const existingTaskTitles = new Set(existingTasks.map(task => task.title));
      
      // Get all universal tasks
      const universalTasks = await storage.getUniversalStandardTasks();
      
      // Filter to only the new essential tasks that don't exist
      const essentialTasksToAdd = universalTasks.filter(task => 
        task.id.includes('essential') && !existingTaskTitles.has(task.title)
      );
      
      console.log(`Found ${essentialTasksToAdd.length} essential tasks to add`);
      
      let addedCount = 0;
      
      // Create missing essential tasks
      for (const defaultTask of essentialTasksToAdd) {
        const dueDate = defaultTask.estimatedDays 
          ? new Date(Date.now() + defaultTask.estimatedDays * 24 * 60 * 60 * 1000)
          : null;

        const taskData = {
          userId,
          categoryId: defaultTask.categoryId,
          title: defaultTask.title,
          description: defaultTask.description,
          priority: defaultTask.priority,
          dueDate,
          regionId: null,
          isRegionSpecific: false,
        };

        console.log(`Adding essential task: ${defaultTask.title} for user ${userId}`);
        await storage.createTask(taskData);
        addedCount++;
      }
      
      console.log(`Successfully added ${addedCount} essential tasks for user ${userId}`);

      res.json({ 
        success: true, 
        addedCount,
        message: `Added ${addedCount} essential tasks to your dashboard`
      });
    } catch (error) {
      console.error("Error adding essential tasks:", error);
      res.status(500).json({ message: "Failed to add essential tasks" });
    }
  });

  // Task category routes
  app.get('/api/categories', async (req, res) => {
    try {
      const categories = await storage.getAllCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Task routes
  app.get('/api/tasks', async (req: any, res) => {
    try {
      const userId = "dev-user"; // Temporary for development
      const tasks = await storage.getUserTasks(userId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.get('/api/tasks/category/:categoryId', async (req: any, res) => {
    try {
      const userId = "dev-user"; // Temporary for development
      const { categoryId } = req.params;
      const tasks = await storage.getTasksByCategory(userId, categoryId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks by category:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.post('/api/tasks', async (req: any, res) => {
    try {
      const userId = "dev-user"; // Temporary for development
      const taskData = insertTaskSchema.parse(req.body);
      
      const task = await storage.createTask({ 
        ...taskData, 
        userId,
      });
      res.json(task);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid task data", errors: error.errors });
      }
      console.error("Error creating task:", error);
      res.status(500).json({ message: "Failed to create task" });
    }
  });

  app.put('/api/tasks/:id', async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = "dev-user"; // Temporary for development
      
      // Transform string dates to Date objects before validation
      const rawData = req.body;
      if (rawData.dueDate && typeof rawData.dueDate === 'string') {
        rawData.dueDate = new Date(rawData.dueDate);
      }
      if (rawData.startedAt && typeof rawData.startedAt === 'string') {
        rawData.startedAt = new Date(rawData.startedAt);
      }
      if (rawData.completedAt && typeof rawData.completedAt === 'string') {
        rawData.completedAt = new Date(rawData.completedAt);
      }
      
      const taskData = updateTaskSchema.parse(rawData);
      
      // Check if task belongs to user
      const existingTask = await storage.getTask(id);
      if (!existingTask || existingTask.userId !== userId) {
        return res.status(404).json({ message: "Task not found" });
      }

      // If task is being completed, record who completed it
      if (taskData.status === 'completed' && existingTask.status !== 'completed') {
        taskData.completedBy = userId;
        taskData.completedAt = new Date();
      }
      // If task status is changed from completed to something else, clear completion info
      else if (taskData.status && taskData.status !== 'completed' && existingTask.status === 'completed') {
        taskData.completedBy = undefined;
        taskData.completedAt = undefined;
      }

      const task = await storage.updateTask(id, taskData);
      res.json(task);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid task data", errors: error.errors });
      }
      console.error("Error updating task:", error);
      res.status(500).json({ message: "Failed to update task" });
    }
  });

  app.delete('/api/tasks/:id', async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = "dev-user"; // Temporary for development
      
      // Check if task belongs to user
      const existingTask = await storage.getTask(id);
      if (!existingTask || existingTask.userId !== userId) {
        return res.status(404).json({ message: "Task not found" });
      }

      await storage.deleteTask(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  app.put('/api/tasks/reorder', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { taskUpdates } = req.body;

      // Validate the request format
      if (!Array.isArray(taskUpdates)) {
        return res.status(400).json({ message: "Invalid request format" });
      }

      // Verify all tasks belong to the user
      for (const update of taskUpdates) {
        const task = await storage.getTask(update.id);
        if (!task || task.userId !== userId) {
          return res.status(403).json({ message: "Unauthorized to reorder tasks" });
        }
      }

      await storage.reorderTasks(userId, taskUpdates);
      res.json({ success: true });
    } catch (error) {
      console.error("Error reordering tasks:", error);
      res.status(500).json({ message: "Failed to reorder tasks" });
    }
  });

  // Donation routes
  app.post("/api/create-payment-intent", async (req: any, res) => {
    try {
      const { amount, message, isAnonymous } = req.body;
      const userId = req.isAuthenticated() ? req.user.claims.sub : null;

      if (!amount || amount < 1) {
        return res.status(400).json({ message: "Invalid amount" });
      }

      // Create donation record
      const donation = await storage.createDonation({
        userId: isAnonymous ? null : userId,
        amount: amount.toString(),
        currency: "GBP",
        status: "pending",
        message,
        isAnonymous: isAnonymous || false,
      });

      // Create Stripe payment intent with restricted payment methods
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to pence
        currency: "gbp",
        payment_method_types: ["card"],
        metadata: {
          donationId: donation.id,
          userId: userId,
        },
      });

      // Update donation with payment intent ID
      await storage.updateDonationStatus(donation.id, "pending", paymentIntent.id);

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  app.get('/api/donations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const donations = await storage.getUserDonations(userId);
      res.json(donations);
    } catch (error) {
      console.error("Error fetching donations:", error);
      res.status(500).json({ message: "Failed to fetch donations" });
    }
  });

  // Document upload routes
  app.post("/api/documents/upload", async (req: any, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ message: "Failed to get upload URL" });
    }
  });

  app.post('/api/documents', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const documentData = insertDocumentSchema.parse({ ...req.body, userId });

      // Set ACL policy for the document
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.objectPath,
        {
          owner: userId,
          visibility: "private", // Documents are private by default
        }
      );

      const document = await storage.createDocument({
        ...documentData,
        objectPath,
      });

      res.json(document);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid document data", errors: error.errors });
      }
      console.error("Error creating document:", error);
      res.status(500).json({ message: "Failed to create document" });
    }
  });

  app.get('/api/documents', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const documents = await storage.getUserDocuments(userId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  // Document serving route
  app.get("/objects/:objectPath(*)", async (req: any, res) => {
    const userId = req.user?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
        requestedPermission: ObjectPermission.READ,
      });
      
      if (!canAccess) {
        return res.sendStatus(401);
      }
      
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });



  // User preferences routes
  app.get('/api/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const preferences = await storage.getUserPreferences(userId);
      res.json(preferences);
    } catch (error) {
      console.error("Error fetching preferences:", error);
      res.status(500).json({ message: "Failed to fetch preferences" });
    }
  });

  app.post('/api/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const preferencesData = insertUserPreferencesSchema.parse({ ...req.body, userId });
      const preferences = await storage.upsertUserPreferences(userId, preferencesData);
      res.json(preferences);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid preferences data", errors: error.errors });
      }
      console.error("Error saving preferences:", error);
      res.status(500).json({ message: "Failed to save preferences" });
    }
  });

  // Family collaboration routes
  app.get("/api/family-members", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const members = await storage.getFamilyMembers(userId);
      res.json(members);
    } catch (error) {
      console.error("Error fetching family members:", error);
      res.status(500).json({ message: "Failed to fetch family members" });
    }
  });

  app.post("/api/family-members/invite", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }

      const { inviteEmail, role, permissions } = req.body;
      
      const invite = await storage.inviteFamilyMember({
        primaryUserId: userId,
        inviteEmail,
        role: role || "member",
        status: "pending",
        permissions: permissions || {
          canEditTasks: false,
          canDeleteTasks: false,
          canInviteMembers: false,
          canViewAllTasks: true,
        },
      });
      
      const inviteLink = `${req.protocol}://${req.get('host')}/accept-invite/${invite.inviteToken}`;
      
      // Get the inviter's information
      const inviter = await storage.getUser(userId);
      const inviterName = inviter ? `${inviter.firstName} ${inviter.lastName}` : 'A family member';
      
      // Send invitation email
      const emailParams = createFamilyInviteEmail(inviteEmail, inviterName, inviteLink);
      const emailSent = await sendEmail(emailParams);
      
      res.json({ 
        ...invite, 
        inviteLink,
        emailSent 
      });
    } catch (error) {
      console.error("Error creating family invite:", error);
      res.status(500).json({ message: "Failed to create invite" });
    }
  });

  app.post("/api/family-members/accept/:token", async (req: any, res) => {
    try {
      const { token } = req.params;
      const userId = req.user?.claims?.sub;
      
      const invite = await storage.getFamilyMemberByToken(token);
      if (!invite) {
        return res.status(404).json({ message: "Invalid invite token" });
      }
      
      if (invite.status !== "pending") {
        return res.status(400).json({ message: "Invite already processed" });
      }
      
      await storage.updateFamilyMemberStatus(token, "accepted", userId);
      res.json({ message: "Invite accepted successfully" });
    } catch (error) {
      console.error("Error accepting invite:", error);
      res.status(500).json({ message: "Failed to accept invite" });
    }
  });

  app.delete("/api/family-members/:memberId", async (req: any, res) => {
    try {
      const { memberId } = req.params;
      await storage.removeFamilyMember(memberId);
      res.json({ message: "Family member removed successfully" });
    } catch (error) {
      console.error("Error removing family member:", error);
      res.status(500).json({ message: "Failed to remove family member" });
    }
  });

  // Task assignment routes
  app.post("/api/tasks/:taskId/assign", async (req: any, res) => {
    try {
      const { taskId } = req.params;
      const { assignedToUserId, notes } = req.body;
      const assignedByUserId = req.user?.claims?.sub;
      
      const assignment = await storage.assignTask({
        taskId,
        assignedToUserId,
        assignedByUserId,
        notes,
      });
      
      res.json(assignment);
    } catch (error) {
      console.error("Error assigning task:", error);
      res.status(500).json({ message: "Failed to assign task" });
    }
  });

  app.get("/api/tasks/:taskId/assignments", async (req: any, res) => {
    try {
      const { taskId } = req.params;
      const assignments = await storage.getTaskAssignments(taskId);
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching task assignments:", error);
      res.status(500).json({ message: "Failed to fetch assignments" });
    }
  });

  app.get("/api/my-assignments", async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const assignments = await storage.getUserAssignments(userId);
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching user assignments:", error);
      res.status(500).json({ message: "Failed to fetch assignments" });
    }
  });

  app.patch("/api/assignments/:assignmentId/status", async (req: any, res) => {
    try {
      const { assignmentId } = req.params;
      const { status } = req.body;
      
      await storage.updateAssignmentStatus(assignmentId, status);
      res.json({ message: "Assignment status updated successfully" });
    } catch (error) {
      console.error("Error updating assignment status:", error);
      res.status(500).json({ message: "Failed to update assignment status" });
    }
  });

  // Task comment routes
  app.post("/api/tasks/:taskId/comments", async (req: any, res) => {
    try {
      const { taskId } = req.params;
      const { content, isInternal } = req.body;
      const authorId = req.user?.claims?.sub;
      
      const comment = await storage.addTaskComment({
        taskId,
        authorId,
        content,
        isInternal: isInternal || false,
      });
      
      res.json(comment);
    } catch (error) {
      console.error("Error adding task comment:", error);
      res.status(500).json({ message: "Failed to add comment" });
    }
  });

  app.get("/api/tasks/:taskId/comments", async (req: any, res) => {
    try {
      const { taskId } = req.params;
      const comments = await storage.getTaskComments(taskId);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching task comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.delete("/api/comments/:commentId", async (req: any, res) => {
    try {
      const { commentId } = req.params;
      await storage.deleteTaskComment(commentId);
      res.json({ message: "Comment deleted successfully" });
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ message: "Failed to delete comment" });
    }
  });

  // Family activity feed
  app.get("/api/family-activity", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const activities = await storage.getFamilyActivity(userId);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching family activity:", error);
      res.status(500).json({ message: "Failed to fetch family activity" });
    }
  });

  // Onboarding routes
  app.get('/api/onboarding', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const onboarding = await storage.getUserOnboarding(userId);
      res.json(onboarding || {
        currentStep: 0,
        isCompleted: false,
        personalInfo: {},
        preferences: {
          communicationStyle: "gentle",
          reminderFrequency: "as_needed",
          preferredTime: "09:00",
          enableFamilySharing: false,
          enableReminders: true
        },
        completedSteps: [],
        skippedSteps: []
      });
    } catch (error) {
      console.error("Error fetching onboarding data:", error);
      res.status(500).json({ message: "Failed to fetch onboarding data" });
    }
  });

  app.post('/api/onboarding', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const onboardingData = req.body;
      
      const savedOnboarding = await storage.upsertUserOnboarding(userId, onboardingData);
      res.json(savedOnboarding);
    } catch (error) {
      console.error("Error saving onboarding data:", error);
      res.status(500).json({ message: "Failed to save onboarding data" });
    }
  });

  // Populate all regions with comprehensive tasks
  app.post("/api/admin/populate-regional-tasks", async (req: any, res) => {
    try {
      const { populateRegionalTasks } = await import("./populateRegionalTasks");
      await populateRegionalTasks();
      res.json({ 
        success: true,
        message: "Successfully populated all regions with comprehensive legally required and generic tasks"
      });
    } catch (error) {
      console.error("Error populating regional tasks:", error);
      res.status(500).json({ message: "Failed to populate regional tasks" });
    }
  });

  // Populate specific region with tasks
  app.post("/api/admin/populate-region/:regionId", async (req: any, res) => {
    try {
      const { regionId } = req.params;
      const { populateSpecificRegion } = await import("./populateRegionalTasks");
      const result = await populateSpecificRegion(regionId);
      res.json({ 
        success: true,
        createdCount: result.createdCount,
        message: `Created ${result.createdCount} tasks for region ${regionId}`
      });
    } catch (error) {
      console.error(`Error populating region ${req.params.regionId}:`, error);
      res.status(500).json({ message: "Failed to populate region tasks" });
    }
  });

  // Populate all regions with support resources
  app.post("/api/admin/populate-support-resources", async (req: any, res) => {
    try {
      const { populateRegionalSupportResources } = await import("./populateSupportResources");
      await populateRegionalSupportResources();
      res.json({ 
        success: true,
        message: "Successfully populated all regions with support resources"
      });
    } catch (error) {
      console.error("Error populating regional support resources:", error);
      res.status(500).json({ message: "Failed to populate regional support resources" });
    }
  });

  // Populate specific region with support resources
  app.post("/api/admin/populate-region-resources/:regionId", async (req: any, res) => {
    try {
      const { regionId } = req.params;
      const { populateSpecificRegionResources } = await import("./populateSupportResources");
      const result = await populateSpecificRegionResources(regionId);
      res.json({ 
        success: true,
        createdCount: result.createdCount,
        message: `Created ${result.createdCount} support resources for region ${regionId}`
      });
    } catch (error) {
      console.error(`Error populating support resources for region ${req.params.regionId}:`, error);
      res.status(500).json({ message: "Failed to populate region support resources" });
    }
  });

  // Manual universal tasks initialization
  app.post("/api/users/initialize-universal-tasks", async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !user.region) {
        return res.status(400).json({ message: "User region not set" });
      }
      
      // Only create universal tasks
      const universalTasks = await storage.getUniversalStandardTasks();
      const existingTasks = await storage.getUserTasks(userId);
      const existingTaskTitles = new Set(existingTasks.map(task => task.title));
      
      let createdCount = 0;
      
      for (const defaultTask of universalTasks) {
        if (existingTaskTitles.has(defaultTask.title)) {
          continue;
        }
        
        const dueDate = defaultTask.estimatedDays 
          ? new Date(Date.now() + defaultTask.estimatedDays * 24 * 60 * 60 * 1000)
          : null;

        const taskData = {
          userId,
          categoryId: defaultTask.categoryId,
          title: defaultTask.title,
          description: defaultTask.description,
          priority: defaultTask.priority,
          dueDate,
          regionId: null,
          isRegionSpecific: false,
        };

        await storage.createTask(taskData);
        createdCount++;
      }
      
      res.json({ 
        message: `Created ${createdCount} universal tasks`,
        createdCount 
      });
    } catch (error) {
      console.error("Error initializing universal tasks:", error);
      res.status(500).json({ message: "Failed to initialize universal tasks" });
    }
  });

  // Legal Checklist PDF Generation
  app.post("/api/legal-checklist/pdf", async (req: any, res) => {
    try {
      const { regionId, items, checkedItems } = req.body;
      
      if (!regionId || !items) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const regions = await storage.getRegions();
      const region = regions.find(r => r.id === regionId);
      
      if (!region) {
        return res.status(404).json({ message: "Region not found" });
      }

      // Generate HTML content for PDF
      const checkedSet = new Set(checkedItems || []);
      const currentDate = new Date().toLocaleDateString();
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Legal Requirements Checklist - ${region.displayName}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; color: #333; }
            .header { border-bottom: 3px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
            .header h1 { color: #2563eb; margin: 0; font-size: 28px; }
            .header .subtitle { color: #666; margin: 5px 0; }
            .summary { background: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 30px; }
            .summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
            .summary-item { text-align: center; }
            .summary-number { font-size: 24px; font-weight: bold; color: #2563eb; }
            .checklist-item { border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 15px; }
            .checklist-item.completed { background: #f0fdf4; border-color: #22c55e; }
            .item-header { display: flex; align-items: center; margin-bottom: 10px; }
            .checkbox { width: 16px; height: 16px; margin-right: 12px; }
            .item-title { font-weight: bold; font-size: 16px; }
            .item-badges { margin-left: auto; }
            .badge { padding: 2px 8px; border-radius: 4px; font-size: 12px; margin-left: 5px; }
            .badge.required { background: #fecaca; color: #991b1b; }
            .badge.high { background: #fecaca; color: #991b1b; }
            .badge.medium { background: #fde68a; color: #92400e; }
            .badge.low { background: #d1fae5; color: #065f46; }
            .item-description { color: #666; margin-bottom: 8px; }
            .item-meta { font-size: 12px; color: #888; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #666; }
            @media print { .no-print { display: none; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Legal Requirements Checklist</h1>
            <div class="subtitle">Region: ${region.displayName}</div>
            <div class="subtitle">Generated: ${currentDate}</div>
          </div>
          
          <div class="summary">
            <h2>Progress Summary</h2>
            <div class="summary-grid">
              <div class="summary-item">
                <div class="summary-number">${Math.round((checkedSet.size / items.length) * 100)}%</div>
                <div>Overall Progress</div>
              </div>
              <div class="summary-item">
                <div class="summary-number">${checkedSet.size}/${items.length}</div>
                <div>Items Completed</div>
              </div>
              <div class="summary-item">
                <div class="summary-number">${items.filter((item: any) => item.required).length}</div>
                <div>Required Items</div>
              </div>
            </div>
          </div>
          
          <h2>Checklist Items</h2>
          ${items.map((item: any) => `
            <div class="checklist-item ${checkedSet.has(item.id) ? 'completed' : ''}">
              <div class="item-header">
                <input type="checkbox" class="checkbox" ${checkedSet.has(item.id) ? 'checked' : ''} disabled>
                <span class="item-title">${item.title}</span>
                <div class="item-badges">
                  ${item.required ? '<span class="badge required">Required</span>' : ''}
                  <span class="badge ${item.priority}">${item.priority} priority</span>
                </div>
              </div>
              <div class="item-description">${item.description}</div>
              <div class="item-meta">
                Category: ${item.category} | Timeframe: ${item.timeframe}
              </div>
              ${item.notes ? `<div class="item-meta"><strong>Notes:</strong> ${item.notes}</div>` : ''}
            </div>
          `).join('')}
          
          <div class="footer">
            <p><strong>Important Legal Disclaimer:</strong> This checklist provides general guidance on common legal requirements and should not be considered legal advice. Requirements may vary by jurisdiction and individual circumstances. Always consult with qualified legal professionals for advice specific to your situation.</p>
            <p>Generated by Afterlife Bereavement Guide - ${currentDate}</p>
          </div>
        </body>
        </html>
      `;

      // Use PDFKit to generate PDF without browser dependencies
      const PDFDocument = (await import('pdfkit')).default;
      const doc = new PDFDocument({ margin: 50 });
      
      // Collect PDF data in chunks
      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      
      // Create a promise that resolves when PDF is finished
      const pdfPromise = new Promise<Buffer>((resolve) => {
        doc.on('end', () => resolve(Buffer.concat(chunks)));
      });
      
      // Add content to PDF
      doc.fontSize(20).text('Legal Checklist', { align: 'center' });
      doc.fontSize(16).text(`Region: ${region?.name || regionId}`, { align: 'center' });
      doc.fontSize(12).text(`Generated: ${new Date().toLocaleDateString()}`, { align: 'center' });
      doc.moveDown(2);
      
      // Add summary
      doc.fontSize(14).text('Summary:', { underline: true });
      doc.fontSize(12).text(`Items Completed: ${checkedSet.size}/${items.length}`);
      doc.text(`Required Items: ${items.filter((item: any) => item.required).length}`);
      doc.moveDown();
      
      // Add checklist items
      doc.fontSize(14).text('Checklist Items:', { underline: true });
      doc.moveDown();
      
      items.forEach((item: any) => {
        const isCompleted = checkedSet.has(item.id);
        doc.fontSize(12)
           .text(`${isCompleted ? '☑' : '☐'} ${item.title}`, { continued: false });
        
        if (item.required) {
          doc.fontSize(10).fillColor('red').text(' (Required)', { continued: false }).fillColor('black');
        }
        
        doc.fontSize(10).text(`   ${item.description}`);
        doc.text(`   Category: ${item.category} | Priority: ${item.priority} | Timeframe: ${item.timeframe}`);
        
        if (item.notes) {
          doc.text(`   Notes: ${item.notes}`);
        }
        doc.moveDown(0.5);
      });
      
      // Add disclaimer
      doc.moveDown();
      doc.fontSize(10).text('Important Legal Disclaimer: This checklist provides general guidance on common legal requirements and should not be considered legal advice. Requirements may vary by jurisdiction and individual circumstances. Always consult with qualified legal professionals for advice specific to your situation.');
      doc.moveDown();
      doc.text('Generated by Afterlife Bereavement Guide');
      
      // Finalize PDF
      doc.end();
      const pdfBuffer = await pdfPromise;
      
      // Set response headers for PDF download
      const filename = `legal-checklist-${regionId}-${new Date().toISOString().split('T')[0]}.pdf`;
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', pdfBuffer.length);
      
      res.send(pdfBuffer);
      
    } catch (error) {
      console.error("Error generating PDF:", error);
      res.status(500).json({ 
        message: "Failed to generate PDF", 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // PayPal routes for donations  
  app.get("/setup", async (req, res) => {
    await loadPaypalDefault(req, res);
  });

  app.post("/order", async (req, res) => {
    // Request body should contain: { intent, amount, currency }
    await createPaypalOrder(req, res);
  });

  app.post("/order/:orderID/capture", async (req, res) => {
    await capturePaypalOrder(req, res);
  });



  // Document upload route
  app.post("/api/objects/upload", async (req: any, res) => {
    const objectStorageService = new ObjectStorageService();
    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    res.json({ uploadURL });
  });

  // Document serving route
  app.get("/objects/:objectPath(*)", async (req: any, res) => {
    const userId = req.user?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
        requestedPermission: ObjectPermission.READ,
      });
      
      if (!canAccess) {
        return res.sendStatus(401);
      }
      
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // User preferences routes
  app.get('/api/preferences', async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || 'dev-user';
      const preferences = await storage.getUserPreferences(userId);
      res.json(preferences);
    } catch (error) {
      console.error("Error fetching preferences:", error);
      res.status(500).json({ message: "Failed to fetch preferences" });
    }
  });

  // Family member routes
  app.get('/api/family-members', async (req, res) => {
    try {
      const userId = "dev-user";
      const familyMembers = await storage.getFamilyMembers(userId);
      res.json(familyMembers);
    } catch (error) {
      console.error("Error fetching family members:", error);
      res.status(500).json({ message: "Failed to fetch family members" });
    }
  });

  app.post('/api/family-members/invite', async (req, res) => {
    try {
      const userId = "dev-user";
      const { email, role, permissions } = req.body;
      
      const inviteToken = await storage.createFamilyMemberInvite({
        primaryUserId: userId,
        inviteEmail: email,
        role: role || 'viewer',
        permissions: permissions || { read: true },
      });
      
      res.json({ inviteToken, message: "Invite sent successfully" });
    } catch (error) {
      console.error("Error creating family member invite:", error);
      res.status(500).json({ message: "Failed to create invite" });
    }
  });

  app.post('/api/family-members/accept/:token', async (req: any, res) => {
    try {
      const { token } = req.params;
      const userId = req.user?.claims?.sub;
      
      const invite = await storage.getFamilyMemberByToken(token);
      if (!invite) {
        return res.status(404).json({ message: "Invalid invite token" });
      }
      
      if (invite.status !== "pending") {
        return res.status(400).json({ message: "Invite already processed" });
      }
      
      await storage.updateFamilyMemberStatus(token, "accepted", userId);
      res.json({ message: "Invite accepted successfully" });
    } catch (error) {
      console.error("Error accepting invite:", error);
      res.status(500).json({ message: "Failed to accept invite" });
    }
  });

  // OCR Document routes
  app.get("/api/ocr-documents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const documents = await storage.getOcrDocumentsByUserId(userId);
      res.json(documents);
    } catch (error: any) {
      console.error("Error fetching OCR documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.post("/api/ocr-documents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const documentData = {
        ...req.body,
        userId,
        status: 'processing'
      };
      
      const document = await storage.createOcrDocument(documentData);
      res.json(document);
    } catch (error: any) {
      console.error("Error creating OCR document:", error);
      res.status(500).json({ message: "Failed to create OCR document" });
    }
  });

  app.post("/api/ocr-documents/:id/process", async (req: any, res) => {
    try {
      const documentId = req.params.id;
      const document = await storage.getOcrDocumentById(documentId);
      
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      
      // Check if user owns the document
      const userId = req.user?.claims?.sub || 'dev-user';
      if (document.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Update document status to processing
      await storage.updateOcrDocument(documentId, {
        status: 'processing',
      });
      
      try {
        // Handle base64 encoded file data
        let fileBuffer: Buffer;
        let mimeType: string | undefined;
        
        if (document.fileUrl.startsWith('data:')) {
          // Extract MIME type and base64 data
          const [mimeInfo, base64Data] = document.fileUrl.split(',');
          mimeType = mimeInfo.split(':')[1]?.split(';')[0];
          fileBuffer = Buffer.from(base64Data, 'base64');
        } else {
          // Fallback: try to fetch as URL
          const fileResponse = await fetch(document.fileUrl);
          if (!fileResponse.ok) {
            throw new Error(`Failed to fetch file: ${fileResponse.statusText}`);
          }
          mimeType = fileResponse.headers.get('content-type') || undefined;
          fileBuffer = Buffer.from(await fileResponse.arrayBuffer());
        }
        
        // Import and use the OCR service
        const { ocrService } = await import('./ocrService');
        
        // Process the document with OCR/text extraction
        const ocrResult = await ocrService.processDocument(fileBuffer, document.fileName, mimeType);
        
        // Extract structured data from the extracted text
        const structuredData = await ocrService.extractStructuredData(ocrResult.text);
        
        // Update document with real OCR results
        const updatedDocument = await storage.updateOcrDocument(documentId, {
          extractedText: ocrResult.text,
          extractedData: structuredData,
          confidence: ocrResult.confidence.toString(),
          status: 'completed',
        });
        
        res.json(updatedDocument);
      } catch (ocrError: any) {
        console.error("OCR processing error:", ocrError);
        
        // Update document with error status
        const updatedDocument = await storage.updateOcrDocument(documentId, {
          status: 'failed',
          errorMessage: `OCR processing failed: ${ocrError.message}`,
        });
        
        res.status(500).json({ 
          message: "OCR processing failed", 
          document: updatedDocument 
        });
      }
    } catch (error: any) {
      console.error("Error processing OCR document:", error);
      const updatedDocument = await storage.updateOcrDocument(req.params.id, {
        status: 'failed',
        errorMessage: error.message,
      });
      res.status(500).json({ message: "Failed to process OCR document", document: updatedDocument });
    }
  });

  app.put("/api/ocr-documents/:id", async (req: any, res) => {
    try {
      const document = await storage.getOcrDocumentById(req.params.id);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      
      // Check if user owns the document
      const userId = req.user?.claims?.sub || 'dev-user';
      if (document.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const updatedDocument = await storage.updateOcrDocument(req.params.id, req.body);
      res.json(updatedDocument);
    } catch (error: any) {
      console.error("Error updating OCR document:", error);
      res.status(500).json({ message: "Failed to update OCR document" });
    }
  });

  app.delete("/api/ocr-documents/:id", async (req: any, res) => {
    try {
      const document = await storage.getOcrDocumentById(req.params.id);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      
      // Check if user owns the document
      const userId = req.user?.claims?.sub || 'dev-user';
      if (document.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      await storage.deleteOcrDocument(req.params.id);
      res.json({ message: "Document deleted successfully" });
    } catch (error: any) {
      console.error("Error deleting OCR document:", error);
      res.status(500).json({ message: "Failed to delete OCR document" });
    }
  });

  // Support Resources API
  app.get("/api/support-resources/:regionId", async (req, res) => {
    try {
      const resources = await storage.getSupportResourcesByRegion(req.params.regionId);
      res.json(resources);
    } catch (error) {
      console.error("Error fetching support resources:", error);
      res.status(500).json({ message: "Failed to fetch support resources" });
    }
  });

  app.get("/api/support-resources", async (req, res) => {
    try {
      const user = await storage.getUser('dev-user');
      const userRegion = user?.region || 'us-fl';
      const resources = await storage.getSupportResourcesByRegion(userRegion);
      res.json(resources);
    } catch (error) {
      console.error("Error fetching support resources:", error);
      res.status(500).json({ message: "Failed to fetch support resources" });
    }
  });

  app.post("/api/support-resources", async (req, res) => {
    try {
      const resource = await storage.createSupportResource(req.body);
      res.json(resource);
    } catch (error) {
      console.error("Error creating support resource:", error);
      res.status(500).json({ message: "Failed to create support resource" });
    }
  });

  // Serve the features summary page
  app.get('/features', (req, res) => {
    res.sendFile(path.join(process.cwd(), 'public/features.html'));
  });

  // Cloud Storage OAuth Routes for document access
  app.get("/api/cloud-auth/authorize/:provider", async (req, res) => {
    const { provider } = req.params;
    
    try {
      res.json({
        message: `OAuth flow for ${provider} would redirect to authorization`,
        provider,
        note: "In production, this would redirect to the OAuth provider"
      });
    } catch (error) {
      console.error("Cloud auth error:", error);
      res.status(500).json({ message: "Failed to initiate OAuth flow" });
    }
  });

  app.get("/api/cloud-storage/documents/:provider", async (req, res) => {
    const { provider } = req.params;
    
    try {
      res.json({
        documents: [
          {
            id: "demo-1",
            name: "Death Certificate - John Smith.pdf",
            type: "pdf",
            provider: provider,
            url: "#",
            lastModified: "2 hours ago",
            size: "1.2 MB"
          }
        ],
        note: "Demo data - in production, this would fetch real documents from the cloud provider"
      });
    } catch (error) {
      console.error("Cloud documents error:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
