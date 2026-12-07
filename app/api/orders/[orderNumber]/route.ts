import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await params;
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true },
    });
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Please log in to view this order' }, { status: 401 });
    }

    const isOwner =
      user.role === 'ADMIN' ||
      order.userId === user.id ||
      order.customerEmail.toLowerCase() === user.email.toLowerCase();

    if (!isOwner) {
      return NextResponse.json({ error: 'Unauthorized to view this order' }, { status: 403 });
    }

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: 'Failed to load order' }, { status: 500 });
  }
}
