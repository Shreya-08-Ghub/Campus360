import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Role } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get('mode') || 'ALL';
    const department = searchParams.get('department');
    const skill = searchParams.get('skill');

    const andConditions: any[] = [];

    // Exclude HOD and MAINTENANCE from general student directory unless opted in as mentor
    if (mode === 'MENTORS') {
      andConditions.push({
        OR: [
          { isAvailableMentor: true },
          { role: Role.FACULTY },
        ],
      });
    } else if (mode === 'TEAMMATES') {
      andConditions.push({
        lookingForTeam: true,
      });
    } else {
      // ALL mode: include students and faculty, or mentors/teammates
      andConditions.push({
        OR: [
          { role: Role.STUDENT },
          { role: Role.FACULTY },
          { isAvailableMentor: true },
          { lookingForTeam: true },
        ],
      });
    }

    if (department && department !== 'ALL' && department.trim() !== '') {
      andConditions.push({
        department: department.trim(),
      });
    }

    if (skill && skill.trim() !== '') {
      const keyword = skill.trim();
      andConditions.push({
        OR: [
          { skills: { contains: keyword } },
          { mentorTopics: { contains: keyword } },
          { name: { contains: keyword } },
          { bio: { contains: keyword } },
        ],
      });
    }

    const users = await prisma.user.findMany({
      where: andConditions.length > 0 ? { AND: andConditions } : {},
      select: {
        id: true,
        name: true,
        collegeEmail: true,
        role: true,
        department: true,
        year: true,
        bio: true,
        skills: true,
        lookingForTeam: true,
        isAvailableMentor: true,
        mentorTopics: true,
        createdAt: true,
      },
      orderBy: [
        { isAvailableMentor: 'desc' },
        { lookingForTeam: 'desc' },
        { year: 'desc' },
        { name: 'asc' },
      ],
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error('Failed to fetch mentors and teammates:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
