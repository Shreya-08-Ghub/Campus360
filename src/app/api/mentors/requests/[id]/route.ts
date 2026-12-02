import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { MentorshipRequestStatus } from '@prisma/client';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: requestId } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status || !['ACCEPTED', 'DECLINED'].includes(status)) {
      return NextResponse.json({ error: 'Valid status (ACCEPTED or DECLINED) is required' }, { status: 400 });
    }

    const existing = await prisma.mentorshipRequest.findUnique({
      where: { id: requestId },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    const updated = await prisma.mentorshipRequest.update({
      where: { id: requestId },
      data: {
        status: status as MentorshipRequestStatus,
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
          },
        },
      },
    });

    return NextResponse.json({ request: updated });
  } catch (error) {
    console.error('Failed to update mentorship request:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
