import { create } from "zustand";
import type {
  Property,
  PropertyForm,
  SearchFilters,
  CreatePropertyData,
} from "../types";
import { propertyService } from "../services";

interface PropertyState {
  properties: Property[];
  ownerProperties: Property[];
  allProperties: Property[];
  selectedProperty: Property | null;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  filters: SearchFilters;
  // Pagination state
  currentPage: number;
  totalProperties: number;
  hasMore: boolean;

  // Actions
  fetchProperties: (filters?: SearchFilters) => Promise<void>;
  loadMoreProperties: () => Promise<void>;
  fetchOwnerProperties: (ownerId: string) => Promise<void>;
  fetchAllProperties: () => Promise<void>;
  fetchPropertyById: (id: string) => Promise<void>;
  createProperty: (data: CreatePropertyData) => Promise<boolean>;
  updateProperty: (id: string, form: Partial<PropertyForm>) => Promise<boolean>;
  deleteProperty: (id: string) => Promise<boolean>;
  updatePropertyStatus: (
    id: string,
    status: "approved" | "rejected",
  ) => Promise<boolean>;
  togglePropertyActive: (id: string, isActive: boolean) => Promise<boolean>;
  setFilters: (filters: SearchFilters) => void;
  clearFilters: () => void;
  clearError: () => void;
}

export const usePropertyStore = create<PropertyState>((set, get) => ({
  properties: [],
  ownerProperties: [],
  allProperties: [],
  selectedProperty: null,
  isLoading: false,
  isLoadingMore: false,
  error: null,
  filters: {},
  currentPage: 1,
  totalProperties: 0,
  hasMore: false,

  fetchProperties: async (filters?: SearchFilters) => {
    set({ isLoading: true, error: null, currentPage: 1 });
    try {
      const response = await propertyService.getProperties(
        filters || get().filters,
        1,
        10,
      );
      set({
        properties: response.data,
        totalProperties: response.total,
        hasMore: response.hasMore,
        currentPage: 1,
        isLoading: false,
      });
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to fetch properties",
        isLoading: false,
      });
    }
  },

  loadMoreProperties: async () => {
    const { hasMore, isLoadingMore, currentPage, filters } = get();
    if (!hasMore || isLoadingMore) return;

    set({ isLoadingMore: true });
    try {
      const nextPage = currentPage + 1;
      const response = await propertyService.getProperties(
        filters,
        nextPage,
        10,
      );
      set((state) => ({
        properties: [...state.properties, ...response.data],
        currentPage: nextPage,
        hasMore: response.hasMore,
        isLoadingMore: false,
      }));
    } catch (error) {
      set({
        error:
          error instanceof Error
            ? error.message
            : "Failed to load more properties",
        isLoadingMore: false,
      });
    }
  },

  fetchOwnerProperties: async (ownerId: string) => {
    set({ isLoading: true, error: null });
    try {
      const ownerProperties = await propertyService.getOwnerProperties(ownerId);
      set({ ownerProperties, isLoading: false });
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to fetch properties",
        isLoading: false,
      });
    }
  },

  fetchAllProperties: async () => {
    set({ isLoading: true, error: null });
    try {
      const allProperties = await propertyService.getAllProperties();
      set({ allProperties, isLoading: false });
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to fetch properties",
        isLoading: false,
      });
    }
  },

  fetchPropertyById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const selectedProperty = await propertyService.getPropertyById(id);
      set({ selectedProperty, isLoading: false });
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to fetch property",
        isLoading: false,
      });
    }
  },

  createProperty: async (data: CreatePropertyData) => {
    set({ isLoading: true, error: null });
    try {
      const property = await propertyService.createProperty(data);
      set((state) => ({
        ownerProperties: [...state.ownerProperties, property],
        isLoading: false,
      }));
      return true;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to create property",
        isLoading: false,
      });
      return false;
    }
  },

  updateProperty: async (id: string, form: Partial<PropertyForm>) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await propertyService.updateProperty(id, form);
      set((state) => ({
        ownerProperties: state.ownerProperties.map((p) =>
          p.id === id ? updated : p,
        ),
        allProperties: state.allProperties.map((p) =>
          p.id === id ? updated : p,
        ),
        selectedProperty:
          state.selectedProperty?.id === id ? updated : state.selectedProperty,
        isLoading: false,
      }));
      return true;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to update property",
        isLoading: false,
      });
      return false;
    }
  },

  deleteProperty: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await propertyService.deleteProperty(id);
      set((state) => ({
        ownerProperties: state.ownerProperties.filter((p) => p.id !== id),
        allProperties: state.allProperties.filter((p) => p.id !== id),
        isLoading: false,
      }));
      return true;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to delete property",
        isLoading: false,
      });
      return false;
    }
  },

  updatePropertyStatus: async (id: string, status: "approved" | "rejected") => {
    set({ isLoading: true, error: null });
    try {
      const updated = await propertyService.updatePropertyStatus(id, status);
      set((state) => ({
        allProperties: state.allProperties.map((p) =>
          p.id === id ? updated : p,
        ),
        isLoading: false,
      }));
      return true;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to update status",
        isLoading: false,
      });
      return false;
    }
  },

  togglePropertyActive: async (id: string, isActive: boolean) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await propertyService.togglePropertyActive(id, isActive);
      set((state) => ({
        allProperties: state.allProperties.map((p) =>
          p.id === id ? updated : p,
        ),
        ownerProperties: state.ownerProperties.map((p) =>
          p.id === id ? updated : p,
        ),
        isLoading: false,
      }));
      return true;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to toggle status",
        isLoading: false,
      });
      return false;
    }
  },

  setFilters: (filters: SearchFilters) => {
    set({ filters });
  },

  clearFilters: () => {
    set({ filters: {} });
  },

  clearError: () => set({ error: null }),
}));

export default usePropertyStore;
