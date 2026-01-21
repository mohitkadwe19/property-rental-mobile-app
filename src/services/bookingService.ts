import api from "./api";
import type { Booking, BookingStatus } from "../types";

export const bookingService = {
  // Check if dates are available for a property
  async checkAvailability(
    propertyId: string,
    checkIn: string,
    checkOut: string,
  ): Promise<boolean> {
    const { data: bookings } = await api.get<Booking[]>("/bookings", {
      params: {
        propertyId,
        status_ne: "cancelled",
      },
    });

    // Check for date overlap
    const requestedStart = new Date(checkIn);
    const requestedEnd = new Date(checkOut);

    const hasConflict = bookings.some((booking) => {
      if (booking.status === "cancelled" || booking.status === "rejected") {
        return false;
      }
      const bookingStart = new Date(booking.checkIn);
      const bookingEnd = new Date(booking.checkOut);

      return requestedStart < bookingEnd && requestedEnd > bookingStart;
    });

    return !hasConflict;
  },

  // Create a new booking
  async createBooking(booking: {
    propertyId: string;
    customerId: string;
    ownerId: string;
    checkIn: string;
    checkOut: string;
    guests: number;
    totalPrice: number;
  }): Promise<Booking> {
    // Check availability first
    const isAvailable = await this.checkAvailability(
      booking.propertyId,
      booking.checkIn,
      booking.checkOut,
    );

    if (!isAvailable) {
      throw new Error("Property is not available for selected dates");
    }

    const newBooking = {
      ...booking,
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const { data } = await api.post<Booking>("/bookings", newBooking);
    return data;
  },

  // Get bookings by customer ID
  async getCustomerBookings(customerId: string): Promise<Booking[]> {
    const { data } = await api.get<Booking[]>("/bookings", {
      params: { customerId },
    });
    return data;
  },

  // Get bookings by owner ID
  async getOwnerBookings(ownerId: string): Promise<Booking[]> {
    const { data } = await api.get<Booking[]>("/bookings", {
      params: { ownerId },
    });
    return data;
  },

  // Get booking by ID
  async getBookingById(id: string): Promise<Booking | null> {
    try {
      const { data } = await api.get<Booking>(`/bookings/${id}`);
      return data;
    } catch {
      return null;
    }
  },

  // Update booking status
  async updateBookingStatus(
    id: string,
    status: BookingStatus,
  ): Promise<Booking> {
    const { data } = await api.patch<Booking>(`/bookings/${id}`, {
      status,
      updatedAt: new Date().toISOString(),
    });
    return data;
  },

  // Cancel booking (customer)
  async cancelBooking(id: string): Promise<Booking> {
    return this.updateBookingStatus(id, "cancelled");
  },

  // Accept booking (owner)
  async acceptBooking(id: string): Promise<Booking> {
    return this.updateBookingStatus(id, "confirmed");
  },

  // Reject booking (owner)
  async rejectBooking(id: string): Promise<Booking> {
    return this.updateBookingStatus(id, "rejected");
  },

  // Get all bookings (admin)
  async getAllBookings(): Promise<Booking[]> {
    const { data } = await api.get<Booking[]>("/bookings");
    return data;
  },
};

export default bookingService;
