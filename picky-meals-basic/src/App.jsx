import React, { useEffect, useMemo, useState } from "react";
import { ChefHat, Plus, Trash2, Search, Sparkles } from "lucide-react";

const defaultRecipes = [
  {
    id: crypto.randomUUID(),
    name: "מרק סיני",
    category: "מרק",
    ingredients: [
      "נודלס",
      "בצל ירוק",
      "כרוב",
      "מרק עוף",
      "סויה",
      "חומץ אורז",
      "צ'ילי",
    ],
    notes: "אפשר להכין חריף או עדין לפי כמות הצ'ילי.",
  },
  {
    id: crypto.randomUUID(),
    name: "נודלס סויה פשוט",
    category: "מוקפץ",
    ingredients: ["נודלס", "סויה", "בצל ירוק", "צ'ילי"],
    notes: "גרסה מהירה כשאין הרבה ירקות בבית.",
  },
  {
    id: crypto.randomUUID(),
    name: "סלט כרוב אסייתי",
    category: "סלט",
    ingredients: ["כרוב", "סויה", "חומץ אורז", "צ'ילי"],
    notes: "קל, מהיר, ומתאים כתוספת.",
  },
];

function normalizeText(value) {
  return value.trim().toLowerCase();
}

function loadFromStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function calculateMatch(recipe, pantryItems) {
  const normalizedPantry = pantryItems.map(normalizeText);

  const owned = recipe.ingredients.filter((ingredient) =>
    normalizedPantry.includes(normalizeText(ingredient))
  );

  const missing = recipe.ingredients.filter(
    (ingredient) => !normalizedPantry.includes(normalizeText(ingredient))
  );

  const percentage =
    recipe.ingredients.length === 0
      ? 0
      : Math.round((owned.length / recipe.ingredients.length) * 100);

  return {
    ...recipe,
    owned,
    missing,
    percentage,
    canMake: missing.length === 0,
  };
}

