import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { LostAndFoundType, LostAndFoundStatus } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const typeParam = searchParams.get('type');
    const categoryParam = searchParams.get('category');
    const statusParam = searchParams.get('status');
    const searchParam = searchParams.get('search');

    const where: any = {};

    if (typeParam && typeParam !== 'ALL') {
      where.type = typeParam as LostAndFoundType;
    }

    if (categoryParam && categoryParam !== 'ALL') {
      where.category = categoryParam;
    }

    if (statusParam && statusParam !== 'ALL') {
      where.status = statusParam as LostAndFoundStatus;
    }

    if (searchParam && searchParam.trim()) {
      const q = searchParam.trim();
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
        { location: { contains: q } },
        { category: { contains: q } },
      ];
    }

    // Explicit select ensuring securityAnswer is NEVER returned in GET
    const [items, totalCount, lostCount, foundCount, openCount, claimedCount] = await Promise.all([
      prisma.lostAndFound.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          type: true,
          title: true,
          description: true,
          category: true,
          location: true,
          imageUrl: true,
          securityQuestion: true,
          // securityAnswer is strictly omitted for security!
          status: true,
          authorId: true,
          author: {
            select: {
              id: true,
              name: true,
              collegeEmail: true,
              role: true,
              department: true,
            },
          },
          claimedById: true,
          claimedBy: {
            select: {
              id: true,
              name: true,
              collegeEmail: true,
              role: true,
              department: true,
            },
          },
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.lostAndFound.count(),
      prisma.lostAndFound.count({ where: { type: LostAndFoundType.LOST } }),
      prisma.lostAndFound.count({ where: { type: LostAndFoundType.FOUND } }),
      prisma.lostAndFound.count({ where: { status: LostAndFoundStatus.OPEN } }),
      prisma.lostAndFound.count({ where: { status: LostAndFoundStatus.CLAIMED } }),
    ]);

    return NextResponse.json({
      success: true,
      items,
      counts: {
        total: totalCount,
        lost: lostCount,
        found: foundCount,
        open: openCount,
        claimed: claimedCount,
      },
    });
  } catch (error) {
    console.error('Failed to query lost & found items:', error);
    return NextResponse.json({ success: false, error: 'Database query failed' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      type,
      title,
      description,
      category,
      location,
      imageUrl,
      securityQuestion,
      securityAnswer,
      authorId,
    } = body;

    if (!type || !title || !description || !category || !location || !authorId) {
      return NextResponse.json(
        { success: false, error: 'Please fill all required listing fields.' },
        { status: 400 }
      );
    }

    const itemType = type === 'FOUND' ? LostAndFoundType.FOUND : LostAndFoundType.LOST;

    // Normalize and store security answer for FOUND items
    const normalizedAnswer =
      itemType === LostAndFoundType.FOUND && securityAnswer
        ? securityAnswer.trim().toLowerCase()
        : null;

    const newItem = await prisma.lostAndFound.create({
      data: {
        type: itemType,
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        location: location.trim(),
        imageUrl: imageUrl?.trim() || null,
        securityQuestion: securityQuestion?.trim() || null,
        securityAnswer: normalizedAnswer,
        status: LostAndFoundStatus.OPEN,
        authorId,
      },
      select: {
        id: true,
        type: true,
        title: true,
        description: true,
        category: true,
        location: true,
        imageUrl: true,
        securityQuestion: true,
        status: true,
        authorId: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ success: true, item: newItem }, { status: 201 });
  } catch (error) {
    console.error('Failed to create lost & found item:', error);
    return NextResponse.json({ success: false, error: 'Could not record item listing.' }, { status: 500 });
  }
}
