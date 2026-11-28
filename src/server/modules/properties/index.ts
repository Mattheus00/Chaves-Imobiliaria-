export {
  listProperties,
  getPropertyBySlug,
  getPropertyById,
  listNeighborhoods,
  getAllPublicSlugs,
  listAdminProperties,
  getAdminPropertyStats,
  createProperty,
  updateProperty,
  updatePropertyStatus,
  updatePropertyFeatured,
  deleteProperty,
  touchProperty,
  ensureSingleCover,
  resolveUniqueSlug,
} from "./properties.service";

export {
  propertyInputSchema,
  statusUpdateSchema,
  featuredUpdateSchema,
  filterSchema,
  propertyTypeSchema,
  purposeSchema,
  statusSchema,
  type PropertyInput,
} from "./properties.schema";

export type {
  PropertyDto,
  PropertyFiltersDto,
  PropertyListDto,
  PropertyPhotoDto,
  PropertyWithCoverDto,
  PropertyDetail,
  PropertyPhoto,
} from "./properties.types";
