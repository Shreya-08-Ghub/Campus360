import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, lookingForTeam, isAvailableMentor, skills, mentorTopics, bio } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const dataToUpdate: any = {};
    if (typeof lookingForTeam === 'boolean') dataToUpdate.lookingForTeam = lookingForTeam;
    if (typeof isAvailableMentor === 'boolean') dataToUpdate.isAvailableMentor = isAvailableMentor;
    if (typeof skills === 'string') dataToUpdate.skills = skills.trim();
    if (typeof mentorTopics === 'string') dataToUpdate.mentorTopics = mentorTopics.trim();
    if (typeof bio === 'string') dataToUpdate.bio = bio.trim();

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: dataToUpdate,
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
      },
    });

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    console.error('Failed to update availability status:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
