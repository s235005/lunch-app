"use client";

import { useMemo } from "react";

type ShopGachaItem = {
  id: number;
  name: string;
  category: string;
  rating: number;
  memo: string | null;
};

type ShopGachaProps = {
  shops: ShopGachaItem[];
};

export default function ShopGacha({ shops }: ShopGachaProps) {
  const count = shops.length;
  const buttonText = useMemo(
    () => (count === 0 ? "登録がありません" : "今日どこ行く？"),
    [count]
  );

  const handleClick = () => {
    if (shops.length === 0) {
      window.alert("まだお店が登録されていません。");
      return;
    }
    const pick = shops[Math.floor(Math.random() * shops.length)];
    const memo = pick.memo ? `\nメモ: ${pick.memo}` : "";
    window.alert(`${pick.name}（${pick.category}）\n満足度: ${"⭐".repeat(pick.rating)}${memo}`);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
      aria-label="今日どこ行く？ガチャ"
    >
      {buttonText}
    </button>
  );
}
