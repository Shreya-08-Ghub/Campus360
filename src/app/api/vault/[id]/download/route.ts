import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const resource = await prisma.studyResource.update({
      where: { id },
      data: {
        downloads: {
          increment: 1,
        },
      },
      select: {
        id: true,
        downloads: true,
      },
    });

    return NextResponse.json({ success: true, downloads: resource.downloads });
  } catch (error) {
    console.error('Failed to increment download count:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
