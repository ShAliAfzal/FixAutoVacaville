import { isValidVinCheckDigit, isValidYearCode } from "@/lib/vin";

/** Every character a VIN may contain, in a fixed order used by the reader. */
export const VIN_CHARS = "0123456789ABCDEFGHJKLMNPRSTUVWXYZ";

export const isVerifiedVin = (vin: string) => isValidVinCheckDigit(vin) && isValidYearCode(vin);
