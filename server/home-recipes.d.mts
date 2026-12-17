export const homeRecipes: readonly {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  mealTypes: string;
  ingredients: { name: string; quantity: number; unit: string }[];
  instructions: string;
  imageUrl: string;
}[];
