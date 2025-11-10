import { NextResponse } from 'next/server';
import { messaging } from '@/lib/firebase-admin';

interface SendNotificationRequest {
  title: string;
  body: string;
  targetType: 'all' | 'sector' | 'servant';
  targetId?: string;
  data?: Record<string, string>;
}

export async function POST(request: Request) {
  try {
    const payload: SendNotificationRequest = await request.json();

    const { title, body, targetType, targetId, data } = payload;

    // Validation
    if (!title || !body) {
      return NextResponse.json(
        { error: 'العنوان والمحتوى مطلوبان' },
        { status: 400 }
      );
    }

    if (targetType !== 'all' && !targetId) {
      return NextResponse.json(
        { error: 'معرف الهدف مطلوب' },
        { status: 400 }
      );
    }

    // Build topic name
    let topic: string;
    switch (targetType) {
      case 'all':
        topic = 'all_servants';
        break;
      case 'sector':
        topic = `sector_${targetId}`;
        break;
      case 'servant':
        topic = `servant_${targetId}`;
        break;
      default:
        return NextResponse.json(
          { error: 'نوع الهدف غير صحيح' },
          { status: 400 }
        );
    }

    // Prepare FCM message
    const message = {
      notification: {
        title,
        body,
      },
      data: {
        type: data?.type || 'general',
        sentAt: new Date().toISOString(),
        ...data,
      },
      topic,
    };

    // Send via FCM
    const messageId = await messaging.send(message);

    return NextResponse.json({
      success: true,
      messageId,
      topic,
      sentAt: new Date().toISOString(),
    });

  } catch (error: unknown) {
    console.error('Error sending notification:', error);
    
    let errorMessage = 'فشل في إرسال الإشعار';
    
    if (error && typeof error === 'object' && 'code' in error) {
      if (error.code === 'messaging/invalid-argument') {
        errorMessage = 'بيانات الإشعار غير صحيحة';
      } else if (error.code === 'messaging/authentication-error') {
        errorMessage = 'خطأ في مصادقة Firebase';
      }
    }

    const errorDetails = error instanceof Error ? error.message : 'Unknown error';

    return NextResponse.json(
      { error: errorMessage, details: errorDetails },
      { status: 500 }
    );
  }
}
