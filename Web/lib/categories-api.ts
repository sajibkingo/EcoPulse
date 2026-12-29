export interface WasteCategory {
  _id: string;
  name: string;
  description: string;
  image: string;
  pricePerKg: number;
  examples: string[];
  isActive: boolean;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function fetchActiveCategories(): Promise<WasteCategory[]> {
  const response = await fetch(`${API_BASE_URL}/categories`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to load waste categories.");
  }

  const data = (await response.json()) as {
    success?: boolean;
    categories?: WasteCategory[];
  };

  return Array.isArray(data.categories)
    ? data.categories.filter((cat) => cat.isActive)
    : [];
}
