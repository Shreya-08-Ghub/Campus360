import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { FriendRequestStatus } from '@prisma/client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { senderId, receiverId } = body;

    if (!senderId || !receiverId) {
      return NextResponse.json({ error: 'senderId and receiverId are required' }, { status: 400 });
    }

    if (senderId === receiverId) {
      return NextResponse.json({ error: 'Cannot send friend request to yourself' }, { status: 400 });
    }

    // Check if a request or connection already exists in either direction
    const existing = await prisma.friendRequest.findFirst({
      where: {
        OR: [
          { senderId, receiverId },
          { senderId: receiverId, receiverId: senderId },
        ],
      },
    });

    if (existing) {
      if (existing.status === FriendRequestStatus.ACCEPTED) {
        return NextResponse.json({ message: 'Already connected', request: existing }, { status: 200 });
      }

      if (existing.senderId === receiverId && existing.status === FriendRequestStatus.PENDING) {
        // If the other user already sent a pending request, auto-accept it!
        const accepted = await prisma.friendRequest.update({
          where: { id: existing.id },
          data: { status: FriendRequestStatus.ACCEPTED },
        });
        return NextResponse.json({ message: 'Connection established', request: accepted }, { status: 200 });
      }

      if (existing.status === FriendRequestStatus.REJECTED) {
        // Re-open request
        const reopened = await prisma.friendRequest.update({
          where: { id: existing.id },
          data: {
            senderId,
            receiverId,
            status: FriendRequestStatus.PENDING,
          },
        });
        return NextResponse.json({ message: 'Request sent', request: reopened }, { status: 200 });
      }

      return NextResponse.json({ message: 'Request already pending', request: existing }, { status: 200 });
    }

    const newRequest = await prisma.friendRequest.create({
      data: {
        senderId,
        receiverId,
        status: FriendRequestStatus.PENDING,
      },
    });

    return NextResponse.json({ message: 'Request sent successfully', request: newRequest }, { status: 201 });
  } catch (error) {
    console.error('Failed to send friend request:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
