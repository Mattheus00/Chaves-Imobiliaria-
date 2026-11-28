import type {
  PropertyDto,
  PropertyFiltersDto,
  PropertyListDto,
  PropertyPhotoDto,
  PropertyWithCoverDto,
} from "@shared/dto";
import type { PropertyPhoto } from "../../db/schema";
import type { PropertyInput } from "./properties.schema";

export type {
  PropertyDto,
  PropertyFiltersDto,
  PropertyListDto,
  PropertyPhotoDto,
  PropertyWithCoverDto,
  PropertyInput,
  PropertyPhoto,
};

export type PropertyDetail = {
  property: PropertyDto;
  photos: PropertyPhotoDto[];
};
