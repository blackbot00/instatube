import {
  users,
  downloads,
  adminLogs,
  guestSessions,
  type User,
  type UpsertUser,
  type Download,
  type InsertDownload,
  type AdminLog,
  type InsertAdminLog,
  type GuestSession,
  type InsertGuestSession,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, count, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Download operations
  createDownload(download: InsertDownload): Promise<Download>;
  getUserDownloads(userId: string): Promise<Download[]>;
  getGuestDownloads(guestId: string): Promise<Download[]>;
  getRecentDownloads(limit?: number): Promise<Download[]>;
  getTotalDownloads(): Promise<number>;
  getTodayDownloads(): Promise<number>;
  
  // Guest session operations
  getGuestSession(sessionId: string): Promise<GuestSession | undefined>;
  createGuestSession(session: InsertGuestSession): Promise<GuestSession>;
  updateGuestSession(sessionId: string, downloadCount: number): Promise<void>;
  
  // Admin operations
  getAllUsers(): Promise<User[]>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  createAdminLog(log: InsertAdminLog): Promise<AdminLog>;
  getAdminLogs(limit?: number): Promise<AdminLog[]>;
  
  // Analytics
  getPlatformStats(): Promise<{ platform: string; count: number }[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.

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

  // Download operations
  async createDownload(download: InsertDownload): Promise<Download> {
    const [newDownload] = await db
      .insert(downloads)
      .values(download)
      .returning();
    return newDownload;
  }

  async getUserDownloads(userId: string): Promise<Download[]> {
    return await db
      .select()
      .from(downloads)
      .where(eq(downloads.userId, userId))
      .orderBy(desc(downloads.createdAt))
      .limit(50);
  }

  async getGuestDownloads(guestId: string): Promise<Download[]> {
    return await db
      .select()
      .from(downloads)
      .where(eq(downloads.guestId, guestId))
      .orderBy(desc(downloads.createdAt))
      .limit(10);
  }

  async getRecentDownloads(limit: number = 10): Promise<Download[]> {
    return await db
      .select()
      .from(downloads)
      .orderBy(desc(downloads.createdAt))
      .limit(limit);
  }

  async getTotalDownloads(): Promise<number> {
    const result = await db
      .select({ count: count() })
      .from(downloads);
    return result[0]?.count || 0;
  }

  async getTodayDownloads(): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const result = await db
      .select({ count: count() })
      .from(downloads)
      .where(sql`${downloads.createdAt} >= ${today}`);
    return result[0]?.count || 0;
  }

  // Guest session operations
  async getGuestSession(sessionId: string): Promise<GuestSession | undefined> {
    const [session] = await db
      .select()
      .from(guestSessions)
      .where(eq(guestSessions.sessionId, sessionId));
    return session;
  }

  async createGuestSession(session: InsertGuestSession): Promise<GuestSession> {
    const [newSession] = await db
      .insert(guestSessions)
      .values(session)
      .returning();
    return newSession;
  }

  async updateGuestSession(sessionId: string, downloadCount: number): Promise<void> {
    await db
      .update(guestSessions)
      .set({ 
        downloadCount,
        updatedAt: new Date()
      })
      .where(eq(guestSessions.sessionId, sessionId));
  }

  // Admin operations
  async getAllUsers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt));
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async createAdminLog(log: InsertAdminLog): Promise<AdminLog> {
    const [newLog] = await db
      .insert(adminLogs)
      .values(log)
      .returning();
    return newLog;
  }

  async getAdminLogs(limit: number = 50): Promise<AdminLog[]> {
    return await db
      .select()
      .from(adminLogs)
      .orderBy(desc(adminLogs.createdAt))
      .limit(limit);
  }

  // Analytics
  async getPlatformStats(): Promise<{ platform: string; count: number }[]> {
    const results = await db
      .select({
        platform: downloads.platform,
        count: count()
      })
      .from(downloads)
      .groupBy(downloads.platform);
    
    return results.map(r => ({ platform: r.platform, count: r.count }));
  }
}

export const storage = new DatabaseStorage();
