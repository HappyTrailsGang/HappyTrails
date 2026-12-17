// Ari 'ere. I done nicked this from the API repo. Probably err on the side of using this as-is and copying over the new version, rather than editing this directly.

import type { Caption, Picture, Post, Trek, TrekUser } from '../types';
import { privacyLevels, supportedMaps, trails } from '../types';
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isTrail(value: unknown): value is Trek['whichTrail'] {
  return trails.some((trail) => trail === value);
}

export function isSupportedMap(value: unknown): value is Trek['whichStyle'] {
  return supportedMaps.some((map) => map === value);
}

export function isPrivacy(value: unknown): value is Trek['privacy'] {
  return privacyLevels.some((level) => level === value);
}

function assertRecord(value: unknown, type: string): asserts value is Record<string, unknown> {
  if (!isRecord(value)) {
    throw new TypeError(`${type} must be an object`);
  }
}

function requireString(value: unknown, field: string): void {
  if (typeof value !== 'string') {
    throw new TypeError(`${field} must be a string`);
  }
}

function requirePostitiveSafeInt(value: unknown, field: string): asserts value is number {
  value = Number(value);
  if (!(Number.isInteger(value) && Number.isSafeInteger(value) && Number(value) > 0)) {
    throw new TypeError(`${field} must be a finite positive number`);
  }
}

export function assertTrekID(value: unknown): asserts value is number {
  requirePostitiveSafeInt(value, 'trekID');
}

export function assertTrekPatch(trek: unknown, id: unknown): void {
  requirePostitiveSafeInt(id, 'trekID');
  assertTrek(trek);
}

export function assertTrek(value: unknown): asserts value is Trek {
  assertRecord(value, 'Trek');
  requirePostitiveSafeInt(value.trekID, 'trekID');
  requirePostitiveSafeInt(value.userID, 'userID');
  if (!isTrail(value.whichTrail)) {
    throw new TypeError(
      `whichTrail must be one of ${trails.map((option) => JSON.stringify(option)).join(', ')}`,
    );
  }
  if (!isSupportedMap(value.whichStyle)) {
    throw new TypeError(
      `whichMap must be one of ${supportedMaps.map((option) => JSON.stringify(option)).join(', ')}`,
    );
  }
  if (!isPrivacy(value.privacy)) {
    throw new TypeError(
      `privacy must be one of ${privacyLevels.map((option) => JSON.stringify(option)).join(', ')}`,
    );
  }
}

export function assertTrekUser(value: unknown): asserts value is TrekUser {
  assertRecord(value, 'TrekUser');
  requirePostitiveSafeInt(value.userID, 'userID');
  requireString(value.email, 'email');
  requireString(value.trailName, 'trailName');
}

export function assertPicture(value: unknown): asserts value is Picture {
  assertRecord(value, 'Picture');
  requireString(value.link, 'link');
  requireString(value.date, 'date');
  requirePostitiveSafeInt(value.picID, 'picID');
}

export function assertCaption(value: unknown): asserts value is Caption {
  assertRecord(value, 'Caption');
  requireString(value.text, 'text');
  requirePostitiveSafeInt(value.picID, 'picID');
}

export function assertPost(value: unknown): asserts value is Post {
  assertRecord(value, 'Post');
  requirePostitiveSafeInt(value.postID, 'postID');
  requirePostitiveSafeInt(value.trekID, 'trekID');
  if (!Array.isArray(value.pictures)) {
    throw new TypeError('pictures must be an array of picture IDs');
  }
  for (const [index, pictureID] of value.pictures.entries()) {
    requirePostitiveSafeInt(pictureID, `pictures[${index}]`);
  }
}
