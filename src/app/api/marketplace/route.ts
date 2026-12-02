import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ListingType, ItemStatus } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const listingType = searchParams.get('listingType');
    const category = searchParams.get('category');
    const status = searchParams.get('status') || 'AVAILABLE';
    const search = searchParams.get('search');

    const andConditions: any[] = [];

    if (listingType && listingType !== 'ALL' && Object.values(ListingType).includes(listingType as ListingType)) {
      andConditions.push({ listingType: listingType as ListingType });
    }

    if (category && category !== 'ALL' && category.trim() !== '') {
      andConditions.push({ category: category.trim() });
    }

    if (status === 'AVAILABLE') {
      andConditions.push({ status: ItemStatus.AVAILABLE });
    }

    if (search && search.trim() !== '') {
      const keyword = search.trim();
      andConditions.push({
        OR: [
          { title: { contains: keyword } },
          { description: { contains: keyword } },
        ],
      });
    }

    const items = await prisma.marketplaceItem.findMany({
      where: andConditions.length > 0 ? { AND: andConditions } : {},
      orderBy: { createdAt: 'desc' },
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

    return NextResponse.json({ items });
  } catch (error) {
    console.error('Failed to fetch marketplace items:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, price, listingType, rentDuration, category, condition, imageUrl, sellerId } = body;

    if (!title || !description || price === undefined || !listingType || !category || !condition || !sellerId) {
      return NextResponse.json({ error: 'Required fields are missing' }, { status: 400 });
    }

    if (!Object.values(ListingType).includes(listingType as ListingType)) {
      return NextResponse.json({ error: 'Invalid listing type' }, { status: 400 });
    }

    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      return NextResponse.json({ error: 'Invalid price' }, { status: 400 });
    }

    if (listingType === 'RENT' && (!rentDuration || !rentDuration.trim())) {
      return NextResponse.json({ error: 'Rent duration is required for rental listings' }, { status: 400 });
    }

    const item = await prisma.marketplaceItem.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        price: parsedPrice,
        listingType: listingType as ListingType,
        rentDuration: listingType === 'RENT' ? rentDuration.trim() : null,
        category: category.trim(),
        condition: condition.trim(),
        imageUrl: imageUrl || null,
        status: ItemStatus.AVAILABLE,
        sellerId,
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

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error('Failed to create marketplace item:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
