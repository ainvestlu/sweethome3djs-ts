# bin/lib/tools.sh: pinned build tools, downloaded once into .tools/ (git-ignored) and checked against a hard-coded checksum.
# Sourced by bin/build (bash, set -euo pipefail). Linux x64 only.
#
#   ensure_ant    sets ANT to .tools/apache-ant-1.10.15/bin/ant
#   ensure_jdk17  sets JAVA_HOME to .tools/jdk-17.0.21.1+2 and puts its bin/ first on PATH (the system Java is a JRE only:
#                 no javac, which Ant's <javac> and the JSweet transpiler need)
#   ensure_jsweet_typescript
#                 puts TypeScript 3.7.4 (the tsc version the JSweet 3.2.0-SNAPSHOT transpiler requires) where JSweet looks
#                 for it, <user.home>/.jsweet.v3-node_modules, with build.xml setting user.home to .tools/jsweet-home for
#                 the transpiler: JSweet then finds it and runs no `npm install` (which would write into ~/ from the network)

TOOLS_REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
TOOLS_DIR="$TOOLS_REPO_ROOT/.tools"

# Apache Ant: sha512 published by Apache next to the archive (same URL + .sha512).
ANT_VERSION="1.10.15"
ANT_URL="https://archive.apache.org/dist/ant/binaries/apache-ant-${ANT_VERSION}-bin.tar.gz"
ANT_SHA512="d78427aff207592c024ff1552dc04f7b57065a195c42d398fcffe7a0145e8d00cd46786f5aa52e77ab0fdf81334f065eb8011eecd2b48f7228e97ff4cb20d16c"

# Eclipse Temurin JDK 17 (Linux x64): sha256 published by Adoptium (api.adoptium.net and the release's .sha256.txt).
JDK17_VERSION="17.0.21.1+2"
JDK17_URL="https://github.com/adoptium/temurin17-binaries/releases/download/jdk-17.0.21.1%2B2/OpenJDK17U-jdk_x64_linux_hotspot_17.0.21.1_2.tar.gz"
JDK17_SHA256="0b0ac5eab6db6abaec68c9913bcddb31321e5da411c45073d520d9c125e6f7b4"

# TypeScript for JSweet: sha512 of the npm registry tarball (its "integrity" field, base64, here in hex).
JSWEET_TS_VERSION="3.7.4"
JSWEET_TS_URL="https://registry.npmjs.org/typescript/-/typescript-${JSWEET_TS_VERSION}.tgz"
JSWEET_TS_SHA512="036e71bf95c2b5aacbc17a5c0cd673086bd6d83d52dff6c00ab6ad601c76b1ac7c3de7ec1619589a442270a1efa587e5152f227f8ce77b9cd3e64a49ee9ceebf"
JSWEET_HOME="$TOOLS_DIR/jsweet-home"

# fetch_verified <url> <algo: sha256|sha512> <expected sum> <dest dir> <top dir name inside the archive>
# Downloads the .tar.gz into a fresh temp dir under .tools/, checks it, unpacks it and moves its top dir to <dest dir>.
fetch_verified() {
  local url="$1" algo="$2" expected="$3" dest="$4" top="$5" tmp actual
  mkdir -p "$TOOLS_DIR"
  tmp="$(mktemp -d "$TOOLS_DIR/.download.XXXXXX")"
  echo "tools: downloading $url" >&2
  if ! curl -fsSL --retry 3 -o "$tmp/archive.tar.gz" "$url"; then
    rm -rf "$tmp"
    echo "tools: download failed: $url" >&2
    return 1
  fi
  actual="$("${algo}sum" "$tmp/archive.tar.gz" | cut -d' ' -f1)"
  if [ "$actual" != "$expected" ]; then
    rm -rf "$tmp"
    echo "tools: $algo mismatch for $url" >&2
    echo "tools:   expected $expected" >&2
    echo "tools:   got      $actual" >&2
    return 1
  fi
  mkdir "$tmp/x"
  tar -xzf "$tmp/archive.tar.gz" -C "$tmp/x"
  if [ ! -d "$tmp/x/$top" ]; then
    rm -rf "$tmp"
    echo "tools: $url does not hold $top/" >&2
    return 1
  fi
  rm -rf "$dest"
  mv "$tmp/x/$top" "$dest"
  rm -rf "$tmp"
}

ensure_ant() {
  local home="$TOOLS_DIR/apache-ant-$ANT_VERSION"
  if [ ! -x "$home/bin/ant" ]; then
    fetch_verified "$ANT_URL" sha512 "$ANT_SHA512" "$home" "apache-ant-$ANT_VERSION"
  fi
  ANT="$home/bin/ant"
  export ANT_HOME="$home"
}

ensure_jdk17() {
  local home="$TOOLS_DIR/jdk-$JDK17_VERSION"
  if [ ! -x "$home/bin/javac" ]; then
    fetch_verified "$JDK17_URL" sha256 "$JDK17_SHA256" "$home" "jdk-$JDK17_VERSION"
  fi
  export JAVA_HOME="$home"
  export PATH="$home/bin:$PATH"
}

ensure_jsweet_typescript() {
  local npm_dir="$JSWEET_HOME/.jsweet.v3-node_modules"
  local pkg="$npm_dir/node_modules/typescript"
  if [ ! -f "$pkg/package.json" ] || [ "$(cat "$npm_dir/tsc-version" 2>/dev/null)" != "$JSWEET_TS_VERSION" ]; then
    mkdir -p "$npm_dir/node_modules/.bin"
    fetch_verified "$JSWEET_TS_URL" sha512 "$JSWEET_TS_SHA512" "$pkg" package
    ln -sfn ../typescript/bin/tsc "$npm_dir/node_modules/.bin/tsc"
    ln -sfn ../typescript/bin/tsserver "$npm_dir/node_modules/.bin/tsserver"
    printf '%s' "$JSWEET_TS_VERSION" > "$npm_dir/tsc-version"
  fi
}
