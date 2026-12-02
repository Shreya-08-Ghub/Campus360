import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { FriendRequestStatus } from '@prisma/client';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: requestId } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status || !['ACCEPTED', 'REJECTED'].includes(status)) {
      return NextResponse.json({ error: 'Valid status (ACCEPTED or REJECTED) is required' }, { status: 400 });
    }

    const existing = await prisma.friendRequest.findUnique({
      where: { id: requestId },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Friend request not found' }, { status: 404 });
    }

    const updated = await prisma.friendRequest.update({
      where: { id: requestId },
      data: {
        status: status as FriendRequestStatus,
      },
    });

    return NextResponse.json({ request: updated });
  } catch (error) {
    console.error('Failed to update friend request:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
