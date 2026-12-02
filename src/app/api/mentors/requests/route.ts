import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { MentorshipRequestType, MentorshipRequestStatus } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    const [incoming, outgoing] = await Promise.all([
      prisma.mentorshipRequest.findMany({
        where: { receiverId: userId },
        include: {
          sender: {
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
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.mentorshipRequest.findMany({
        where: { senderId: userId },
        include: {
          receiver: {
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
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return NextResponse.json({ incoming, outgoing });
  } catch (error) {
    console.error('Failed to fetch mentorship requests:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { senderId, receiverId, type, projectOrGoal, message } = body;

    if (!senderId || !receiverId || !type || !projectOrGoal?.trim() || !message?.trim()) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (senderId === receiverId) {
      return NextResponse.json({ error: 'Cannot send request to yourself' }, { status: 400 });
    }

    if (!['MENTORSHIP', 'TEAMMATE'].includes(type)) {
      return NextResponse.json({ error: 'Invalid request type' }, { status: 400 });
    }

    const newRequest = await prisma.mentorshipRequest.create({
      data: {
        senderId,
        receiverId,
        type: type as MentorshipRequestType,
        projectOrGoal: projectOrGoal.trim(),
        message: message.trim(),
        status: MentorshipRequestStatus.PENDING,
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
    });

    return NextResponse.json({ request: newRequest }, { status: 201 });
  } catch (error) {
    console.error('Failed to create mentorship request:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
