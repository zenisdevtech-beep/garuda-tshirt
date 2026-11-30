import { NextRequest, NextResponse } from 'next/server';
import { checkPinServiceability } from '@/lib/shiprocket';

async function lookupIndianPin(pincode: string): Promise<{ city?: string; state?: string }> {
  if (!/^\d{6}$/.test(pincode)) return {};
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return {};
    const json = (await res.json()) as Array<{
      Status?: string;
      PostOffice?: Array<{ District?: string; Block?: string; State?: string }>;
    }>;
    const office = json?.[0]?.Status === 'Success' ? json[0]?.PostOffice?.[0] : undefined;
    if (!office) return {};
    return {
      city: office.District || office.Block || '',
      state: office.State || '',
    };
  } catch {
    return {};
  }
}

export async function GET(req: NextRequest) {
  const pincode = req.nextUrl.searchParams.get('pincode') || '';
  const cod = req.nextUrl.searchParams.get('cod') === 'true';

  try {
    const location = await lookupIndianPin(pincode);
    const result = await checkPinServiceability(pincode, cod, location);
    return NextResponse.json(
      {
        ...result,
        city: location.city || '',
        state: location.state || '',
      },
      { status: result.serviceable ? 200 : 400 }
    );
  } catch (err) {
    return NextResponse.json(
      { serviceable: false, message: err instanceof Error ? err.message : 'Serviceability check failed' },
      { status: 500 }
    );
  }
}
