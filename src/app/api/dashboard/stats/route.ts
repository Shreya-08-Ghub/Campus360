import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { LostAndFoundStatus, TicketStatus, ItemStatus } from '@prisma/client';

export async function GET() {
  try {
    const [
      activeLostItemsCount,
      openTicketsCount,
      mentorsAndTeammatesCount,
      studyResourcesCount,
      marketplaceItemsCount,
      postsCount,
      recentLostItems,
      recentTickets,
      recentPosts,
      recentResources,
      recentMarketplace,
    ] = await Promise.all([
      // 1. Active Lost Items
      prisma.lostAndFound.count({
        where: { status: LostAndFoundStatus.OPEN },
      }),
      // 2. Open Repair Tickets
      prisma.maintenanceTicket.count({
        where: {
          status: {
            in: [TicketStatus.PENDING_HOD, TicketStatus.APPROVED, TicketStatus.IN_PROGRESS],
          },
        },
      }),
      // 3. Mentors & Teammates Seeking
      prisma.user.count({
        where: {
          OR: [{ isAvailableMentor: true }, { lookingForTeam: true }],
        },
      }),
      // 4. Available PYQs and Study Resources
      prisma.studyResource.count(),
      // 5. Active Marketplace Items
      prisma.marketplaceItem.count({
        where: { status: ItemStatus.AVAILABLE },
      }),
      // 6. Total Academic Posts
      prisma.post.count(),

      // Recent Lost & Found sample
      prisma.lostAndFound.findMany({
        take: 3,
        orderBy: { createdAt: 'desc' },
        include: { author: { select: { id: true, name: true, role: true } } },
      }),

      // Recent Maintenance Tickets sample
      prisma.maintenanceTicket.findMany({
        take: 3,
        orderBy: { createdAt: 'desc' },
        include: { reporter: { select: { id: true, name: true, department: true } } },
      }),

      // Recent Posts
      prisma.post.findMany({
        take: 3,
        orderBy: { createdAt: 'desc' },
        include: { author: { select: { id: true, name: true, role: true, department: true } } },
      }),

      // Recent Study Resources
      prisma.studyResource.findMany({
        take: 3,
        orderBy: { createdAt: 'desc' },
        include: { author: { select: { id: true, name: true } } },
      }),

      // Recent Marketplace Items
      prisma.marketplaceItem.findMany({
        take: 3,
        orderBy: { createdAt: 'desc' },
        include: { seller: { select: { id: true, name: true } } },
      }),
    ]);

    return NextResponse.json({
      success: true,
      stats: {
        activeLostItems: activeLostItemsCount,
        openRepairTickets: openTicketsCount,
        mentorsAndTeammates: mentorsAndTeammatesCount,
        availableStudyResources: studyResourcesCount,
        activeMarketplaceItems: marketplaceItemsCount,
        academicPostsCount: postsCount,
      },
      recent: {
        lostItems: recentLostItems,
        tickets: recentTickets,
        posts: recentPosts,
        resources: recentResources,
        marketplace: recentMarketplace,
      },
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json({ success: false, error: 'Failed to aggregate statistics' }, { status: 500 });
  }
}
