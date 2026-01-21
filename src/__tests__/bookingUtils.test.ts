// Tests for booking-related utility functions

describe("Booking Date Utilities", () => {
  // Helper function to check date overlap (mirrors logic in bookingService)
  const hasDateConflict = (
    requestedStart: Date,
    requestedEnd: Date,
    existingBookings: { checkIn: string; checkOut: string; status: string }[],
  ): boolean => {
    return existingBookings.some((booking) => {
      if (booking.status === "cancelled" || booking.status === "rejected") {
        return false;
      }
      const bookingStart = new Date(booking.checkIn);
      const bookingEnd = new Date(booking.checkOut);
      return requestedStart < bookingEnd && requestedEnd > bookingStart;
    });
  };

  describe("hasDateConflict", () => {
    const existingBookings = [
      { checkIn: "2024-02-15", checkOut: "2024-02-18", status: "confirmed" },
      { checkIn: "2024-03-01", checkOut: "2024-03-05", status: "pending" },
      { checkIn: "2024-04-01", checkOut: "2024-04-03", status: "cancelled" },
    ];

    it("should return false when no bookings exist", () => {
      const result = hasDateConflict(
        new Date("2024-02-01"),
        new Date("2024-02-05"),
        [],
      );
      expect(result).toBe(false);
    });

    it("should return false when dates do not overlap", () => {
      const result = hasDateConflict(
        new Date("2024-02-01"),
        new Date("2024-02-10"),
        existingBookings,
      );
      expect(result).toBe(false);
    });

    it("should return true when dates overlap with confirmed booking", () => {
      const result = hasDateConflict(
        new Date("2024-02-16"),
        new Date("2024-02-20"),
        existingBookings,
      );
      expect(result).toBe(true);
    });

    it("should return true when dates overlap with pending booking", () => {
      const result = hasDateConflict(
        new Date("2024-03-02"),
        new Date("2024-03-04"),
        existingBookings,
      );
      expect(result).toBe(true);
    });

    it("should return false when dates overlap with cancelled booking", () => {
      const result = hasDateConflict(
        new Date("2024-04-01"),
        new Date("2024-04-03"),
        existingBookings,
      );
      expect(result).toBe(false);
    });

    it("should detect overlap when requested dates fully contain existing booking", () => {
      const result = hasDateConflict(
        new Date("2024-02-10"),
        new Date("2024-02-25"),
        existingBookings,
      );
      expect(result).toBe(true);
    });

    it("should detect overlap when existing booking fully contains requested dates", () => {
      const result = hasDateConflict(
        new Date("2024-02-16"),
        new Date("2024-02-17"),
        existingBookings,
      );
      expect(result).toBe(true);
    });

    it("should not detect overlap when checkout equals checkin (same day)", () => {
      // Checkout on Feb 18, checking in on Feb 18 should be fine
      const result = hasDateConflict(
        new Date("2024-02-18"),
        new Date("2024-02-20"),
        existingBookings,
      );
      expect(result).toBe(false);
    });
  });
});

describe("Price Calculation", () => {
  const calculateTotalPrice = (
    pricePerNight: number,
    checkIn: string,
    checkOut: string,
  ): number => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const nights = Math.ceil(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24),
    );
    return nights * pricePerNight;
  };

  it("should calculate correct price for 1 night", () => {
    const total = calculateTotalPrice(100, "2024-02-15", "2024-02-16");
    expect(total).toBe(100);
  });

  it("should calculate correct price for multiple nights", () => {
    const total = calculateTotalPrice(150, "2024-02-15", "2024-02-18");
    expect(total).toBe(450);
  });

  it("should return 0 for same day check-in/check-out", () => {
    const total = calculateTotalPrice(100, "2024-02-15", "2024-02-15");
    expect(total).toBe(0);
  });
});

describe("Property Filter Logic", () => {
  const properties = [
    {
      id: "1",
      title: "NYC Apartment",
      location: { city: "New York", state: "NY" },
      pricePerNight: 150,
      capacity: 4,
      amenities: ["wifi", "ac", "kitchen"],
      propertyType: "apartment",
    },
    {
      id: "2",
      title: "Miami Beach House",
      location: { city: "Miami", state: "FL" },
      pricePerNight: 350,
      capacity: 8,
      amenities: ["wifi", "pool", "parking"],
      propertyType: "house",
    },
    {
      id: "3",
      title: "Aspen Cabin",
      location: { city: "Aspen", state: "CO" },
      pricePerNight: 200,
      capacity: 6,
      amenities: ["wifi", "heating", "kitchen"],
      propertyType: "cabin",
    },
  ];

  const filterProperties = (
    items: typeof properties,
    filters: {
      location?: string;
      minPrice?: number;
      maxPrice?: number;
      guests?: number;
      amenities?: string[];
      propertyType?: string;
    },
  ) => {
    return items.filter((p) => {
      if (
        filters.location &&
        !p.location.city.toLowerCase().includes(filters.location.toLowerCase())
      ) {
        return false;
      }
      if (filters.minPrice && p.pricePerNight < filters.minPrice) {
        return false;
      }
      if (filters.maxPrice && p.pricePerNight > filters.maxPrice) {
        return false;
      }
      if (filters.guests && p.capacity < filters.guests) {
        return false;
      }
      if (filters.amenities && filters.amenities.length > 0) {
        if (!filters.amenities.every((a) => p.amenities.includes(a))) {
          return false;
        }
      }
      if (filters.propertyType && p.propertyType !== filters.propertyType) {
        return false;
      }
      return true;
    });
  };

  it("should return all properties when no filters applied", () => {
    const result = filterProperties(properties, {});
    expect(result).toHaveLength(3);
  });

  it("should filter by location", () => {
    const result = filterProperties(properties, { location: "Miami" });
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Miami Beach House");
  });

  it("should filter by min price", () => {
    const result = filterProperties(properties, { minPrice: 200 });
    expect(result).toHaveLength(2);
  });

  it("should filter by max price", () => {
    const result = filterProperties(properties, { maxPrice: 200 });
    expect(result).toHaveLength(2);
  });

  it("should filter by price range", () => {
    const result = filterProperties(properties, {
      minPrice: 150,
      maxPrice: 200,
    });
    expect(result).toHaveLength(2);
  });

  it("should filter by guest capacity", () => {
    const result = filterProperties(properties, { guests: 6 });
    expect(result).toHaveLength(2);
  });

  it("should filter by amenities", () => {
    const result = filterProperties(properties, { amenities: ["pool"] });
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Miami Beach House");
  });

  it("should filter by multiple amenities", () => {
    const result = filterProperties(properties, {
      amenities: ["wifi", "kitchen"],
    });
    expect(result).toHaveLength(2);
  });

  it("should filter by property type", () => {
    const result = filterProperties(properties, { propertyType: "cabin" });
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Aspen Cabin");
  });

  it("should combine multiple filters", () => {
    const result = filterProperties(properties, {
      minPrice: 100,
      maxPrice: 200,
      amenities: ["kitchen"],
    });
    expect(result).toHaveLength(2);
  });
});
