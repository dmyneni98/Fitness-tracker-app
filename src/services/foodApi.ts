const USDA_BASE_URL = 'https://api.nal.usda.gov/fdc/v1';
const NUTRITIONIX_BASE_URL = 'https://trackapi.nutritionix.com/v2';

export interface FoodItem {
  id: string;
  name: string;
  brand?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: number;
  servingUnit: string;
  source: 'openfoodfacts' | 'usda' | 'nutritionix';
}

const USDA_API_KEY = process.env.EXPO_PUBLIC_USDA_API_KEY ?? 'DEMO_KEY';
const NUTRITIONIX_APP_ID = process.env.EXPO_PUBLIC_NUTRITIONIX_APP_ID ?? '';
const NUTRITIONIX_API_KEY = process.env.EXPO_PUBLIC_NUTRITIONIX_API_KEY ?? '';

export async function searchByBarcode(barcode: string): Promise<FoodItem | null> {
  try {
    const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${barcode}.json`);
    const data = await res.json();
    if (data.status !== 1) return null;
    const p = data.product;
    const n = p.nutriments ?? {};
    return {
      id: barcode,
      name: p.product_name ?? 'Unknown',
      brand: p.brands,
      calories: n['energy-kcal_100g'] ?? 0,
      protein: n['proteins_100g'] ?? 0,
      carbs: n['carbohydrates_100g'] ?? 0,
      fat: n['fat_100g'] ?? 0,
      servingSize: p.serving_quantity ?? 100,
      servingUnit: p.serving_quantity_unit ?? 'g',
      source: 'openfoodfacts',
    };
  } catch {
    return null;
  }
}

// Uses the legacy CGI endpoint — the v2 /search endpoint ignores search_terms
// and returns popular products regardless of query.
export async function searchOpenFoodFacts(query: string): Promise<FoodItem[]> {
  try {
    const params = new URLSearchParams({
      search_terms: query,
      search_simple: '1',
      action: 'process',
      json: '1',
      page_size: '30',
      fields: 'code,product_name,brands,nutriments,serving_size,serving_quantity,serving_quantity_unit',
    });
    const res = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?${params}`);
    const data = await res.json();

    return (data.products ?? [])
      .map((p: any): FoodItem | null => {
        if (!p.product_name?.trim()) return null;
        const n = p.nutriments ?? {};
        const calories = n['energy-kcal_100g'] ?? n['energy-kcal'] ?? 0;
        if (calories === 0) return null;

        // v2 fields may be present; fall back to parsing the serving_size string
        let servingSize: number = parseFloat(p.serving_quantity) || 0;
        let servingUnit: string = p.serving_quantity_unit ?? '';
        if (!servingSize) {
          const match = String(p.serving_size ?? '').match(/(\d+\.?\d*)\s*([a-zA-Z]+)/);
          servingSize = match ? parseFloat(match[1]) : 100;
          servingUnit = match ? match[2] : 'g';
        }

        return {
          id: p.code ?? String(Math.random()),
          name: p.product_name.trim(),
          brand: p.brands?.split(',')[0]?.trim() || undefined,
          calories,
          protein: n['proteins_100g'] ?? 0,
          carbs: n['carbohydrates_100g'] ?? 0,
          fat: n['fat_100g'] ?? 0,
          servingSize: servingSize || 100,
          servingUnit: servingUnit || 'g',
          source: 'openfoodfacts',
        };
      })
      .filter((item): item is FoodItem => item !== null);
  } catch {
    return [];
  }
}

export async function searchUSDA(query: string): Promise<FoodItem[]> {
  try {
    const params = new URLSearchParams({
      query,
      pageSize: '20',
      api_key: USDA_API_KEY,
      dataType: 'Foundation,SR Legacy,Survey (FNDDS),Branded',
    });
    const res = await fetch(`${USDA_BASE_URL}/foods/search?${params}`);
    const data = await res.json();
    if (!Array.isArray(data.foods)) return [];

    return (data.foods as any[])
      .map((f): FoodItem | null => {
        const nutrients: Record<number, number> = {};
        for (const n of f.foodNutrients ?? []) {
          nutrients[n.nutrientId] = n.value;
        }
        const calories = nutrients[1008] ?? 0;
        if (calories === 0) return null;
        return {
          id: String(f.fdcId),
          name: f.description,
          brand: f.brandOwner || f.brandName || undefined,
          calories,
          protein: nutrients[1003] ?? 0,
          carbs: nutrients[1005] ?? 0,
          fat: nutrients[1004] ?? 0,
          servingSize: f.servingSize ?? 100,
          servingUnit: f.servingSizeUnit ?? 'g',
          source: 'usda',
        };
      })
      .filter((item): item is FoodItem => item !== null);
  } catch {
    return [];
  }
}

export async function searchNutritionix(query: string): Promise<FoodItem[]> {
  if (!NUTRITIONIX_APP_ID || !NUTRITIONIX_API_KEY) return [];
  try {
    const res = await fetch(
      `${NUTRITIONIX_BASE_URL}/search/instant?query=${encodeURIComponent(query)}`,
      {
        headers: {
          'x-app-id': NUTRITIONIX_APP_ID,
          'x-app-key': NUTRITIONIX_API_KEY,
        },
      },
    );
    const data = await res.json();
    return (data.branded ?? []).map(
      (f: any): FoodItem => ({
        id: f.nix_item_id,
        name: f.food_name,
        brand: f.brand_name,
        calories: f.nf_calories ?? 0,
        protein: f.nf_protein ?? 0,
        carbs: f.nf_total_carbohydrate ?? 0,
        fat: f.nf_total_fat ?? 0,
        servingSize: f.serving_qty ?? 1,
        servingUnit: f.serving_unit ?? 'serving',
        source: 'nutritionix',
      }),
    );
  } catch {
    return [];
  }
}

export async function searchAllSources(query: string): Promise<FoodItem[]> {
  const [off, usda, nix] = await Promise.all([
    searchOpenFoodFacts(query),
    searchUSDA(query),
    searchNutritionix(query),
  ]);
  return [...off, ...usda, ...nix];
}
