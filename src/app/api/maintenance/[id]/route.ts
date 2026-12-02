import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { TicketStatus } from '@prisma/client';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, hodRemarks, approvedById, afterImageUrl } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Ticket ID is required' }, { status: 400 });
    }

    const dataToUpdate: any = {};

    if (status) {
      const validStatuses = [
        TicketStatus.PENDING_HOD,
        TicketStatus.APPROVED,
        TicketStatus.IN_PROGRESS,
        TicketStatus.RESOLVED,
        TicketStatus.REJECTED,
      ];
      if (validStatuses.includes(status)) {
        dataToUpdate.status = status;
      }
    }

    if (typeof hodRemarks === 'string') {
      dataToUpdate.hodRemarks = hodRemarks.trim();
    }

    if (approvedById) {
      dataToUpdate.approvedById = approvedById;
    }

    if (typeof afterImageUrl === 'string') {
      dataToUpdate.afterImageUrl = afterImageUrl.trim();
    }

    const updatedTicket = await prisma.maintenanceTicket.update({
      where: { id },
      data: dataToUpdate,
      include: {
        reporter: {
          select: {
            id: true,
            name: true,
            collegeEmail: true,
            role: true,
            department: true,
          },
        },
        approvedBy: {
          select: {
            id: true,
            name: true,
            collegeEmail: true,
            role: true,
            department: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, ticket: updatedTicket });
  } catch (error) {
    console.error('Failed to update maintenance ticket:', error);
    return NextResponse.json({ success: false, error: 'Failed to update ticket.' }, { status: 500 });
  }
}
