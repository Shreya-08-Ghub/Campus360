import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ItemStatus } from '@prisma/client';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status || !Object.values(ItemStatus).includes(status as ItemStatus)) {
      return NextResponse.json({ error: 'Valid item status is required' }, { status: 400 });
    }

    const item = await prisma.marketplaceItem.update({
      where: { id },
      data: {
        status: status as ItemStatus,
      },
      include: {
        seller: {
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

    return NextResponse.json({ item });
  } catch (error) {
    console.error('Failed to update marketplace item:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.marketplaceItem.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete marketplace item:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
