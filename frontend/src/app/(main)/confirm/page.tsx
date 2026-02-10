//frontend/src/app/(main)/confirm/page.tsx
//購入前確認（confirm）を表示するためのページ
"use client";

import { useRouter } from "next/navigation";

import AppFrame from "@/components/ui/AppFrame";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import BottomTab from "@/components/ui/BottomTab";
import PrimaryButton from "@/components/ui/PrimaryButton";
import OutlineButton from "@/components/ui/OutlineButton";

/**
 * ConfirmPage（購入前確認画面）
 *
 * このファイルの役割：
 * - キープ画面の上に「モーダルっぽく」表示される確認画面
 * - 実際のAPI呼び出しや削除処理は、あとで接続する（今はUIだけ）
 *
 * encourage/page.tsx をコピーして作っているので、
 * 構造は encourage とほぼ同じです。
 */
export default function ConfirmPage() {
  const router = useRouter();

  // TODO: 本接続では Keep画面から渡された商品情報を表示する
  const product = {
    name: "ワイヤレスイヤホン Bluetooth 5.0",
    priceYen: 5980,
  };

  return (
    <AppFrame>
      <div className="flex h-full flex-col">
        {/* モーダル風なので、ヘッダーはキープ画面と同じ */}
        <PageHeader title="キープ商品" />

        <main className="flex-1 px-4 py-4">
          {/* 背景を暗くして、モーダルっぽく見せる */}
          <div className="flex h-full items-end rounded-2xl bg-black/10 p-3">
            <Card className="w-full border border-purple-200">
              <div className="space-y-3 text-center">
                <div className="text-sm font-semibold text-slate-900">購入しますか？</div>

                <div className="text-xs text-gray-600">
                  今、本当に必要ですか？
                  <br />
                  あとで後悔しませんか？
                </div>

                {/* 商品情報（MVPは「商品名 + 価格」だけ。画像は逆効果になりやすいので入れない） */}
                <div className="rounded-xl bg-slate-50 px-3 py-2 text-left">
                  <div className="text-xs font-medium text-slate-800 line-clamp-2">
                    {product.name}
                  </div>
                  <div className="mt-1 text-right text-sm font-semibold text-slate-900">
                    ¥{product.priceYen.toLocaleString()}
                  </div>
                </div>

                {/* 
                  TODO（あとで実装する処理）：
                  【はい】を押したとき
                  1) redirected API を呼ぶ
                     POST /api/v1/keeps/{id}/redirected
                  2) 楽天の商品ページへ遷移する
                */}
                <PrimaryButton
                  onClick={() => {
                    // 今はUI確認用。あとで本処理に置き換える
                    alert("TODO：楽天へ遷移する処理をここに入れる");
                  }}
                >
                  はい
                </PrimaryButton>

                {/*
                  TODO（あとで実装する処理）：
                  【いいえ】を押したとき
                  1) 購入をやめる（削除扱い）
                  2) encourage 画面へ遷移する
                */}
                <OutlineButton onClick={() => router.push("/encourage")}>いいえ</OutlineButton>
              </div>
            </Card>
          </div>
        </main>

        <BottomTab />
      </div>
    </AppFrame>
  );
}
