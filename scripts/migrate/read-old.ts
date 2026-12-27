import { Client } from "pg";

/** Rows as they are in the old Supabase database. bigint comes as text. */
export type OldTruck = {
  id: string;
  created_at: Date;
  is_active: boolean | null;
  rating: number | null;
  truck_number: string | null;
  truck_size: number | null;
  truck_load_capacity: number | null;
  truck_type: string | null;
  truck_rotation: string[] | null;
  truck_model: string | null;
  truck_company: string | null;
  truck_color: string | null;
  truck_cabinet_color: string | null;
  special_identity: string | null;
  truck_images: string[] | null;
  truck_document_images: string[] | null;
  driver_name: string | null;
  driver_phone_number: string | null;
  driver_address: string | null;
  driver_address_division: string | null;
  driver_address_district: string | null;
  owner_name: string | null;
  owner_phone_number: string | null;
  owner_address: string | null;
  owner_address_division: string | null;
  owner_address_district: string | null;
  last_location: string[] | null;
  last_checking:
    | ({ date?: string; division?: string; district?: string } | null)[]
    | null;
  truck_last_checkin: (Date | null)[] | null;
};

export type OldProduct = { id: string; created_at: Date; product_name: string };

export type OldMokam = {
  id: string;
  created_at: Date;
  name: string | null;
  phone: string | null;
  division: string | null;
  district: string | null;
  address: string | null;
  product: string[] | null;
};

export type OldClient = {
  id: string;
  created_at: Date;
  client_name: string;
  client_phone_number: string | null;
  client_address: string | null;
  rotation: string[] | null;
  mokams: string[] | null;
};

export type OldChalan = {
  id: string;
  created_at: Date;
  date: Date | null;
  status: string | null;
  is_draft: boolean | null;
  client_id: string | null;
  product_id: string | null;
  truck_id: string | null;
  receiver_name: string | null;
  receiver_phone_number: string | null;
  destination: string;
  destination_details: string | null;
  truck_size: number | null;
  truck_load_capacity: number | null;
  quantity: number | null;
  number_of_bags: number | null;
  charge_amount: number | null;
  advanced_amount: number | null;
  commission_amount: number | null;
  due_amount: number | null;
};

export type OldFile = { id: string; path: string; type: string | null };

export type OldData = Awaited<ReturnType<typeof readOldData>>;

function connect(url: string) {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    // The original error would print the password.
    throw new Error(
      "SUPABASE_DB_URL is not a valid address. Special characters in the password must be URL-encoded, for example # as %23 and @ as %40.",
    );
  }
  const noSsl = parsed.searchParams.get("sslmode") === "disable";
  parsed.searchParams.delete("sslmode");
  return new Client({
    connectionString: parsed.toString(),
    // Encrypted. Supabase signs its certificate itself, so it can't be verified here.
    ssl: noSsl ? false : { rejectUnauthorized: false },
    connectionTimeoutMillis: 20_000,
  });
}

/** Reads everything as one snapshot. The database itself refuses any change. */
export async function readOldData(url: string) {
  const client = connect(url);
  await client.connect();
  const rows = async <T>(sql: string) => (await client.query(sql)).rows as T[];
  try {
    await client.query("begin transaction isolation level repeatable read, read only");
    const data = {
      trucks: await rows<OldTruck>('select * from public."samanta-vehicles" order by created_at, id'),
      products: await rows<OldProduct>('select * from public."samanta-products" order by id'),
      mokams: await rows<OldMokam>('select * from public."samanta-mokam" order by created_at, id'),
      clients: await rows<OldClient>('select * from public."samanta-clients" order by id'),
      chalans: await rows<OldChalan>('select * from public."samanta-chalans" order by id'),
      files: await rows<OldFile>(`
        select id, name as path, metadata->>'mimetype' as type
        from storage.objects
        where bucket_id = 'samanta' and name not like '%.emptyFolderPlaceholder'
        order by created_at, id`),
    };
    await client.query("rollback");
    return data;
  } finally {
    await client.end();
  }
}
