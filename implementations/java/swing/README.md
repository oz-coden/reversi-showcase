# Reversi · Java Swing

JDK 25 と Bash を使います。リポジトリ全体を取得し、このディレクトリで実行してください。
Use JDK 25 and Bash on Linux or macOS. From this directory in a full checkout, run:

```bash
bash build.sh
java -jar JavaSimpleReversi.jar
```

ビルド時に JAR を使ってルールと Swing のテストを行います。画面のない Linux でウィンドウ起動まで確認する場合は `xvfb-run -a bash build.sh` を使います。

The build runs game and Swing tests against the JAR using the repository's shared fixtures. On headless Linux, use `xvfb-run -a bash build.sh` to include the window test. Only the JAR and Java runtime are needed to play on a desktop.

[実装一覧 / Compare implementations](../../../README.md) · [MIT](LICENSE)
