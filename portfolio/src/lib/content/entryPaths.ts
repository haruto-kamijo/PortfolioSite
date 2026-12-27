// src/lib/content/entryPaths.ts
//
// 登録スクリプト（scripts/content.ts の pending）が、GitHub のリポジトリから登録ファイルのあるフォルダを探すための部品。
//
// REST の git/trees?recursive=1 は、ファイルの多いリポジトリ（playground）では一覧を途中で切って返し、
// 切れた先の登録ファイルが見つからない。登録ファイルの置き場所は <分類>/<名前>/ と決まっているので、
// GraphQL でその深さまでのフォルダだけを読む（PoC の中の大量のファイルは読まない）。

/** owner・name のリポジトリの、直下から 2 階層のフォルダの中身を読む GraphQL の問い合わせ */
export const ENTRY_TREE_QUERY = `
query($owner: String!, $name: String!) {
  repository(owner: $owner, name: $name) {
    object(expression: "HEAD:") {
      ... on Tree { entries { name type object {
        ... on Tree { entries { name type object {
          ... on Tree { entries { name type } }
        } } }
      } } }
    }
  }
}`;

type TreeEntry = { name: string; type: string; object?: { entries?: TreeEntry[] } | null };

/** ENTRY_TREE_QUERY の応答から、<分類>/<名前>/<fileName> があるフォルダ（<分類>/<名前>）を返す */
export const findEntryDirs = (response: unknown, fileName: string): string[] => {
    const root = (response as { data?: { repository?: { object?: { entries?: TreeEntry[] } | null } | null } } | null)?.data
        ?.repository?.object?.entries;
    // 読めなかったのに「登録ファイルは無い」と見せないよう、空の配列にはしない
    if (!Array.isArray(root)) throw new Error("リポジトリの一覧を読めませんでした");

    return root.flatMap((group) =>
        (group.object?.entries ?? [])
            .filter((dir) => dir.object?.entries?.some((file) => file.type === "blob" && file.name === fileName))
            .map((dir) => `${group.name}/${dir.name}`)
    );
};
