# SEOタグメーカー

**検索結果・SNSのタグを、まとめて作る。**

ウェブ制作者向けの端末内ツール。入力した情報を見ながら、検索・SNS用のHTMLタグを生成できます。

![操作の流れ](flow.svg)

## 使い方

1. [公開デモ](https://unify-bot.github.io/seo-tag-maker/) を開く。またはダウンロードした `index.html` をブラウザで開く。
2. タイトル、説明文、正規URL、SNS用の情報を入力。
3. 表示イメージと入力チェックを確認し、使いたいタグをコピー。

## できること

| 機能 | 内容 |
| --- | --- |
| 検索用タグ | タイトル、説明文、正規URL、robots |
| SNS用タグ | OGP、Xカード、画像URLと説明 |
| 構造化データ | 入力情報に基づく WebPage |
| 確認 | 検索結果・SNSカードの概算表示、入力チェック |
| 出力 | 個別／一括コピー、HTML保存 |

入力・画像は端末内で処理されます。外部画像URLは取得しません。検索順位、実際の検索結果、SNSカードの反映、構造化データの検索機能への採用は保証しません。

## 検証

依存ライブラリは不要です。Node.js 22以上で実行できます。

```sh
node --test test.js
```

合成入力のテスト12件合格。任意のブラウザ検証はChromiumとPython Playwrightを導入した環境で `python browser-smoke.py` を実行します（320 / 390 / 1280px）。

参考：[検索結果のタイトル](https://developers.google.com/search/docs/appearance/title-link)・[説明文](https://developers.google.com/search/docs/appearance/snippet)・[robots](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag)・[OGP仕様](https://ogp.me/)・[構造化データ](https://schema.org/WebPage)

[MITライセンス](LICENSE)
