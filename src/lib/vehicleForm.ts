import { z } from "zod";

// Options for the vehicle form. They match the enums in server/src/models/vehicle.model.ts.
export const VEHICLE_TYPES = ["car", "bike"] as const;
export const TRANSMISSIONS = ["manual", "automatic"] as const;
export const FUEL_TYPES = ["petrol", "diesel", "octane", "cng", "electric", "hybrid"] as const;

export const MAX_IMAGES = 5;
export const MAX_IMAGE_MB = 2;

const currentYear = new Date().getFullYear();

// Same rules as createVehicleSchema on the server.
// Form inputs give strings ("2018"), so z.coerce turns them into numbers first.
export const vehicleFormSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(100),
  type: z.enum(VEHICLE_TYPES, "Choose car or bike"),
  brand: z.string().trim().min(2, "Brand must be at least 2 characters").max(50),
  model: z.string().trim().min(1, "Model is required").max(50),
  year: z.coerce.number("Enter a year").int().min(1990, "1990 or later").max(currentYear + 1, `${currentYear + 1} at the latest`),
  pricePerDay: z.coerce.number("Enter a price").int("Whole taka only").positive("Price must be more than 0").max(1_000_000),
  location: z.string().trim().min(2, "Enter a city").max(50),
  seats: z.coerce.number("Enter seats").int().min(1, "At least 1").max(20, "At most 20"),
  transmission: z.enum(TRANSMISSIONS, "Choose a gearbox"),
  fuelType: z.enum(FUEL_TYPES, "Choose a fuel type"),
  images: z.array(z.url()).min(1, "Add at least one photo").max(MAX_IMAGES),
  description: z.string().trim().max(1000, "At most 1000 characters"),
  isAvailable: z.boolean(),
});

export type VehicleFormValues = z.infer<typeof vehicleFormSchema>;
