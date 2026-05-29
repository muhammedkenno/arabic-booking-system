import { create } from "zustand";

export type BookingState = {
  step: number;
  selectedService: string | null;
  selectedDate: string | null;
  selectedTime: string | null;
  customerDetails: {
    name: string;
    phone: string;
  };

  setStep: (step: number) => void;
  setService: (service: string) => void;
  setDateTime: (date: string, time: string) => void;
  setCustomerDetails: (name: string, phone: string) => void;
  resetBooking: () => void;
};

export const useBookingStore = create<BookingState>((set) => ({
  step: 1,
  selectedService: null,
  selectedDate: null,
  selectedTime: null,
  customerDetails: { name: "", phone: "" },

  setStep: (step) => set({ step }),
  setService: (service) => set({ selectedService: service }),
  setDateTime: (date, time) => set({ selectedDate: date, selectedTime: time }),
  setCustomerDetails: (name, phone) =>
    set({ customerDetails: { name, phone } }),
  resetBooking: () =>
    set({
      step: 1,
      selectedService: null,
      selectedDate: null,
      selectedTime: null,
      customerDetails: { name: "", phone: "" },
    }),
}));
