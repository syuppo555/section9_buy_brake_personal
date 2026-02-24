// frontend/src/features/discovery/utils.ts
// discovery表示専用のユーティリティ（UI表示前の軽い整形用）
// 将来：rakuten / amazon / yahoo などプロバイダ追加を前提に、入口を分けている

/**
 * Discovery で扱うプロバイダ
 * - 型の不一致を避けるため、未知のsourceは "unknown" として扱う
 */
export type DiscoverySource = "rakuten" | "amazon" | "yahoo" | "unknown";

/**
 * 文字列からプロバイダを正規化する
 * - APIが string で返しても安全に扱える
 */
export function normalizeDiscoverySource(source: string): DiscoverySource {
  switch (source) {
    case "rakuten":
      return "rakuten";
    case "amazon":
      return "amazon";
    case "yahoo":
      return "yahoo";
    default:
      return "unknown";
  }
}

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
 * 画像URLをプロバイダごとに「表示用」に調整する入口
 * - 現時点では楽天のみ高画質化
 * - amazon/yahoo は将来実装（今は壊さないため素通し）
 */
export function formatImageUrlForDisplay(url: string, source: string): string {
  const normalized: DiscoverySource = normalizeDiscoverySource(source);

  switch (normalized) {
    case "rakuten":
      return upgradeRakutenImageUrl(url, 1000);
    case "amazon":
    case "yahoo":
    case "unknown":
    default:
      return url;
  }
}

/**
 * description を「安全なテキスト」にして読みやすく整形する入口
 * - dangerouslySetInnerHTML は使わない前提
 * - 今は楽天だけ整形（他は素通しで壊さない）
 */
export function formatDescription(raw: string | null, source: string): string | null {
  if (raw === null) return null;

  const normalized: DiscoverySource = normalizeDiscoverySource(source);

  switch (normalized) {
    case "rakuten":
      return formatRakutenDescription(raw);
    case "amazon":
      // TODO: AmazonはHTML/箇条書き構造が多い想定。将来ここで専用整形を実装する
      return formatGenericSafeText(raw);
    case "yahoo":
      // TODO: Yahooは改行多め/HTML混在の可能性。将来ここで専用整形を実装する
      return formatGenericSafeText(raw);
    case "unknown":
    default:
      return formatGenericSafeText(raw);
  }
}

/**
 * 共通：HTMLを表示しない（タグは除去）+ <br> は改行にする
 * - プロバイダ専用整形が無い場合でも安全に表示できる
 */
function formatGenericSafeText(raw: string): string | null {
  let text: string = raw.trim();

  // <br> を改行に
  text = text.replace(/<\s*br\s*\/?\s*>/gi, "\n");

  // タグを削除
  text = text.replace(/<[^>]*>/g, "");

  // HTMLエンティティを最低限だけ戻す
  text = text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  // 連続スペースを抑える（改行は残す）
  text = text.replace(/[ \u3000]{2,}/g, " ");

  // 行整理（空行は減らす）
  const lines: string[] = text
    .split("\n")
    .map((line: string) => line.trim())
    .filter((line: string) => line.length > 0);

  const normalized: string = lines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (normalized.length === 0) return null;

  return normalized;
}

/**
 * 楽天向け：記号区切りテキストを「見出し単位」で読みやすくする
 * - 原材料/成分は箇条書き化しない（スクロールが長くなるため）
 * - 大まかなタイトル（【...】）単位で改行
 * - ●◇○※ の前で改行（文章の区切りが分かる）
 */
function formatRakutenDescription(raw: string): string | null {
  // まずは安全なテキスト化
  const safe: string | null = formatGenericSafeText(raw);
  if (safe === null) return null;

  let text: string = safe;

  // パンくずっぽい先頭（お店TOP＞...）がある場合は、最初の「【」から後ろだけ残す
  // ※「【」が無い文章は削らない（壊さない）
  const firstBracketIndex: number = text.indexOf("【");
  if (firstBracketIndex > 0 && text.startsWith("お店TOP")) {
    text = text.slice(firstBracketIndex);
  }

  // 見出しを段落化：見出し前で改行、見出し後も改行
  // 例: "...【使用方法】..." → "\n【使用方法】\n..."
  text = text.replace(/【/g, "\n【");
  text = text.replace(/】/g, "】\n");

  // 箇条書き記号の前で改行（● ◇ ○ ※）
  // ※「・」は改行しない（原材料/成分を縦長にしない）
  text = text.replace(/([●◇○※])/g, "\n$1");

  // 「＜...＞」の前で改行（つめかえ方等）
  text = text.replace(/＜/g, "\n＜");

  // もう一度、行整理（空行を減らす）
  const lines: string[] = text
    .split("\n")
    .map((line: string) => line.trim())
    .filter((line: string) => line.length > 0);

  const normalized: string = lines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (normalized.length === 0) return null;

  return normalized;
}
