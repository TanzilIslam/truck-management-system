export const TRUCK_TYPES = ["Open", "Covered"] as const;

export const CHALAN_STATUSES = ["Pending", "Success", "Cancelled", "Failed"] as const;

/** For each truck: this many photos, and this many photos of documents. */
export const MAX_PHOTOS = 4;
export const MAX_PHOTO_BYTES = 1024 * 1024;
