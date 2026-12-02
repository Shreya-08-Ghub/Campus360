import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: targetUserId } = await params;
    const { searchParams } = new URL(request.url);
    const viewerId = searchParams.get('viewerId');

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
      include: {
        _count: {
          select: {
            posts: true,
          },
        },
      },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const isSelf = viewerId === targetUserId;

    // Check connection between viewer and target
    let connection = null;
    if (viewerId && !isSelf) {
      connection = await prisma.friendRequest.findFirst({
        where: {
          OR: [
            { senderId: viewerId, receiverId: targetUserId },
            { senderId: targetUserId, receiverId: viewerId },
          ],
        },
      });
    }

    const isFriend = isSelf || (connection !== null && connection.status === 'ACCEPTED');

    let connectionStatus: 'SELF' | 'ACCEPTED' | 'PENDING_SENT' | 'PENDING_RECEIVED' | 'NONE' = 'NONE';
    if (isSelf) {
      connectionStatus = 'SELF';
    } else if (connection) {
      if (connection.status === 'ACCEPTED') {
        connectionStatus = 'ACCEPTED';
      } else if (connection.status === 'PENDING') {
        connectionStatus = connection.senderId === viewerId ? 'PENDING_SENT' : 'PENDING_RECEIVED';
      }
    }

    // PRIVACY GATE:
    // If not connected and not self, strictly return public summary only!
    if (!isFriend) {
      return NextResponse.json({
        isFriend: false,
        isSelf: false,
        connectionStatus,
        requestId: connection?.id || null,
        user: {
          id: targetUser.id,
          name: targetUser.name,
          role: targetUser.role,
          department: targetUser.department,
          year: targetUser.year,
          postCount: targetUser._count.posts,
        },
      });
    }

    // If connected or self: return full profile including private fields & authored posts
    const fullUserPosts = await prisma.post.findMany({
      where: { authorId: targetUserId },
      orderBy: { createdAt: 'desc' },
      include: {
        comments: {
          orderBy: { createdAt: 'asc' },
          include: {
            author: {
              select: {
                id: true,
                name: true,
                role: true,
                department: true,
              },
            },
          },
        },
        upvotedBy: viewerId ? { where: { userId: viewerId } } : false,
        _count: {
          select: {
            comments: true,
          },
        },
      },
    });

    const formattedPosts = fullUserPosts.map((post) => ({
      ...post,
      hasUpvoted: viewerId && Array.isArray(post.upvotedBy) ? post.upvotedBy.length > 0 : false,
      commentCount: post._count.comments,
    }));

    return NextResponse.json({
      isFriend: true,
      isSelf,
      connectionStatus,
      requestId: connection?.id || null,
      user: {
        id: targetUser.id,
        name: targetUser.name,
        collegeEmail: targetUser.collegeEmail,
        role: targetUser.role,
        department: targetUser.department,
        year: targetUser.year,
        bio: targetUser.bio,
        skills: targetUser.skills,
        lookingForTeam: targetUser.lookingForTeam,
        postCount: targetUser._count.posts,
        posts: formattedPosts,
      },
    });
  } catch (error) {
    console.error('Failed to fetch profile:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
