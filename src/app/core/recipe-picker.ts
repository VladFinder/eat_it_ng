import { RecipeMealType } from './recipe-meal-types';

export type RecipePickMode = 'available' | 'almost' | 'any';
export type RecipePickSource = 'all' | 'likes' | 'mine';

interface RecipeCandidate {
  id: string;
  source?: string;
  mine: boolean;
  liked: boolean;
  mealTypes?: RecipeMealType[];
  usedIngredients?: string[];
  missedIngredients?: string[];
}

// Keep previously saved imports accessible through favorites.
export function isHomeRecipe(recipe: RecipeCandidate): boolean {
  return recipe.mine || !recipe.source || recipe.source === 'catalog' || recipe.source === 'user';
}

export function eligibleRecipes<T extends RecipeCandidate>(
  recipes: T[],
  mode: RecipePickMode,
  source: RecipePickSource,
  maximumMissing: number,
  mealType: RecipeMealType | 'all' = 'all',
): T[] {
  return recipes.filter((recipe) => {
    const missing = recipe.missedIngredients?.length ?? 0;
    const total = missing + (recipe.usedIngredients?.length ?? 0);
    return (
      total > 0 &&
      (source !== 'all' || isHomeRecipe(recipe)) &&
      (source !== 'mine' || recipe.mine) &&
      (source !== 'likes' || recipe.liked) &&
      (mealType === 'all' || recipe.mealTypes?.includes(mealType) === true) &&
      (mode === 'any' || (mode === 'available' ? missing === 0 : missing <= maximumMissing))
    );
  });
}

export function pickRecipe<T extends RecipeCandidate>(
  recipes: T[],
  previousId: string | null,
): T | null {
  const choices =
    recipes.length > 1 ? recipes.filter((recipe) => recipe.id !== previousId) : recipes;
  return choices.length ? choices[Math.floor(Math.random() * choices.length)] : null;
}
