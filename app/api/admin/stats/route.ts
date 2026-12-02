import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import Property from "@/lib/db/models/Property";
import Project from "@/lib/db/models/Project";
import User from "@/lib/db/models/User";
import Enquiry from "@/lib/db/models/Enquiry";
import { requireRole } from "@/lib/auth/session";
import { apiSuccess, apiServerError } from "@/lib/utils/api-response";

/**
 * GET /api/admin/stats
 * Admin dashboard ke liye real numbers.
 * Soft-deleted docs exclude karta hai.
 */

export async function GET(_req: NextRequest) {
  try {
    await requireRole("super_admin", "moderator");
    await connectDB();

    const notDeleted = { deletedAt: { $exists: false } };

    const [
      // Properties
      totalProperties,
      pendingProperties,
      approvedProperties,
      rejectedProperties,
      // Projects
      totalProjects,
      pendingProjects,
      approvedProjects,
      // Users
      totalUsers,
      pendingVerificationUsers,
      verifiedUsers,
      // Enquiries
      totalEnquiries,
      pendingEnquiries,
    ] = await Promise.all([
      Property.countDocuments(notDeleted),
      Property.countDocuments({ ...notDeleted, status: "pending" }),
      Property.countDocuments({ ...notDeleted, status: "approved" }),
      Property.countDocuments({ ...notDeleted, status: "rejected" }),
      Project.countDocuments(notDeleted),
      Project.countDocuments({ ...notDeleted, moderationStatus: "pending" }),
      Project.countDocuments({ ...notDeleted, moderationStatus: "approved" }),
      User.countDocuments({}),
      User.countDocuments({ verificationStatus: "pending" }),
      User.countDocuments({ verificationStatus: "verified" }),
      Enquiry.countDocuments({}),
      Enquiry.countDocuments({ status: "pending" }),
    ]);

    // Recent items
    const [recentProperties, recentProjects, recentUsers] = await Promise.all([
      Property.find(notDeleted)
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("ownerId", "name role")
        .select("title city location price images status createdAt listingSource")
        .lean(),
      Project.find(notDeleted)
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("developerId", "name")
        .select("name city moderationStatus createdAt")
        .lean(),
      User.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name email role status verificationStatus createdAt")
        .lean(),
    ]);

    return apiSuccess({
      stats: {
        properties: {
          total: totalProperties,
          pending: pendingProperties,
          approved: approvedProperties,
          rejected: rejectedProperties,
        },
        projects: {
          total: totalProjects,
          pending: pendingProjects,
          approved: approvedProjects,
        },
        users: {
          total: totalUsers,
          pendingVerification: pendingVerificationUsers,
          verified: verifiedUsers,
        },
        enquiries: {
          total: totalEnquiries,
          pending: pendingEnquiries,
        },
        // Backward compatibility (purane frontend ke liye)
        totalProperties,
        pendingProperties,
        approvedProperties,
        totalUsers,
        pendingUsers: pendingVerificationUsers,
        activeReports: 0,
      },
      recentProperties,
      recentProjects,
      recentUsers,
    });
  } catch (err) {
    return apiServerError(err, "GET_ADMIN_STATS");
  }
}