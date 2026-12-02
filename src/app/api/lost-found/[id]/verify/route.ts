import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { LostAndFoundStatus, LostAndFoundType } from '@prisma/client';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { userId, answer } = body;

    if (!id || !answer || typeof answer !== 'string') {
      return NextResponse.json(
        { verified: false, message: 'Security answer is required to verify ownership.' },
        { status: 400 }
      );
    }

    const item = await prisma.lostAndFound.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            collegeEmail: true,
            department: true,
          },
        },
      },
    });

    if (!item) {
      return NextResponse.json(
        { verified: false, message: 'Item listing not found.' },
        { status: 404 }
      );
    }

    if (item.status === LostAndFoundStatus.CLAIMED) {
      return NextResponse.json(
        { verified: false, message: 'This item has already been claimed and resolved.' },
        { status: 400 }
      );
    }

    if (item.type !== LostAndFoundType.FOUND) {
      return NextResponse.json(
        { verified: false, message: 'Verification challenge only applies to Turned In (FOUND) items.' },
        { status: 400 }
      );
    }

    // Compare lowercase trimmed answer
    const providedAnswer = answer.trim().toLowerCase();
    const storedAnswer = (item.securityAnswer || '').trim().toLowerCase();

    // If item has a security answer set, it must match
    if (storedAnswer && providedAnswer !== storedAnswer) {
      return NextResponse.json(
        {
          verified: false,
          message: 'Incorrect answer. Try again with specific details or contact campus security desk.',
        },
        { status: 400 }
      );
    }

    // Correct! Mark as claimed and record claimant
    const updated = await prisma.lostAndFound.update({
      where: { id },
      data: {
        status: LostAndFoundStatus.CLAIMED,
        claimedById: userId || null,
      },
    });

    return NextResponse.json({
      verified: true,
      finderName: item.author.name,
      finderEmail: item.author.collegeEmail,
      finderDepartment: item.author.department,
      pickupLocation: item.location,
      message: 'Ownership successfully authenticated! Contact details unlocked.',
    });
  } catch (error) {
    console.error('Error during item verification challenge:', error);
    return NextResponse.json(
      { verified: false, message: 'Verification service error. Please try again.' },
      { status: 500 }
    );
  }
}
