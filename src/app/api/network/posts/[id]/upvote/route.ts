import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await params;
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const existingUpvote = await prisma.postUpvote.findUnique({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });

    if (existingUpvote) {
      // Toggle off upvote
      await prisma.$transaction([
        prisma.postUpvote.delete({
          where: {
            postId_userId: {
              postId,
              userId,
            },
          },
        }),
        prisma.post.update({
          where: { id: postId },
          data: {
            upvotes: {
              decrement: 1,
            },
          },
        }),
      ]);

      const updatedPost = await prisma.post.findUnique({
        where: { id: postId },
        select: { upvotes: true },
      });

      return NextResponse.json({
        upvoted: false,
        upvotes: Math.max(0, updatedPost?.upvotes ?? 0),
      });
    } else {
      // Toggle on upvote
      await prisma.$transaction([
        prisma.postUpvote.create({
          data: {
            postId,
            userId,
          },
        }),
        prisma.post.update({
          where: { id: postId },
          data: {
            upvotes: {
              increment: 1,
            },
          },
        }),
      ]);

      const updatedPost = await prisma.post.findUnique({
        where: { id: postId },
        select: { upvotes: true },
      });

      return NextResponse.json({
        upvoted: true,
        upvotes: updatedPost?.upvotes ?? 1,
      });
    }
  } catch (error) {
    console.error('Failed to toggle upvote:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
