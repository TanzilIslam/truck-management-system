export function formatPlace(place: {
  division: string | null;
  district: string | null;
  area?: string | null;
}) {
  const parts = [place.area, place.district, place.division].filter(Boolean);
  // "Sylhet, Sylhet" reads better as "Sylhet".
  return parts.filter((part, i) => part !== parts[i - 1]).join(", ");
}
