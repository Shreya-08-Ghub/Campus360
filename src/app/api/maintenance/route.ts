import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { TicketStatus, TicketUrgency } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get('status');
    const buildingParam = searchParams.get('building');
    const urgencyParam = searchParams.get('urgency');

    const where: any = {};

    if (statusParam && statusParam !== 'ALL') {
      where.status = statusParam as TicketStatus;
    }

    if (buildingParam && buildingParam !== 'ALL') {
      where.building = buildingParam;
    }

    if (urgencyParam && urgencyParam !== 'ALL') {
      where.urgency = urgencyParam as TicketUrgency;
    }

    const [tickets, pendingHodCount, approvedCount, inProgressCount, resolvedCount, totalCount] =
      await Promise.all([
        prisma.maintenanceTicket.findMany({
          where,
          orderBy: { createdAt: 'desc' },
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
        }),
        prisma.maintenanceTicket.count({ where: { status: TicketStatus.PENDING_HOD } }),
        prisma.maintenanceTicket.count({ where: { status: TicketStatus.APPROVED } }),
        prisma.maintenanceTicket.count({ where: { status: TicketStatus.IN_PROGRESS } }),
        prisma.maintenanceTicket.count({ where: { status: TicketStatus.RESOLVED } }),
        prisma.maintenanceTicket.count(),
      ]);

    return NextResponse.json({
      success: true,
      tickets,
      counts: {
        total: totalCount,
        pendingHod: pendingHodCount,
        approved: approvedCount,
        inProgress: inProgressCount,
        resolved: resolvedCount,
      },
    });
  } catch (error) {
    console.error('Failed to fetch maintenance tickets:', error);
    return NextResponse.json({ success: false, error: 'Database query failed' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      building,
      floor,
      roomOrLab,
      wingSide,
      equipmentType,
      urgency,
      beforeImageUrl,
      reporterId,
    } = body;

    if (!title || !description || !building || !floor || !roomOrLab || !equipmentType || !reporterId) {
      return NextResponse.json(
        { success: false, error: 'Missing required maintenance ticket fields.' },
        { status: 400 }
      );
    }

    // Validate urgency
    const validUrgencies = [TicketUrgency.LOW, TicketUrgency.MEDIUM, TicketUrgency.HIGH];
    const ticketUrgency = validUrgencies.includes(urgency) ? urgency : TicketUrgency.MEDIUM;

    const newTicket = await prisma.maintenanceTicket.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        building: building.trim(),
        floor: floor.trim(),
        roomOrLab: roomOrLab.trim(),
        wingSide: wingSide?.trim() || null,
        equipmentType: equipmentType.trim(),
        urgency: ticketUrgency,
        beforeImageUrl: beforeImageUrl?.trim() || null,
        status: TicketStatus.PENDING_HOD,
        reporterId,
      },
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
      },
    });

    return NextResponse.json({ success: true, ticket: newTicket }, { status: 201 });
  } catch (error) {
    console.error('Failed to create maintenance ticket:', error);
    return NextResponse.json({ success: false, error: 'Failed to record maintenance ticket.' }, { status: 500 });
  }
}
