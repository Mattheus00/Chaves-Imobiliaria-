import type {
  PROPERTY_PURPOSES,
  PROPERTY_STATUSES,
  PROPERTY_TYPES,
} from "./constants";

export type PropertyType = (typeof PROPERTY_TYPES)[number];
export type PropertyPurpose = (typeof PROPERTY_PURPOSES)[number];
export type PropertyStatus = (typeof PROPERTY_STATUSES)[number];

export type PropertyDto = {
  id: string;
  slug: string;
  title: string;
  description: string;
  type: PropertyType;
  purpose: PropertyPurpose;
  price: number;
  neighborhood: string;
  city: string;
  bedrooms: number;
  bathrooms: number;
  parking: number;
  areaM2: number;
  status: PropertyStatus;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PropertyPhotoDto = {
  id: string;
  propertyId: string;
  r2Key: string;
  position: number;
  isCover: boolean;
};

export type PropertyWithCoverDto = PropertyDto & {
  coverKey: string | null;
};

export type PropertyDetailDto = {
  property: PropertyDto;
  photos: PropertyPhotoDto[];
};

export type PropertyListDto = {
  items: PropertyWithCoverDto[];
  total: number;
  page: number;
  pageSize: number;
};

export type PropertyFiltersDto = {
  type?: string;
  purpose?: string;
  neighborhood?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  q?: string;
  page?: number;
  pageSize?: number;
  featuredOnly?: boolean;
  includeHidden?: boolean;
};

export type CreatePropertyResponse = {
  id: string;
  slug: string;
};

export type UploadPhotosResponse = {
  photos: Array<{
    id: string;
    r2Key: string;
    position: number;
    isCover: boolean;
  }>;
};

export type AdminSessionDto = {
  id: string;
  email: string;
};

export type ApiErrorBody = {
  error: string;
  details?: unknown;
};
