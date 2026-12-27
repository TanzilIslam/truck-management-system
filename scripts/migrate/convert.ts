import type { chalans, clients, mokams, products, truckCalls, trucks } from "../../src/db/schema";
import { fromDateTimeInput, toDateTimeInput } from "../../src/lib/dates";
import { DISTRICTS_BY_DIVISION, DIVISIONS } from "../../src/lib/geo";
import { CHALAN_STATUSES, TRUCK_TYPES } from "../../src/lib/options";
import type { OldData, OldTruck } from "./read-old";

const DIVISION_NAMES: Record<string, string> = {
  Barisal: "Barishal",
  Chattagram: "Chattogram",
};
const DISTRICT_NAMES: Record<string, string> = {
  Barisal: "Barishal",
  Coxsbazar: "Cox's Bazar",
};
const DISTRICTS: string[] = Object.values(DISTRICTS_BY_DIVISION).flat();

const text = (value: string | null | undefined) => value?.trim() || null;
const dhakaDay = (date: Date) => toDateTimeInput(date).slice(0, 10);

/** Turns the old rows into new ones. IDs stay the same. */
export function convert(old: OldData) {
  /** Things worth a look, with how often each happened. */
  const notes = new Map<string, number>();
  const note = (message: string) => notes.set(message, (notes.get(message) ?? 0) + 1);

  const division = (value: string | null | undefined) => {
    const name = text(value);
    if (!name) return null;
    const fixed = DIVISION_NAMES[name] ?? name;
    if (!(DIVISIONS as string[]).includes(fixed)) note(`Unknown division "${fixed}", kept as it is`);
    return fixed;
  };
  const district = (value: string | null | undefined) => {
    const name = text(value);
    if (!name) return null;
    const fixed = DISTRICT_NAMES[name] ?? name;
    if (!DISTRICTS.includes(fixed)) note(`Unknown district "${fixed}", kept as it is`);
    return fixed;
  };
  const divisions = (values: string[] | null) => [
    ...new Set((values ?? []).map(division).filter((name) => name !== null)),
  ];
  const oneOf = <T extends string>(options: readonly T[], value: string | null, label: string) => {
    const name = text(value);
    if (!name) return null;
    if ((options as readonly string[]).includes(name)) return name as T;
    note(`Unknown ${label} "${name}", left empty`);
    return null;
  };

  const numbers = new Set<string>();
  const truckNumber = (value: string | null) => {
    const trimmed = text(value);
    if (!trimmed) return null;
    // Two numbers that differ only by spaces: keep the second one unchanged.
    const number = numbers.has(trimmed) ? value! : trimmed;
    if (number !== trimmed) note(`Truck number "${trimmed}" is used twice`);
    numbers.add(number);
    return number;
  };

  const newTrucks = old.trucks.map((t): typeof trucks.$inferInsert & { id: string } => {
    // The old form could save 0 stars, which means not rated.
    const rating = t.rating || null;
    return {
      id: t.id,
      createdAt: t.created_at,
      isActive: t.is_active ?? true,
      rating,
      truckNumber: truckNumber(t.truck_number),
      truckSize: t.truck_size,
      truckLoadCapacity: t.truck_load_capacity,
      truckType: oneOf(TRUCK_TYPES, t.truck_type, "truck type"),
      truckRotation: divisions(t.truck_rotation),
      truckModel: text(t.truck_model),
      truckCompany: text(t.truck_company),
      truckColor: text(t.truck_color),
      truckCabinetColor: text(t.truck_cabinet_color),
      specialIdentity: text(t.special_identity),
      driverName: text(t.driver_name),
      driverPhoneNumber: text(t.driver_phone_number),
      driverAddress: text(t.driver_address),
      driverAddressDivision: division(t.driver_address_division),
      driverAddressDistrict: district(t.driver_address_district),
      ownerName: text(t.owner_name),
      ownerPhoneNumber: text(t.owner_phone_number),
      ownerAddress: text(t.owner_address),
      ownerAddressDivision: division(t.owner_address_division),
      ownerAddressDistrict: district(t.owner_address_district),
      lastLocation: t.last_location,
    };
  });

  const checkins = { added: 0, repeated: 0 };
  const callsOf = (t: OldTruck): (typeof truckCalls.$inferInsert)[] => {
    const days = new Set<string>();
    const calls: { day: string; division: string | null; district: string | null }[] = [];
    for (const entry of t.last_checking ?? []) {
      const date = new Date(entry?.date ?? NaN);
      if (Number.isNaN(date.getTime())) {
        note("Call without a date, skipped");
        continue;
      }
      const day = dhakaDay(date);
      days.add(day);
      calls.push({ day, division: division(entry?.division), district: district(entry?.district) });
    }
    // The older list has only dates. Skip days that are in the call log already.
    for (const date of t.truck_last_checkin ?? []) {
      if (!date) continue;
      const day = dhakaDay(date);
      if (days.has(day)) {
        checkins.repeated++;
        continue;
      }
      days.add(day);
      checkins.added++;
      calls.push({ day, division: null, district: null });
    }
    const today = dhakaDay(new Date());
    return calls
      .sort((a, b) => a.day.localeCompare(b.day))
      .map(({ day, ...place }) => {
        if (day > today) note(`Call dated in the future (${day}), truck ${t.id}`);
        // Midnight means that the time is not known.
        return { truckId: t.id, calledAt: fromDateTimeInput(`${day}T00:00`), ...place };
      });
  };
  const newCalls = old.trucks.flatMap(callsOf);

  const newProducts = old.products.map((p): typeof products.$inferInsert => ({
    id: Number(p.id),
    createdAt: p.created_at,
    productName: p.product_name.trim(),
  }));

  const productIds = new Set(old.products.map((p) => p.id));
  const newMokams = old.mokams.map((m): typeof mokams.$inferInsert => ({
    id: m.id,
    createdAt: m.created_at,
    name: text(m.name),
    phone: text(m.phone),
    division: division(m.division),
    district: district(m.district),
    address: text(m.address),
    productIds: (m.product ?? [])
      .filter((id) => productIds.has(id) || note("Mokam product that no longer exists, removed"))
      .map(Number),
  }));

  const mokamIds = new Set(old.mokams.map((m) => m.id));
  const newClients = old.clients.map((c): typeof clients.$inferInsert => ({
    id: Number(c.id),
    createdAt: c.created_at,
    clientName: c.client_name.trim(),
    clientPhoneNumber: text(c.client_phone_number),
    clientAddress: text(c.client_address),
    rotation: divisions(c.rotation),
    mokamIds: (c.mokams ?? []).filter(
      (id) => mokamIds.has(id) || note("Client mokam that no longer exists, removed"),
    ),
  }));

  const newChalans = old.chalans.map((c): typeof chalans.$inferInsert => ({
    id: Number(c.id),
    createdAt: c.created_at,
    date: c.date && dhakaDay(c.date),
    status: oneOf(CHALAN_STATUSES, c.status, "chalan status"),
    isDraft: c.is_draft ?? false,
    clientId: c.client_id === null ? null : Number(c.client_id),
    productId: c.product_id === null ? null : Number(c.product_id),
    truckId: c.truck_id,
    receiverName: text(c.receiver_name),
    receiverPhoneNumber: text(c.receiver_phone_number),
    destination: division(c.destination) ?? "",
    destinationDetails: text(c.destination_details),
    truckSize: c.truck_size,
    truckLoadCapacity: c.truck_load_capacity,
    quantity: c.quantity,
    numberOfBags: c.number_of_bags,
    chargeAmount: c.charge_amount,
    advancedAmount: c.advanced_amount,
    commissionAmount: c.commission_amount,
    dueAmount: c.due_amount,
  }));

  return {
    rows: {
      trucks: newTrucks,
      truckCalls: newCalls,
      products: newProducts,
      mokams: newMokams,
      clients: newClients,
      chalans: newChalans,
    },
    checkins,
    notes,
  };
}

export type NewRows = ReturnType<typeof convert>["rows"];
