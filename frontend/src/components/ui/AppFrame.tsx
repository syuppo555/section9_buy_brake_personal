// components/ui/AppFrame.tsx
import { ReactNode } from "react";

/**
 * AppFrame
 * アプリ全体を包む「スマホの外枠」コンポーネント
 *
 * ・画面サイズを 393×852 に固定（iPhone想定）
 * ・背景に余白を作り、中央に配置する
 * ・この中に各ページのUIを入れる
 */

export default function AppFrame({ children }: { children: ReactNode }) {
  // children = この枠の中に表示したいUI
  return (
    // 画面全体（PC表示時の背景）
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div
        className="
            relative
            flex flex-col
            h-[956px] w-[440px]      /* スマホサイズ固定 */
            rounded-[32px]          /* 角丸（スマホ感） */
            overflow-y-auto         /* はみ出し防止 */
            bg-gradient-to-b from-purple-100 to-blue-100
            shadow-2xl              /* 本体の影 */
            "
      >
        {children}
      </div>
    </div>
  );
}
