"use client";

import { useState, useEffect } from "react";
import { useBookingStore } from "../lib/store";
import { Scissors, CalendarDays, Clock, CheckCircle, Sparkles } from "lucide-react";

const timeSlots = ["10:00 ص", "11:30 ص", "01:00 م", "03:00 م", "04:30 م", "06:00 م"];


export default function Home() {
  const {
    step, setStep, setService, selectedService,
    setDateTime, selectedDate, selectedTime,
    customerDetails, setCustomerDetails, resetBooking
  } = useBookingStore();


  const [dates, setDates] = useState<Date[]>([]);
  const [name, setName] = useState(customerDetails.name);
  const [phone, setPhone] = useState(customerDetails.phone);

  const [services, setServices] = useState<any[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(true);


  useEffect(() => {
    const generatedDates = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      return d;
    });
    setDates(generatedDates);
  }, []);


  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await fetch("http://localhost:1337/api/services");
        if (!response.ok) throw new Error("Network response was not ok");

        const result = await response.json();

        // تنسيق البيانات لتلائم شكل واجهتنا
        const formattedServices = result.data.map((item: any) => {
          // التعامل مع هيكلية Strapi (سواء كانت V4 أو V5)
          const attributes = item.attributes || item;
          return {
            id: item.id,
            name: attributes.name,
            duration: attributes.duration,
            price: attributes.price,
            // وضع أيقونة افتراضية عامة لكل خدمة
            icon: Sparkles
          };
        });

        setServices(formattedServices);
      } catch (error) {
        console.error("حدث خطأ أثناء جلب الخدمات:", error);
      } finally {
        setIsLoadingServices(false); // إيقاف حالة التحميل سواء نجح أو فشل الجلب
      }
    };

    fetchServices();
  }, []);

  const handleServiceSelect = (serviceName: string) => {
    setService(serviceName);
    setStep(2);
  };

  const handleTimeConfirm = () => {
    if (selectedDate && selectedTime) setStep(3);
  };

  const handleFinalConfirm = async () => {
    if (name.trim() && phone.trim()) {
      try {
        const payload = {
          data: {
            customerName: name,
            phoneNumber: phone,
            serviceName: selectedService,
            bookingDate: selectedDate,
            bookingTime: selectedTime,
          }
        };

        const response = await fetch("http://localhost:1337/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          setCustomerDetails(name, phone);
          setStep(4);
        } else {
          console.error("فشل في إرسال الحجز للسيرفر");
        }
      } catch (error) {
        console.error("حدث خطأ في الاتصال:", error);
      }
    }
  };

  return (
    <main className="min-h-screen container mx-auto px-4 py-12 max-w-2xl">
      <header className="text-center mb-10">
        <h1 className="text-3xl font-bold text-blue-600 mb-3">نظام الحجوزات السريع</h1>
        <p className="text-slate-400">احجز موعدك في خطوات بسيطة</p>
      </header>

      {step < 4 && (
        <div className="flex justify-between items-center mb-8 text-sm font-medium px-4">
          <span className={step >= 1 ? "text-blue-500" : "text-slate-500"}>1. اختيار الخدمة</span>
          <span className={step >= 2 ? "text-blue-500" : "text-slate-500"}>2. الموعد</span>
          <span className={step >= 3 ? "text-blue-500" : "text-slate-500"}>3. التأكيد</span>
        </div>
      )}

      <div className="bg-white text-slate-900 p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-xl font-bold mb-4">الخدمات المتاحة</h2>

            {/* إظهار علامة التحميل (Spinner) إذا كانت البيانات لم تصل بعد */}
            {isLoadingServices ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="mr-3 text-slate-500">جاري جلب الخدمات...</span>
              </div>
            ) : (
              // إظهار بطاقات الخدمات بعد وصول البيانات
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {services.length > 0 ? services.map((service) => {
                  const Icon = service.icon;
                  const isSelected = selectedService === service.name;
                  return (
                    <button
                      key={service.id}
                      onClick={() => handleServiceSelect(service.name)}
                      className={`p-4 rounded-xl border text-right transition-all duration-200 flex flex-col items-start gap-3 hover:border-blue-500 hover:shadow-md ${isSelected ? 'border-blue-600 bg-blue-50' : 'border-slate-100 bg-slate-50'}`}
                    >
                      <div className={`p-2 rounded-lg ${isSelected ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 shadow-sm'}`}><Icon size={24} /></div>
                      <div>
                        <h3 className="font-bold">{service.name}</h3>
                        <p className="text-sm text-slate-500 mt-1">{service.duration} • {service.price}</p>
                      </div>
                    </button>
                  );
                }) : (
                  <p className="text-slate-500 text-sm col-span-3 text-center py-4">لا توجد خدمات متاحة حالياً.</p>
                )}
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold">اختيار الموعد</h2>
                <p className="text-sm text-slate-500 mt-1">الخدمة: <span className="font-bold text-blue-600">{selectedService}</span></p>
              </div>
              <button onClick={() => setStep(1)} className="text-sm text-slate-400 hover:text-blue-600 transition-colors">تغيير الخدمة</button>
            </div>
            <div className="mb-6">
              <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2"><CalendarDays size={16} /> الأيام المتاحة</h3>
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {dates.map((date, i) => {
                  const dateString = date.toISOString().split('T')[0];
                  const dayName = new Intl.DateTimeFormat('ar-EG', { weekday: 'short' }).format(date);
                  const isSelected = selectedDate === dateString;
                  return (
                    <button key={i} onClick={() => setDateTime(dateString, selectedTime || '')} className={`flex-shrink-0 w-20 py-3 rounded-xl border flex flex-col items-center justify-center transition-all ${isSelected ? 'border-blue-600 bg-blue-600 text-white shadow-md' : 'border-slate-200 bg-slate-50 hover:border-blue-400'}`}>
                      <span className="text-xs mb-1">{dayName}</span>
                      <span className="text-xl font-bold">{date.getDate()}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mb-8">
              <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2"><Clock size={16} /> الأوقات المتاحة</h3>
              <div className="grid grid-cols-3 gap-3">
                {timeSlots.map((time, i) => (
                  <button key={i} onClick={() => setDateTime(selectedDate || dates[0].toISOString().split('T')[0], time)} className={`py-2 rounded-lg border text-sm font-medium transition-all ${selectedTime === time ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 bg-slate-50 hover:border-blue-400'}`}>{time}</button>
                ))}
              </div>
            </div>
            <button onClick={handleTimeConfirm} disabled={!selectedDate || !selectedTime} className={`w-full py-3 rounded-xl font-bold transition-all ${selectedDate && selectedTime ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>متابعة وإدخال البيانات</button>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">بيانات التواصل</h2>
              <button onClick={() => setStep(2)} className="text-sm text-slate-400 hover:text-blue-600 transition-colors">العودة للتقويم</button>
            </div>

            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 mb-6 flex flex-col gap-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">الخدمة:</span>
                <span className="font-bold text-slate-900">{selectedService}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">التاريخ والوقت:</span>
                <span className="font-bold text-slate-900">{selectedDate} • {selectedTime}</span>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">الاسم الكامل</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="محمد أحمد"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">رقم الهاتف</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05xxxxxxxxx"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-left"
                  dir="ltr"
                />
              </div>
            </div>

            <button
              onClick={handleFinalConfirm}
              disabled={!name.trim() || !phone.trim()}
              className={`w-full py-3 rounded-xl font-bold transition-all ${name.trim() && phone.trim() ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
            >
              تأكيد الحجز النهائي
            </button>
          </div>
        )}

        {/* === الخطوة الرابعة: شاشة النجاح === */}
        {step === 4 && (
          <div className="animate-in zoom-in-95 duration-500 flex flex-col items-center text-center py-8">
            <CheckCircle size={64} className="text-green-500 mb-6" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">تم تأكيد حجزك بنجاح!</h2>
            <p className="text-slate-500 mb-8 max-w-sm">
              شكراً لك يا <span className="font-bold text-slate-800">{customerDetails.name}</span>. بانتظارك في الموعد المحدد ({selectedDate} الساعة {selectedTime}).
            </p>

            <div className="w-full max-w-xs space-y-3">
              <button
                onClick={() => {
                  resetBooking();
                  setName('');
                  setPhone('');
                }}
                className="w-full py-3 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all"
              >
                حجز موعد آخر
              </button>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}