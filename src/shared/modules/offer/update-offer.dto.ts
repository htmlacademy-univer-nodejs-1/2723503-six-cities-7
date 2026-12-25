import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNumber,
  IsObject,
  IsRFC3339,
  IsString,
  IsUrl,
  Length,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { AMENITIES, Amenity, CITIES, CityName, HOUSING_TYPES, HousingType } from '../../types/index.js';
import { CoordinatesDto, PHOTOS_COUNT } from './create-offer.dto.js';

export class UpdateOfferDto {
  @ValidateIf((offer: UpdateOfferDto) => offer.title !== undefined)
  @IsString()
  @Length(10, 100)
  public title?: string;

  @ValidateIf((offer: UpdateOfferDto) => offer.description !== undefined)
  @IsString()
  @Length(20, 1024)
  public description?: string;

  @ValidateIf((offer: UpdateOfferDto) => offer.postDate !== undefined)
  @IsDateString({ strict: true, strictSeparator: true })
  @IsRFC3339()
  public postDate?: string;

  @ValidateIf((offer: UpdateOfferDto) => offer.city !== undefined)
  @IsIn(CITIES)
  public city?: CityName;

  @ValidateIf((offer: UpdateOfferDto) => offer.previewImage !== undefined)
  @IsUrl({ 'require_protocol': true })
  public previewImage?: string;

  @ValidateIf((offer: UpdateOfferDto) => offer.photos !== undefined)
  @IsArray()
  @ArrayMinSize(PHOTOS_COUNT)
  @ArrayMaxSize(PHOTOS_COUNT)
  @IsUrl({ 'require_protocol': true }, { each: true })
  public photos?: string[];

  @ValidateIf((offer: UpdateOfferDto) => offer.isPremium !== undefined)
  @IsBoolean()
  public isPremium?: boolean;

  @ValidateIf((offer: UpdateOfferDto) => offer.rating !== undefined)
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(1)
  @Max(5)
  public rating?: number;

  @ValidateIf((offer: UpdateOfferDto) => offer.housingType !== undefined)
  @IsIn(HOUSING_TYPES)
  public housingType?: HousingType;

  @ValidateIf((offer: UpdateOfferDto) => offer.roomsCount !== undefined)
  @IsInt()
  @Min(1)
  @Max(8)
  public roomsCount?: number;

  @ValidateIf((offer: UpdateOfferDto) => offer.guestsCount !== undefined)
  @IsInt()
  @Min(1)
  @Max(10)
  public guestsCount?: number;

  @ValidateIf((offer: UpdateOfferDto) => offer.price !== undefined)
  @IsNumber()
  @Min(100)
  @Max(100000)
  public price?: number;

  @ValidateIf((offer: UpdateOfferDto) => offer.amenities !== undefined)
  @IsArray()
  @ArrayMinSize(1)
  @IsIn(AMENITIES, { each: true })
  public amenities?: Amenity[];

  @ValidateIf((offer: UpdateOfferDto) => offer.coordinates !== undefined)
  @IsObject()
  @ValidateNested()
  @Type(() => CoordinatesDto)
  public coordinates?: CoordinatesDto;
}
