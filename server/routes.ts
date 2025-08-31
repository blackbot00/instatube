import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertDownloadSchema, insertAdminLogSchema } from "@shared/schema";
import { nanoid } from "nanoid";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Download routes
  app.post('/api/downloads', async (req, res) => {
    try {
      const downloadData = insertDownloadSchema.parse(req.body);
      const sessionId = req.sessionID;
      
      // Check if user is authenticated
      const isAuth = req.isAuthenticated();
      let userId = null;
      let guestId = null;
      
      if (isAuth) {
        userId = (req.user as any).claims.sub;
      } else {
        // Handle guest user
        guestId = `guest_${sessionId}`;
        
        // Check guest session and download limits
        let guestSession = await storage.getGuestSession(sessionId);
        if (!guestSession) {
          guestSession = await storage.createGuestSession({
            sessionId,
            downloadCount: 0
          });
        }
        
        if ((guestSession.downloadCount || 0) >= 3) {
          return res.status(429).json({ 
            message: "Guest download limit reached. Please sign up for unlimited downloads." 
          });
        }
        
        // Update guest download count
        await storage.updateGuestSession(sessionId, (guestSession.downloadCount || 0) + 1);
      }
      
      // Create download record
      const download = await storage.createDownload({
        ...downloadData,
        userId,
        guestId,
        title: `${downloadData.platform} ${downloadData.format.toUpperCase()} Download`
      });
      
      res.json(download);
    } catch (error) {
      console.error("Error creating download:", error);
      res.status(500).json({ message: "Failed to create download" });
    }
  });

  app.get('/api/downloads/history', async (req, res) => {
    try {
      const sessionId = req.sessionID;
      const isAuth = req.isAuthenticated();
      let downloads;
      
      if (isAuth) {
        const userId = (req.user as any).claims.sub;
        downloads = await storage.getUserDownloads(userId);
      } else {
        const guestId = `guest_${sessionId}`;
        downloads = await storage.getGuestDownloads(guestId);
      }
      
      res.json(downloads);
    } catch (error) {
      console.error("Error fetching download history:", error);
      res.status(500).json({ message: "Failed to fetch download history" });
    }
  });

  app.get('/api/downloads/guest-count', async (req, res) => {
    try {
      const sessionId = req.sessionID;
      const guestSession = await storage.getGuestSession(sessionId);
      res.json({ count: guestSession?.downloadCount || 0 });
    } catch (error) {
      console.error("Error fetching guest count:", error);
      res.status(500).json({ message: "Failed to fetch guest count" });
    }
  });

  // Admin routes
  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const [totalDownloads, todayDownloads, platformStats] = await Promise.all([
        storage.getTotalDownloads(),
        storage.getTodayDownloads(),
        storage.getPlatformStats()
      ]);
      
      const allUsers = await storage.getAllUsers();
      const activeUsers = allUsers.filter(u => !u.blocked).length;
      
      res.json({
        totalDownloads,
        todayDownloads,
        activeUsers,
        platformStats
      });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  app.get('/api/admin/users', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.patch('/api/admin/users/:id', isAuthenticated, async (req: any, res) => {
    try {
      const adminUser = await storage.getUser(req.user.claims.sub);
      if (adminUser?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const { id } = req.params;
      const updates = req.body;
      
      const updatedUser = await storage.updateUser(id, updates);
      
      // Log admin action
      await storage.createAdminLog({
        action: `Updated user ${updates.blocked ? '(blocked)' : '(unblocked)'}`,
        adminId: adminUser.id,
        targetUserId: id,
        details: JSON.stringify(updates)
      });
      
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  app.get('/api/admin/downloads', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const downloads = await storage.getRecentDownloads(20);
      res.json(downloads);
    } catch (error) {
      console.error("Error fetching admin downloads:", error);
      res.status(500).json({ message: "Failed to fetch downloads" });
    }
  });

  app.get('/api/admin/logs', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const logs = await storage.getAdminLogs();
      res.json(logs);
    } catch (error) {
      console.error("Error fetching admin logs:", error);
      res.status(500).json({ message: "Failed to fetch logs" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
