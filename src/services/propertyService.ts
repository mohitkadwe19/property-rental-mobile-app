import api from "./api";
import type {
  Property,
  PropertyForm,
  SearchFilters,
  CreatePropertyData,
} from "../types";

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export const propertyService = {
  // Get all approved and active properties (for customers) with pagination
  async getProperties(
    filters?: SearchFilters,
    page: number = 1,
    limit: number = 10,
  ): Promise<PaginatedResponse<Property>> {
    const params: Record<string, string | number | boolean> = {
      status: "approved",
      isActive: true,
      _page: page,
      _limit: limit,
    };

    if (filters?.location) {
      params["location.city_like"] = filters.location;
    }
    if (filters?.guests) {
      params.capacity_gte = filters.guests;
    }
    if (filters?.minPrice) {
      params.pricePerNight_gte = filters.minPrice;
    }
    if (filters?.maxPrice) {
      params.pricePerNight_lte = filters.maxPrice;
    }
    if (filters?.propertyType) {
      params.propertyType = filters.propertyType;
    }

    const response = await api.get<Property[]>("/properties", { params });
    const total = parseInt(response.headers["x-total-count"] || "0", 10);

    // Filter by amenities client-side (JSON Server limitation)
    let properties = response.data;
    if (filters?.amenities && filters.amenities.length > 0) {
      properties = properties.filter((p) =>
        filters.amenities!.every((a) => p.amenities.includes(a)),
      );
    }

    return {
      data: properties,
      total,
      page,
      limit,
      hasMore: page * limit < total,
    };
  },

  // Get property by ID
  async getPropertyById(id: string): Promise<Property | null> {
    try {
      const { data } = await api.get<Property>(`/properties/${id}`);
      return data;
    } catch {
      return null;
    }
  },

  // Get properties by owner ID
  async getOwnerProperties(ownerId: string): Promise<Property[]> {
    const { data } = await api.get<Property[]>("/properties", {
      params: { ownerId },
    });
    return data;
  },

  // Create new property
  async createProperty(propertyData: CreatePropertyData): Promise<Property> {
    const newProperty = {
      ...propertyData,
      isActive: true,
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const { data } = await api.post<Property>("/properties", newProperty);
    return data;
  },

  // Update property
  async updateProperty(
    id: string,
    updates: Partial<PropertyForm>,
  ): Promise<Property> {
    const { data } = await api.patch<Property>(`/properties/${id}`, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
    return data;
  },

  // Delete property
  async deleteProperty(id: string): Promise<void> {
    await api.delete(`/properties/${id}`);
  },

  // Get all properties (admin)
  async getAllProperties(): Promise<Property[]> {
    const { data } = await api.get<Property[]>("/properties");
    return data;
  },

  // Approve/reject property (admin)
  async updatePropertyStatus(
    id: string,
    status: "approved" | "rejected",
  ): Promise<Property> {
    const { data } = await api.patch<Property>(`/properties/${id}`, {
      status,
      updatedAt: new Date().toISOString(),
    });
    return data;
  },

  // Toggle property active status
  async togglePropertyActive(id: string, isActive: boolean): Promise<Property> {
    const { data } = await api.patch<Property>(`/properties/${id}`, {
      isActive,
      updatedAt: new Date().toISOString(),
    });
    return data;
  },
};

export default propertyService;
