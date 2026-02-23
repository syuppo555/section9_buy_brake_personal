// frontend/src/features/discovery/utils.ts
// discovery表示専用のユーティリティ（UI表示前の軽い整形用）

/**
 * 楽天の画像URLに付いている `_ex=128x128` のようなサイズ指定を置換する
 * - 置換できない場合は元のURLをそのまま返す（壊さない）
 */
export function upgradeRakutenImageUrl(url: string, sizePx: number = 1000): string {
  // `_ex=数字x数字` を `_ex=1000x1000` に置換
  const replaced: string = url.replace(/_ex=\d+x\d+/g, `_ex=${sizePx}x${sizePx}`);
  return replaced;
}

/**
 * description（楽天 itemCaption）を「安全なテキスト」にして読みやすく整形する
 * - HTMLっぽいものが混ざっても危険な表示はしない（タグは除去）
 * - 改行を整える（空行が多すぎるのを抑える）
 */
export function formatProductDescription(raw: string | null): string | null {
  if (raw === null) return null;

  // 1) <br> 系を改行にする（大小文字・スペース・/ありなし対応）
  const withNewlines: string = raw.replace(/<\s*br\s*\/?\s*>/gi, "\n");

  // 2) それ以外のタグは全部消す（表示はテキストのみ）
  const withoutTags: string = withNewlines.replace(/<[^>]*>/g, "");

  // 3) よくあるHTMLエンティティを最低限だけ戻す
  const decoded: string = withoutTags
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  // 4) 行ごとに前後の空白を削ってから結合
  const lines: string[] = decoded.split("\n").map((line: string) => line.trim());
  const joined: string = lines.join("\n");

  // 5) 3行以上の連続改行を最大2行までにする
  const normalized: string = joined.replace(/\n{3,}/g, "\n\n").trim();

  if (normalized.length === 0) return null;
  return normalized;
}
