import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ success: false, error: 'Email address is required' }, { status: 400 });
    }

    const trimmedEmail = email.trim().toLowerCase();

    // Verify email domain ends with @college.edu
    if (!trimmedEmail.endsWith('@college.edu')) {
      return NextResponse.json({
        success: false,
        error: 'Only valid campus email addresses ending with @college.edu are authorized.',
      }, { status: 403 });
    }

    const user = await prisma.user.findUnique({
      where: { collegeEmail: trimmedEmail },
    });

    if (!user) {
      return NextResponse.json({
        success: false,
        error: 'No account registered with this campus email. Please register first or use a Demo Account.',
      }, { status: 404 });
    }

    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ success: false, error: 'Authentication service error' }, { status: 500 });
  }
}
