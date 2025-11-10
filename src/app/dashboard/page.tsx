'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Servant {
  id: string;
  name: string;
  topic: string;
}

interface Sector {
  id: string;
  name: string;
  topic: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [targetType, setTargetType] = useState<'all' | 'sector' | 'servant'>('all');
  const [targetId, setTargetId] = useState('');

  // Data from Notion
  const [servants, setServants] = useState<Servant[]>([]);
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [dataError, setDataError] = useState('');
  
  // Search states
  const [servantSearch, setServantSearch] = useState('');
  const [sectorSearch, setSectorSearch] = useState('');

  // Filtered lists
  const filteredServants = servants.filter(s => 
    s.name.toLowerCase().includes(servantSearch.toLowerCase())
  );
  const filteredSectors = sectors.filter(s => 
    s.name.toLowerCase().includes(sectorSearch.toLowerCase())
  );

  useEffect(() => {
    loadNotionData();
  }, []);

  const loadNotionData = async () => {
    setLoadingData(true);
    setDataError('');
    try {
      const [servantsRes, sectorsRes] = await Promise.all([
        fetch('/api/notion/servants'),
        fetch('/api/notion/sectors'),
      ]);

      const servantsData = await servantsRes.json();
      const sectorsData = await sectorsRes.json();

      if (servantsData.servants) {
        setServants(servantsData.servants);
      } else if (servantsData.error) {
        console.error('Servants error:', servantsData.error, servantsData.details);
        setDataError('فشل في تحميل بيانات الخدام من Notion');
      }

      if (sectorsData.sectors) {
        setSectors(sectorsData.sectors);
      } else if (sectorsData.error) {
        console.error('Sectors error:', sectorsData.error, sectorsData.details);
        setDataError('فشل في تحميل بيانات القطاعات من Notion');
      }
    } catch (err) {
      console.error('Error loading Notion data:', err);
      setDataError('حدث خطأ في الاتصال بـ Notion');
    } finally {
      setLoadingData(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      const payload = {
        title,
        body,
        targetType,
        targetId: targetType !== 'all' ? targetId : undefined,
      };

      const response = await fetch('/api/notifications/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setTitle('');
        setBody('');
        setTargetId('');
        setTimeout(() => setSuccess(false), 5000);
      } else {
        setError(data.error || 'فشل في إرسال الإشعار');
      }
    } catch {
      setError('حدث خطأ في الاتصال');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50" dir="rtl">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-md border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-lg flex items-center justify-center shadow">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">لوحة الإشعارات</h1>
                <p className="text-sm text-gray-600">إرسال إشعارات للخدام</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-white/20">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <span>إرسال إشعار جديد</span>
            <span className="text-sm font-normal bg-gradient-to-r from-indigo-100 to-purple-100 text-purple-700 px-3 py-1 rounded-full">
              FCM
            </span>
          </h2>

          {/* Info Banner */}
          <div className="mb-6 bg-gradient-to-r from-indigo-50 to-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <svg className="w-6 h-6 text-purple-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <div className="text-sm text-purple-800">
                <p className="font-medium mb-1">💡 نصيحة:</p>
                <p>يمكنك إرسال الإشعارات إلى جميع الخدام، أو استهداف قطاع معين، أو إرسال رسالة شخصية لخادم محدد.</p>
              </div>
            </div>
          </div>

          {/* Success Message */}
          {success && (
            <div className="mb-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-5 shadow-lg animate-in fade-in slide-in-from-top-2 duration-500">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-green-800 mb-1">✅ تم إرسال الإشعار بنجاح!</h3>
                  <p className="text-sm text-green-700">سيصل الإشعار إلى المستخدمين المستهدفين خلال ثوانٍ</p>
                </div>
                <button
                  onClick={() => setSuccess(false)}
                  className="text-green-600 hover:text-green-800 transition-colors"
                  aria-label="إغلاق"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-300 rounded-xl p-5 shadow-lg animate-in fade-in slide-in-from-top-2 duration-500">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center shadow-lg">
                    <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-red-800 mb-1">❌ فشل إرسال الإشعار</h3>
                  <p className="text-sm text-red-700">{error}</p>
                  <p className="text-xs text-red-600 mt-2">يرجى التحقق من البيانات والمحاولة مرة أخرى</p>
                </div>
                <button
                  onClick={() => setError('')}
                  className="text-red-600 hover:text-red-800 transition-colors"
                  aria-label="إغلاق"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Data Loading Error */}
          {dataError && (
            <div className="mb-6 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded-lg flex items-center gap-2">
              <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div>
                <div className="font-medium">{dataError}</div>
                <div className="text-sm mt-1">تحقق من إعدادات Notion API في .env.local</div>
              </div>
              <button
                onClick={loadNotionData}
                className="mr-auto px-3 py-1 text-sm bg-amber-100 hover:bg-amber-200 rounded transition-colors"
              >
                إعادة المحاولة
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center justify-between">
                <span>عنوان الإشعار <span className="text-red-500">*</span></span>
                <span className="text-xs text-gray-500">{title.length}/65 حرف</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={65}
                className="w-full px-4 py-3 border border-purple-200 bg-white text-gray-900 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all outline-none text-right hover:border-purple-300 placeholder:text-gray-400"
                placeholder="مثال: تذكير باجتماع الخدمة"
                required
                disabled={loading}
              />
            </div>

            {/* Body */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center justify-between">
                <span>محتوى الإشعار <span className="text-red-500">*</span></span>
                <span className="text-xs text-gray-500">{body.length}/240 حرف</span>
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={240}
                rows={4}
                className="w-full px-4 py-3 border border-purple-200 bg-white text-gray-900 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all outline-none text-right resize-none hover:border-purple-300 placeholder:text-gray-400"
                placeholder="اكتب محتوى الإشعار هنا..."
                required
                disabled={loading}
              />
              <p className="mt-1 text-xs text-gray-500">
                نصيحة: اجعل الرسالة واضحة ومختصرة للحصول على أفضل تفاعل
              </p>
            </div>

            {/* Target Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                المستهدفون
              </label>
              <div className="flex gap-4 flex-wrap">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="all"
                    checked={targetType === 'all'}
                    onChange={(e) => {
                      setTargetType(e.target.value as 'all');
                      setTargetId('');
                    }}
                    className="w-4 h-4 text-purple-600 focus:ring-2 focus:ring-purple-500"
                    disabled={loading}
                  />
                  <span className="text-gray-700">جميع الخدام</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="sector"
                    checked={targetType === 'sector'}
                    onChange={(e) => {
                      setTargetType(e.target.value as 'sector');
                      setTargetId('');
                    }}
                    className="w-4 h-4 text-purple-600 focus:ring-2 focus:ring-purple-500"
                    disabled={loading}
                  />
                  <span className="text-gray-700">قطاع محدد</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="servant"
                    checked={targetType === 'servant'}
                    onChange={(e) => {
                      setTargetType(e.target.value as 'servant');
                      setTargetId('');
                    }}
                    className="w-4 h-4 text-purple-600 focus:ring-2 focus:ring-purple-500"
                    disabled={loading}
                  />
                  <span className="text-gray-700">خادم محدد</span>
                </label>
              </div>
            </div>

            {/* Sector Selector */}
            {targetType === 'sector' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  اختر القطاع <span className="text-red-500">*</span>
                </label>
                {loadingData ? (
                  <div className="flex items-center gap-2 text-gray-500 text-sm py-3">
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    جاري تحميل القطاعات...
                  </div>
                ) : sectors.length === 0 ? (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-600 text-sm">
                    لا توجد قطاعات متاحة. تحقق من إعدادات Notion.
                  </div>
                ) : (
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="🔍 ابحث عن قطاع..."
                      value={sectorSearch}
                      onChange={(e) => setSectorSearch(e.target.value)}
                      className="w-full px-4 py-2 border border-purple-200 bg-white text-gray-900 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all outline-none text-right hover:border-purple-300 placeholder:text-gray-400 text-base sm:text-sm"
                      disabled={loading}
                    />
                    <div className="relative">
                      <select
                        value={targetId}
                        onChange={(e) => setTargetId(e.target.value)}
                        className="w-full px-4 py-3 border border-purple-200 bg-white text-gray-900 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all outline-none text-right hover:border-purple-300 appearance-none text-base max-h-60 overflow-y-auto"
                        required
                        disabled={loading}
                      >
                        <option value="">-- اختر قطاع --</option>
                        {filteredSectors.map((sector) => (
                          <option key={sector.id} value={sector.id}>
                            {sector.name}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                        <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                    {filteredSectors.length === 0 && sectorSearch && (
                      <p className="text-sm text-gray-500 text-center py-2">
                        لا توجد نتائج لـ &quot;{sectorSearch}&quot;
                      </p>
                    )}
                    {sectorSearch && filteredSectors.length > 0 && (
                      <p className="text-xs text-gray-500 text-center">
                        عرض {filteredSectors.length} من {sectors.length} قطاع
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Servant Selector */}
            {targetType === 'servant' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  اختر الخادم <span className="text-red-500">*</span>
                </label>
                {loadingData ? (
                  <div className="flex items-center gap-2 text-gray-500 text-sm py-3">
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    جاري تحميل الخدام...
                  </div>
                ) : servants.length === 0 ? (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-600 text-sm">
                    لا يوجد خدام متاحين. تحقق من إعدادات Notion.
                  </div>
                ) : (
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="🔍 ابحث عن خادم..."
                      value={servantSearch}
                      onChange={(e) => setServantSearch(e.target.value)}
                      className="w-full px-4 py-2 border border-purple-200 bg-white text-gray-900 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all outline-none text-right hover:border-purple-300 placeholder:text-gray-400 text-base sm:text-sm"
                      disabled={loading}
                    />
                    <div className="relative">
                      <select
                        value={targetId}
                        onChange={(e) => setTargetId(e.target.value)}
                        className="w-full px-4 py-3 border border-purple-200 bg-white text-gray-900 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all outline-none text-right hover:border-purple-300 appearance-none text-base max-h-60 overflow-y-auto"
                        required
                        disabled={loading}
                      >
                        <option value="">-- اختر خادم --</option>
                        {filteredServants.map((servant) => (
                          <option key={servant.id} value={servant.id}>
                            {servant.name}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                        <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                    {filteredServants.length === 0 && servantSearch && (
                      <p className="text-sm text-gray-500 text-center py-2">
                        لا توجد نتائج لـ &quot;{servantSearch}&quot;
                      </p>
                    )}
                    {servantSearch && filteredServants.length > 0 && (
                      <p className="text-xs text-gray-500 text-center">
                        عرض {filteredServants.length} من {servants.length} خادم
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-semibold py-4 px-6 rounded-lg hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg text-lg"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  جاري الإرسال...
                </span>
              ) : (
                '📤 إرسال الإشعار'
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
