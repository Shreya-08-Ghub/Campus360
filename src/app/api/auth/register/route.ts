import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { Role } from '@prisma/client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, collegeEmail, role, department, year, skills, bio, lookingForTeam } = body;

    if (!name || !collegeEmail) {
      return NextResponse.json({ success: false, error: 'Name and College Email are required.' }, { status: 400 });
    }

    const trimmedEmail = collegeEmail.trim().toLowerCase();

    // Validate email domain ending
    if (!trimmedEmail.endsWith('@college.edu')) {
      return NextResponse.json({
        success: false,
        error: 'Registration requires an authorized institutional email ending with @college.edu.',
      }, { status: 403 });
    }

    // Check existing
    const existing = await prisma.user.findUnique({
      where: { collegeEmail: trimmedEmail },
    });

    if (existing) {
      return NextResponse.json({
        success: false,
        error: 'An account with this institutional email already exists. Please log in.',
      }, { status: 409 });
    }

    // Parse role
    const validRoles = [Role.STUDENT, Role.FACULTY, Role.HOD, Role.MAINTENANCE];
    const assignedRole = validRoles.includes(role) ? role : Role.STUDENT;

    const newUser = await prisma.user.create({
      data: {
        name: name.trim(),
        collegeEmail: trimmedEmail,
        role: assignedRole,
        department: department?.trim() || 'General Engineering',
        year: year ? parseInt(year, 10) : null,
        skills: skills?.trim() || null,
        bio: bio?.trim() || null,
        lookingForTeam: Boolean(lookingForTeam),
      },
    });

    return NextResponse.json({ success: true, user: newUser }, { status: 201 });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create student account' }, { status: 500 });
  }
}
