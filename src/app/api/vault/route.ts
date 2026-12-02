import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ResourceType } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const branch = searchParams.get('branch');
    const semester = searchParams.get('semester');
    const resourceType = searchParams.get('resourceType');
    const search = searchParams.get('search');
    const sort = searchParams.get('sort') || 'downloads';

    const andConditions: any[] = [];

    if (branch && branch !== 'ALL' && branch.trim() !== '') {
      andConditions.push({ branch: branch.trim() });
    }

    if (semester && semester !== 'ALL' && !isNaN(parseInt(semester))) {
      andConditions.push({ semester: parseInt(semester) });
    }

    if (resourceType && resourceType !== 'ALL' && Object.values(ResourceType).includes(resourceType as ResourceType)) {
      andConditions.push({ resourceType: resourceType as ResourceType });
    }

    if (search && search.trim() !== '') {
      const keyword = search.trim();
      andConditions.push({
        OR: [
          { title: { contains: keyword } },
          { subject: { contains: keyword } },
        ],
      });
    }

    const resources = await prisma.studyResource.findMany({
      where: andConditions.length > 0 ? { AND: andConditions } : {},
      orderBy: sort === 'newest' ? { createdAt: 'desc' } : [{ downloads: 'desc' }, { createdAt: 'desc' }],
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
      },
    });

    return NextResponse.json({ resources });
  } catch (error) {
    console.error('Failed to fetch study resources:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, subject, branch, semester, resourceType, fileUrl, authorId } = body;

    if (!title || !subject || !branch || !semester || !resourceType || !fileUrl || !authorId) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const parsedSem = parseInt(semester);
    if (isNaN(parsedSem) || parsedSem < 1 || parsedSem > 8) {
      return NextResponse.json({ error: 'Semester must be between 1 and 8' }, { status: 400 });
    }

    if (!Object.values(ResourceType).includes(resourceType as ResourceType)) {
      return NextResponse.json({ error: 'Invalid resource type' }, { status: 400 });
    }

    const resource = await prisma.studyResource.create({
      data: {
        title: title.trim(),
        subject: subject.trim(),
        branch: branch.trim(),
        semester: parsedSem,
        resourceType: resourceType as ResourceType,
        fileUrl: fileUrl.trim(),
        authorId,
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
      },
    });

    return NextResponse.json({ resource }, { status: 201 });
  } catch (error) {
    console.error('Failed to create study resource:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
