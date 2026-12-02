import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { PostTag } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tag = searchParams.get('tag');
    const search = searchParams.get('search');
    const userId = searchParams.get('userId');
    const sort = searchParams.get('sort');

    const where: any = {};

    if (tag && tag !== 'ALL' && Object.values(PostTag).includes(tag as PostTag)) {
      where.tag = tag as PostTag;
    }

    if (search && search.trim() !== '') {
      where.OR = [
        { title: { contains: search.trim() } },
        { content: { contains: search.trim() } },
      ];
    }

    const posts = await prisma.post.findMany({
      where,
      orderBy: sort === 'top' ? [{ upvotes: 'desc' }, { createdAt: 'desc' }] : { createdAt: 'desc' },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            collegeEmail: true,
            role: true,
            department: true,
            year: true,
          },
        },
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
        upvotedBy: userId ? { where: { userId } } : false,
        _count: {
          select: {
            comments: true,
          },
        },
      },
    });

    const formattedPosts = posts.map((post) => ({
      ...post,
      hasUpvoted: userId && Array.isArray(post.upvotedBy) ? post.upvotedBy.length > 0 : false,
      commentCount: post._count.comments,
    }));

    return NextResponse.json({ posts: formattedPosts });
  } catch (error) {
    console.error('Failed to fetch posts:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { authorId, title, content, tag, imageUrl } = body;

    if (!authorId || !title || !content || !tag) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!Object.values(PostTag).includes(tag as PostTag)) {
      return NextResponse.json({ error: 'Invalid post tag' }, { status: 400 });
    }

    const post = await prisma.post.create({
      data: {
        authorId,
        title: title.trim(),
        content: content.trim(),
        tag: tag as PostTag,
        imageUrl: imageUrl || null,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            collegeEmail: true,
            role: true,
            department: true,
            year: true,
          },
        },
        comments: true,
        _count: {
          select: {
            comments: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        post: {
          ...post,
          hasUpvoted: false,
          commentCount: 0,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to create post:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
