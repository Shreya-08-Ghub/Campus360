import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    // 1. Accepted friends
    const acceptedRequests = await prisma.friendRequest.findMany({
      where: {
        status: 'ACCEPTED',
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            collegeEmail: true,
            role: true,
            department: true,
            year: true,
            skills: true,
            lookingForTeam: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            collegeEmail: true,
            role: true,
            department: true,
            year: true,
            skills: true,
            lookingForTeam: true,
          },
        },
      },
    });

    const friends = acceptedRequests.map((req) => {
      const friend = req.senderId === userId ? req.receiver : req.sender;
      return {
        connectionId: req.id,
        ...friend,
      };
    });

    // 2. Incoming pending requests
    const incomingRequests = await prisma.friendRequest.findMany({
      where: {
        receiverId: userId,
        status: 'PENDING',
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            collegeEmail: true,
            role: true,
            department: true,
            year: true,
            skills: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // 3. Sent pending requests
    const sentRequests = await prisma.friendRequest.findMany({
      where: {
        senderId: userId,
        status: 'PENDING',
      },
      include: {
        receiver: {
          select: {
            id: true,
            name: true,
            collegeEmail: true,
            role: true,
            department: true,
            year: true,
            skills: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // 4. Discover users with their status
    const allOtherUsers = await prisma.user.findMany({
      where: {
        id: { not: userId },
      },
      select: {
        id: true,
        name: true,
        role: true,
        department: true,
        year: true,
        skills: true,
        lookingForTeam: true,
      },
      orderBy: { name: 'asc' },
    });

    const allUserRequests = await prisma.friendRequest.findMany({
      where: {
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
    });

    const discoverUsers = allOtherUsers.map((user) => {
      const req = allUserRequests.find(
        (r) =>
          (r.senderId === userId && r.receiverId === user.id) ||
          (r.receiverId === userId && r.senderId === user.id)
      );

      let connectionStatus: 'NONE' | 'PENDING_SENT' | 'PENDING_RECEIVED' | 'ACCEPTED' = 'NONE';
      let requestId: string | null = null;

      if (req) {
        requestId = req.id;
        if (req.status === 'ACCEPTED') {
          connectionStatus = 'ACCEPTED';
        } else if (req.status === 'PENDING') {
          connectionStatus = req.senderId === userId ? 'PENDING_SENT' : 'PENDING_RECEIVED';
        }
      }

      return {
        ...user,
        connectionStatus,
        requestId,
      };
    });

    return NextResponse.json({
      friends,
      incomingRequests,
      sentRequests,
      discoverUsers,
    });
  } catch (error) {
    console.error('Failed to fetch connections:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
