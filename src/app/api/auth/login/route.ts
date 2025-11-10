import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { serialize } from 'cookie';

export async function POST(request: Request) {
  try {
    const { password } = await request.json();

    if (!password) {
      return NextResponse.json(
        { error: 'كلمة المرور مطلوبة' },
        { status: 400 }
      );
    }

    // Support two ways to provide the admin password hash in environment:
    // 1) ADMIN_PASSWORD_HASH (plain value but beware of '$' in some panels)
    // 2) ADMIN_PASSWORD_HASH_B64 (base64-encoded hash - recommended for Appwrite)
    const rawHash = process.env.ADMIN_PASSWORD_HASH_B64
      ? Buffer.from(process.env.ADMIN_PASSWORD_HASH_B64, 'base64').toString('utf8')
      : process.env.ADMIN_PASSWORD_HASH ?? '';

    // Normalize: remove surrounding quotes and unescape any escaped dollar signs
    const adminHash = rawHash.replace(/^['"]|['"]$/g, '').replace(/\\\$/g, '$');

    if (!adminHash) {
      console.error('Admin password hash is not set in environment');
      return NextResponse.json({ error: 'Server misconfiguration' }, { status: 500 });
    }

    const isValid = await bcrypt.compare(password, adminHash);

    if (!isValid) {
      return NextResponse.json(
        { error: 'كلمة المرور غير صحيحة' },
        { status: 401 }
      );
    }

    // Create session token (simple approach)
    const sessionToken = Buffer.from(
      `${Date.now()}-${process.env.SESSION_SECRET}`
    ).toString('base64');

    const cookie = serialize('session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/',
    });

    const response = NextResponse.json({ success: true });
    response.headers.set('Set-Cookie', cookie);

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تسجيل الدخول' },
      { status: 500 }
    );
  }
}
