#!/usr/bin/env bash
set -euo pipefail

AIBEAT_VERSION="${AIBEAT_VERSION:-0.7.0}"
RELEASE_BASE="${AIBEAT_RELEASE_BASE:-https://github.com/tophant-ai/aibeat/releases/download}"

INSTALL_DIR="${AIBEAT_INSTALL_DIR:-${XDG_DATA_HOME:-${HOME}/.local/share}/aibeat}"
BIN_DIR="${AIBEAT_BIN_DIR:-${HOME}/.local/bin}"
CACHE_DIR="${AIBEAT_CACHE_DIR:-${XDG_CACHE_HOME:-${HOME}/.cache}/aibeat}"
RUNTIME_ONLY=0

usage() {
  cat <<'USAGE'
Install pure-Go single-binary AI Beat tools (promptbeat & agentbeat).

Usage: bash install.sh [options]

  --version VERSION    AI Beat release version (default: 0.7.0)
  --install-dir DIR    Installed binaries directory (default: ~/.local/share/aibeat)
  --bin-dir DIR        Command entry point directory (default: ~/.local/bin)
  --cache-dir DIR      Download cache directory (default: ~/.cache/aibeat)
  --runtime-only       Deprecated no-op (v0.7+ requires no external Node.js runtime)
  -h, --help           Show this help
USAGE
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --version) AIBEAT_VERSION="${2:?--version requires a value}"; shift 2 ;;
    --install-dir) INSTALL_DIR="${2:?--install-dir requires a value}"; shift 2 ;;
    --bin-dir) BIN_DIR="${2:?--bin-dir requires a value}"; shift 2 ;;
    --cache-dir) CACHE_DIR="${2:?--cache-dir requires a value}"; shift 2 ;;
    --runtime-only) RUNTIME_ONLY=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) printf 'Unknown option: %s\n' "$1" >&2; usage >&2; exit 2 ;;
  esac
done

if [[ "$RUNTIME_ONLY" == "1" ]]; then
  printf 'Notice: AI Beat v0.7+ ships as pure native Go binaries; no Node.js or external runtime is required.\n'
  exit 0
fi

for command in curl; do
  command -v "$command" >/dev/null 2>&1 || {
    printf 'Required command not found: %s\n' "$command" >&2
    exit 1
  }
done

OS="${AIBEAT_INSTALL_OS:-$(uname -s)}"
ARCH="${AIBEAT_INSTALL_ARCH:-$(uname -m)}"
OS="$(printf '%s' "$OS" | tr '[:upper:]' '[:lower:]')"
case "$OS-$ARCH" in
  linux-x86_64|linux-amd64)
    PLATFORM="linux-x64"
    ;;
  darwin-arm64|darwin-aarch64)
    PLATFORM="darwin-arm64"
    ;;
  darwin-x86_64|darwin-amd64)
    PLATFORM="darwin-x64"
    ;;
  *)
    printf 'Unsupported platform: %s-%s. Use install.ps1 on Windows.\n' "$OS" "$ARCH" >&2
    exit 1
    ;;
esac

sha256_file() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$1" | awk '{print $1}'
  else
    shasum -a 256 "$1" | awk '{print $1}'
  fi
}

verify_digest() {
  local file="$1" expected="$2" actual
  actual="$(sha256_file "$file")"
  if [[ "$actual" != "$expected" ]]; then
    printf 'SHA-256 verification failed for %s\nexpected: %s\nactual:   %s\n' \
      "$file" "$expected" "$actual" >&2
    return 1
  fi
}

download() {
  local url="$1" output="$2"
  mkdir -p "$(dirname "$output")"
  curl --fail --location --retry 3 --output "$output" "$url"
}

read_engine_checksum() {
  awk 'match($0, /[0-9a-fA-F]{64}/) { print tolower(substr($0, RSTART, RLENGTH)); exit }' "$1"
}

ENGINE_DIR="$INSTALL_DIR/versions/$AIBEAT_VERSION/$PLATFORM"
mkdir -p "$ENGINE_DIR" "$BIN_DIR" "$CACHE_DIR"

install_product() {
  local product="$1"
  local asset="${product}-${AIBEAT_VERSION}-${PLATFORM}"
  local asset_url="$RELEASE_BASE/v${AIBEAT_VERSION}/$asset"
  local engine="$ENGINE_DIR/$product"
  local checksum="$ENGINE_DIR/$asset.sha256"
  local expected=""

  if [[ -x "$engine" && -f "$checksum" ]]; then
    expected="$(read_engine_checksum "$checksum")"
    if [[ ! "$expected" =~ ^[0-9a-f]{64}$ ]] ||
      [[ "$(sha256_file "$engine")" != "$expected" ]]; then
      expected=""
    fi
  fi

  if [[ -z "$expected" ]]; then
    download "$asset_url.sha256" "$checksum.tmp-$$"
    expected="$(read_engine_checksum "$checksum.tmp-$$")"
    [[ "$expected" =~ ^[0-9a-f]{64}$ ]] || {
      printf 'Invalid SHA-256 file for %s\n' "$asset" >&2
      exit 1
    }
    download "$asset_url" "$engine.tmp-$$"
    verify_digest "$engine.tmp-$$" "$expected"
    chmod 0755 "$engine.tmp-$$"
    mv "$engine.tmp-$$" "$engine"
    mv "$checksum.tmp-$$" "$checksum"
  else
    printf 'Reusing %s %s from %s\n' "$product" "$AIBEAT_VERSION" "$engine"
  fi

  cp "$engine" "$BIN_DIR/$product.tmp-$$"
  chmod 0755 "$BIN_DIR/$product.tmp-$$"
  mv "$BIN_DIR/$product.tmp-$$" "$BIN_DIR/$product"
}

install_product promptbeat
install_product agentbeat

printf 'AI Beat %s installed (pure native Go): %s, %s\n' "$AIBEAT_VERSION" "$BIN_DIR/promptbeat" "$BIN_DIR/agentbeat"
case ":$PATH:" in
  *":$BIN_DIR:"*) ;;
  *) printf 'Add %s to PATH to run promptbeat and agentbeat.\n' "$BIN_DIR" ;;
esac
