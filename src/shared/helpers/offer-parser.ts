import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { CreateOfferDto } from '../modules/offer/create-offer.dto.js';
import { CreateUserDto } from '../modules/user/create-user.dto.js';
import { Offer } from '../types/index.js';

const LIST_SEPARATOR = ';';
const OFFER_COLUMNS_COUNT = 21;

function parseNumber(value: string): number {
  return value.trim() ? Number(value) : NaN;
}

function parseBoolean(value: string): boolean {
  if (value !== 'true' && value !== 'false') {
    throw new Error(`Invalid boolean: "${value}"`);
  }

  return value === 'true';
}

function parseList(value: string): string[] {
  const items: string[] = [];
  for (const entry of value.split(LIST_SEPARATOR)) {
    const item = entry.trim();
    if (item) {
      items.push(item);
    }
  }

  return items;
}

export function parseOffer(columns: string[]): Offer {
  if (columns.length !== OFFER_COLUMNS_COUNT) {
    throw new Error(`Expected ${OFFER_COLUMNS_COUNT} columns, got ${columns.length}`);
  }

  const [
    title, description, postDate, city, previewImage, photos,
    isPremium, isFavorite, rating, housingType, roomsCount, guestsCount, price, amenities,
    authorName, authorEmail, authorAvatar, authorPassword, authorType,
    latitude, longitude,
  ] = columns;

  const author = plainToInstance(CreateUserDto, {
    name: authorName,
    email: authorEmail,
    avatarUrl: authorAvatar || undefined,
    password: authorPassword,
    type: authorType,
  });
  const offer = plainToInstance(CreateOfferDto, {
    title,
    description,
    postDate,
    city,
    previewImage,
    photos: parseList(photos),
    isPremium: parseBoolean(isPremium),
    rating: parseNumber(rating),
    housingType,
    roomsCount: parseNumber(roomsCount),
    guestsCount: parseNumber(guestsCount),
    price: parseNumber(price),
    amenities: parseList(amenities),
    coordinates: {
      latitude: parseNumber(latitude),
      longitude: parseNumber(longitude),
    },
  });
  const errors = [...validateSync(author), ...validateSync(offer, { stopAtFirstError: true })];
  if (errors.length > 0) {
    throw new Error(`Некорректные поля: ${errors.map((error) => error.property).join(', ')}`);
  }

  return { ...offer, author, isFavorite: parseBoolean(isFavorite), commentsCount: 0 };
}
