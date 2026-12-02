import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { LostAndFoundStatus } from '@prisma/client';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, claimedById } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Item ID is required' }, { status: 400 });
    }

    const dataToUpdate: any = {};
    if (status === 'CLAIMED') {
      dataToUpdate.status = LostAndFoundStatus.CLAIMED;
    } else if (status === 'OPEN') {
      dataToUpdate.status = LostAndFoundStatus.OPEN;
    }

    if (claimedById) {
      dataToUpdate.claimedById = claimedById;
    }

    const updated = await prisma.lostAndFound.update({
      where: { id },
      data: dataToUpdate,
      select: {
        id: true,
        title: true,
        status: true,
        claimedById: true,
      },
    });

    return NextResponse.json({ success: true, item: updated });
  } catch (error) {
    console.error('Failed to update lost & found status:', error);
    return NextResponse.json({ success: false, error: 'Could not update item status.' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ success: false, error: 'Item ID is required' }, { status: 400 });
    }

    await prisma.lostAndFound.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: 'Item listing removed.' });
  } catch (error) {
    console.error('Failed to delete item:', error);
    return NextResponse.json({ success: false, error: 'Could not delete item listing.' }, { status: 500 });
  }
}