export default function App() {
  const [pantryItems, setPantryItems] = useState(() =>
    loadFromStorage("pickyMeals.pantryItems", [
      "נודלס",
      "בצל ירוק",
      "כרוב",
      "סויה",
    ])
  );

  const [recipes, setRecipes] = useState(() =>
    loadFromStorage("pickyMeals.recipes", defaultRecipes)
  );

  const [newItem, setNewItem] = useState("");
  const [search, setSearch] = useState("");
  const [newRecipeName, setNewRecipeName] = useState("");
  const [newRecipeCategory, setNewRecipeCategory] = useState("");
  const [newRecipeIngredients, setNewRecipeIngredients] = useState("");
  const [newRecipeNotes, setNewRecipeNotes] = useState("");

  useEffect(() => {
    localStorage.setItem("pickyMeals.pantryItems", JSON.stringify(pantryItems));
  }, [pantryItems]);

  useEffect(() => {
    localStorage.setItem("pickyMeals.recipes", JSON.stringify(recipes));
  }, [recipes]);

  const matchedRecipes = useMemo(() => {
    return recipes
      .map((recipe) => calculateMatch(recipe, pantryItems))
      .filter((recipe) => {
        const query = normalizeText(search);
        if (!query) return true;

        return (
          normalizeText(recipe.name).includes(query) ||
          normalizeText(recipe.category || "").includes(query) ||
          recipe.ingredients.some((ingredient) =>
            normalizeText(ingredient).includes(query)
          )
        );
      })
      .sort((a, b) => {
        if (b.percentage !== a.percentage) return b.percentage - a.percentage;
        return a.missing.length - b.missing.length;
      });
  }, [recipes, pantryItems, search]);

  function addPantryItem(event) {
    event.preventDefault();

    const cleaned = newItem.trim();
    if (!cleaned) return;

    const exists = pantryItems.some(
      (item) => normalizeText(item) === normalizeText(cleaned)
    );

    if (!exists) {
      setPantryItems((current) => [...current, cleaned]);
    }

    setNewItem("");
  }

  function removePantryItem(itemToRemove) {
    setPantryItems((current) =>
      current.filter(
        (item) => normalizeText(item) !== normalizeText(itemToRemove)
      )
    );
  }

  function addRecipe(event) {
    event.preventDefault();

    const name = newRecipeName.trim();
    const ingredients = newRecipeIngredients
      .split(/\n|,/)
      .map((item) => item.trim())
      .filter(Boolean);

    if (!name || ingredients.length === 0) return;

    const recipe = {
      id: crypto.randomUUID(),
      name,
      category: newRecipeCategory.trim() || "כללי",
      ingredients,
      notes: newRecipeNotes.trim(),
    };

    setRecipes((current) => [recipe, ...current]);

    setNewRecipeName("");
    setNewRecipeCategory("");
    setNewRecipeIngredients("");
    setNewRecipeNotes("");
  }

  function deleteRecipe(recipeId) {
    setRecipes((current) => current.filter((recipe) => recipe.id !== recipeId));
  }

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-slate-500">
                <ChefHat size={22} />
                <span>Meal Picker</span>
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                מה אפשר להכין ממה שיש בבית?
              </h1>
              <p className="mt-2 max-w-2xl text-slate-600">
                תכניס מוצרים שיש לך, והאפליקציה תציע רק ארוחות שאתה הגדרת ואוכל באמת.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-100 px-4 py-3 text-center">
              <div className="text-2xl font-bold">{pantryItems.length}</div>
              <div className="text-sm text-slate-500">מוצרים בבית</div>
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <section className="space-y-6">
            <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
              <h2 className="mb-4 text-xl font-bold">המוצרים שיש לי</h2>

              <form onSubmit={addPantryItem} className="flex gap-2">
                <input
                  value={newItem}
                  onChange={(event) => setNewItem(event.target.value)}
                  placeholder="לדוגמה: נודלס"
                  className="min-w-0 flex-1 rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-900"
                />
                <button className="rounded-2xl bg-slate-900 px-4 py-3 text-white hover:bg-slate-700">
                  <Plus size={20} />
                </button>
              </form>

              <div className="mt-4 flex flex-wrap gap-2">
                {pantryItems.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    עדיין לא הוספת מוצרים.
                  </p>
                ) : (
                  pantryItems.map((item) => (
                    <button
                      key={item}
                      onClick={() => removePantryItem(item)}
                      className="group rounded-full bg-slate-100 px-3 py-2 text-sm hover:bg-red-50 hover:text-red-700"
                      title="לחץ כדי למחוק"
                    >
                      {item}
                      <span className="mr-2 opacity-40 group-hover:opacity-100">
                        ×
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
              <h2 className="mb-4 text-xl font-bold">הוסף ארוחה שאני אוכל</h2>

              <form onSubmit={addRecipe} className="space-y-3">
                <input
                  value={newRecipeName}
                  onChange={(event) => setNewRecipeName(event.target.value)}
                  placeholder="שם הארוחה"
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-900"
                />

                <input
                  value={newRecipeCategory}
                  onChange={(event) => setNewRecipeCategory(event.target.value)}
                  placeholder="קטגוריה, למשל מרק / פסטה / חטיף"
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-900"
                />

                <textarea
                  value={newRecipeIngredients}
                  onChange={(event) =>
                    setNewRecipeIngredients(event.target.value)
                  }
                  placeholder={"מצרכים — כל שורה מצרך אחד\nלדוגמה:\nנודלס\nסויה\nצ'ילי"}
                  rows={6}
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-900"
                />

                <textarea
                  value={newRecipeNotes}
                  onChange={(event) => setNewRecipeNotes(event.target.value)}
                  placeholder="הערות, אופציונלי"
                  rows={3}
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-900"
                />

                <button className="w-full rounded-2xl bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-700">
                  הוסף מתכון
                </button>
              </form>
            </div>
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold">הצעות לפי מה שיש לך</h2>
                <p className="text-sm text-slate-500">
                  הכי מתאים מופיע ראשון.
                </p>
              </div>

              <div className="relative">
                <Search
                  size={18}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="חיפוש ארוחה / מצרך"
                  className="w-full rounded-2xl border border-slate-300 py-3 pr-10 pl-4 outline-none focus:border-slate-900 sm:w-72"
                />
              </div>
            </div>

            <div className="grid gap-4">
              {matchedRecipes.length === 0 ? (
                <div className="rounded-2xl bg-slate-50 p-6 text-center text-slate-500">
                  לא נמצאו מתכונים.
                </div>
              ) : (
                matchedRecipes.map((recipe) => (
                  <article
                    key={recipe.id}
                    className="rounded-3xl border border-slate-200 p-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="mb-2 flex items-center gap-2">
                          {recipe.canMake && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
                              <Sparkles size={15} />
                              אפשר להכין עכשיו
                            </span>
                          )}

                          {!recipe.canMake && (
                            <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-700">
                              חסרים {recipe.missing.length} מצרכים
                            </span>
                          )}

                          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
                            {recipe.category}
                          </span>
                        </div>

                        <h3 className="text-2xl font-bold">{recipe.name}</h3>
                        {recipe.notes && (
                          <p className="mt-1 text-slate-600">{recipe.notes}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-left">
                          <div className="text-2xl font-bold">
                            {recipe.percentage}%
                          </div>
                          <div className="text-sm text-slate-500">התאמה</div>
                        </div>

                        <button
                          onClick={() => deleteRecipe(recipe.id)}
                          className="rounded-2xl p-3 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          title="מחק מתכון"
                        >
                          <Trash2 size={19} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-slate-900"
                        style={{ width: `${recipe.percentage}%` }}
                      />
                    </div>

                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      <div className="rounded-2xl bg-green-50 p-4">
                        <h4 className="mb-2 font-bold text-green-800">
                          יש לך
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {recipe.owned.length === 0 ? (
                            <span className="text-sm text-green-700">
                              אין אף מצרך מהרשימה
                            </span>
                          ) : (
                            recipe.owned.map((item) => (
                              <span
                                key={item}
                                className="rounded-full bg-white px-3 py-1 text-sm text-green-800"
                              >
                                {item}
                              </span>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="rounded-2xl bg-red-50 p-4">
                        <h4 className="mb-2 font-bold text-red-800">חסר</h4>
                        <div className="flex flex-wrap gap-2">
                          {recipe.missing.length === 0 ? (
                            <span className="text-sm text-red-700">
                              לא חסר כלום
                            </span>
                          ) : (
                            recipe.missing.map((item) => (
                              <span
                                key={item}
                                className="rounded-full bg-white px-3 py-1 text-sm text-red-800"
                              >
                                {item}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
