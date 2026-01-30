import { PrismaClient } from "@prisma/client";
import { revalidatePath } from "next/cache";
import ShopGacha from "./shop-gacha";

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

const prisma = globalThis.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.prisma = prisma;
}

async function createShop(formData: FormData) {
  "use server";

  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const ratingValue = Number(formData.get("rating") ?? 3);
  const memo = String(formData.get("memo") ?? "").trim();

  if (!name || !category) {
    return;
  }

  const rating = Number.isNaN(ratingValue)
    ? 3
    : Math.min(5, Math.max(1, ratingValue));

  await prisma.shop.create({
    data: {
      name,
      category,
      rating,
      memo: memo.length > 0 ? memo : null,
    },
  });

  revalidatePath("/");
}

async function deleteShop(formData: FormData) {
  "use server";

  const id = Number(formData.get("id"));

  if (Number.isNaN(id)) {
    return;
  }

  await prisma.shop.delete({
    where: { id },
  });

  revalidatePath("/");
}

export default async function Home() {
  const shops = await prisma.shop.findMany({
    orderBy: { rating: "desc" },
  });

  return (
    <div className="min-h-screen bg-orange-50">
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pb-16 pt-10 sm:px-6">
        <header className="space-y-2 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-orange-400">
            Lunch Log
          </p>
          <h1 className="text-3xl font-semibold text-zinc-900 sm:text-4xl">
            今日のランチを決めよう
          </h1>
          <p className="text-sm text-zinc-600">
            お店を登録して、満足度順にリスト化。ガチャで今日の行き先を即決！
          </p>
        </header>

        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-orange-100">
          <h2 className="text-base font-semibold text-zinc-900">お店を追加</h2>
          <form action={createShop} className="mt-4 grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-medium text-zinc-700">
                店名
                <input
                  name="name"
                  required
                  className="h-11 rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
                  placeholder="例：麺屋とまと"
                />
              </label>
              <label className="grid gap-2 text-sm font-medium text-zinc-700">
                ジャンル
                <input
                  name="category"
                  required
                  className="h-11 rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
                  placeholder="例：ラーメン"
                />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="grid gap-2 text-sm font-medium text-zinc-700">
                満足度
                <select
                  name="rating"
                  defaultValue="3"
                  className="h-11 rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
                >
                  <option value="5">5 - 最高</option>
                  <option value="4">4 - 良い</option>
                  <option value="3">3 - 普通</option>
                  <option value="2">2 - いまいち</option>
                  <option value="1">1 - もう少し</option>
                </select>
              </label>
              <label className="grid gap-2 text-sm font-medium text-zinc-700 sm:col-span-2">
                メモ（おすすめ・特徴）
                <input
                  name="memo"
                  className="h-11 rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
                  placeholder="例：限定つけ麺が人気"
                />
              </label>
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
            >
              登録する
            </button>
          </form>
        </section>

        <ShopGacha
          shops={shops.map((shop) => ({
            id: shop.id,
            name: shop.name,
            category: shop.category,
            rating: shop.rating,
            memo: shop.memo,
          }))}
        />

        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-orange-100">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-900">登録済みリスト</h2>
            <span className="text-xs text-zinc-500">{shops.length} 件</span>
          </div>

          {shops.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-500">
              まだお店がありません。上のフォームから登録してください。
            </p>
          ) : (
            <ul className="mt-4 grid gap-4">
              {shops.map((shop) => (
                <li
                  key={shop.id}
                  className="rounded-2xl border border-zinc-100 bg-orange-50/40 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-semibold text-zinc-900">
                        {shop.name}
                      </p>
                      <p className="text-sm text-zinc-500">{shop.category}</p>
                      <p className="mt-2 text-sm text-orange-500">
                        {"⭐".repeat(shop.rating)}
                      </p>
                      {shop.memo && (
                        <p className="mt-2 text-sm text-zinc-600">
                          {shop.memo}
                        </p>
                      )}
                    </div>
                    <form action={deleteShop}>
                      <input type="hidden" name="id" value={shop.id} />
                      <button
                        type="submit"
                        className="rounded-full border border-orange-200 px-3 py-1 text-xs font-semibold text-orange-600 transition hover:bg-orange-100"
                      >
                        削除
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
