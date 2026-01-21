import { create } from "zustand";
import type { Booking, CreateBookingData } from "../types";
import { bookingService } from "../services";

interface BookingState {
  customerBookings: Booking[];
  ownerBookings: Booking[];
  allBookings: Booking[];
  selectedBooking: Booking | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchCustomerBookings: (customerId: string) => Promise<void>;
  fetchOwnerBookings: (ownerId: string) => Promise<void>;
  fetchAllBookings: () => Promise<void>;
  fetchBookingById: (id: string) => Promise<void>;
  createBooking: (booking: CreateBookingData) => Promise<boolean>;
  cancelBooking: (id: string) => Promise<boolean>;
  acceptBooking: (id: string) => Promise<boolean>;
  rejectBooking: (id: string) => Promise<boolean>;
  checkAvailability: (
    propertyId: string,
    checkIn: string,
    checkOut: string,
  ) => Promise<boolean>;
  clearError: () => void;
}

export const useBookingStore = create<BookingState>((set, get) => ({
  customerBookings: [],
  ownerBookings: [],
  allBookings: [],
  selectedBooking: null,
  isLoading: false,
  error: null,

  fetchCustomerBookings: async (customerId: string) => {
    set({ isLoading: true, error: null });
    try {
      const customerBookings =
        await bookingService.getCustomerBookings(customerId);
      set({ customerBookings, isLoading: false });
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to fetch bookings",
        isLoading: false,
      });
    }
  },

  fetchOwnerBookings: async (ownerId: string) => {
    set({ isLoading: true, error: null });
    try {
      const ownerBookings = await bookingService.getOwnerBookings(ownerId);
      set({ ownerBookings, isLoading: false });
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to fetch bookings",
        isLoading: false,
      });
    }
  },

  fetchAllBookings: async () => {
    set({ isLoading: true, error: null });
    try {
      const allBookings = await bookingService.getAllBookings();
      set({ allBookings, isLoading: false });
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to fetch bookings",
        isLoading: false,
      });
    }
  },

  fetchBookingById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const selectedBooking = await bookingService.getBookingById(id);
      set({ selectedBooking, isLoading: false });
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to fetch booking",
        isLoading: false,
      });
    }
  },

  createBooking: async (booking) => {
    set({ isLoading: true, error: null });
    try {
      const newBooking = await bookingService.createBooking(booking);
      set((state) => ({
        customerBookings: [...state.customerBookings, newBooking],
        isLoading: false,
      }));
      return true;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to create booking",
        isLoading: false,
      });
      return false;
    }
  },

  cancelBooking: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await bookingService.cancelBooking(id);
      set((state) => ({
        customerBookings: state.customerBookings.map((b) =>
          b.id === id ? updated : b,
        ),
        ownerBookings: state.ownerBookings.map((b) =>
          b.id === id ? updated : b,
        ),
        allBookings: state.allBookings.map((b) => (b.id === id ? updated : b)),
        isLoading: false,
      }));
      return true;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to cancel booking",
        isLoading: false,
      });
      return false;
    }
  },

  acceptBooking: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await bookingService.acceptBooking(id);
      set((state) => ({
        ownerBookings: state.ownerBookings.map((b) =>
          b.id === id ? updated : b,
        ),
        allBookings: state.allBookings.map((b) => (b.id === id ? updated : b)),
        isLoading: false,
      }));
      return true;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to accept booking",
        isLoading: false,
      });
      return false;
    }
  },

  rejectBooking: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await bookingService.rejectBooking(id);
      set((state) => ({
        ownerBookings: state.ownerBookings.map((b) =>
          b.id === id ? updated : b,
        ),
        allBookings: state.allBookings.map((b) => (b.id === id ? updated : b)),
        isLoading: false,
      }));
      return true;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to reject booking",
        isLoading: false,
      });
      return false;
    }
  },

  checkAvailability: async (
    propertyId: string,
    checkIn: string,
    checkOut: string,
  ) => {
    try {
      return await bookingService.checkAvailability(
        propertyId,
        checkIn,
        checkOut,
      );
    } catch {
      return false;
    }
  },

  clearError: () => set({ error: null }),
}));

export default useBookingStore;
