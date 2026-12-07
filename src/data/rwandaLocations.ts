import rwandaLocationsData from './rwandaLocations.json';

interface RwandaDistrictLocation {
  province: string;
  sectors: Record<string, string[]>;
}

const rwandaLocations = rwandaLocationsData as Record<string, RwandaDistrictLocation>;

export const RWANDA_DISTRICTS = Object.keys(rwandaLocations).sort((a, b) =>
  a.localeCompare(b)
);

export function getRwandaSectors(district: string): string[] {
  return Object.keys(rwandaLocations[district]?.sectors ?? {}).sort((a, b) =>
    a.localeCompare(b)
  );
}

export function getRwandaCells(district: string, sector: string): string[] {
  return [...(rwandaLocations[district]?.sectors[sector] ?? [])].sort((a, b) =>
    a.localeCompare(b)
  );
}

export function getRwandaProvince(district: string): string {
  return rwandaLocations[district]?.province ?? '';
}

export function resolveRwandaLocation(
  district?: string,
  sector?: string,
  cell?: string
) {
  const validDistrict = district && rwandaLocations[district] ? district : '';
  const validSector =
    validDistrict && sector && getRwandaSectors(validDistrict).includes(sector)
      ? sector
      : '';
  const validCell =
    validSector && cell && getRwandaCells(validDistrict, validSector).includes(cell)
      ? cell
      : '';
  return { district: validDistrict, sector: validSector, cell: validCell };
}
