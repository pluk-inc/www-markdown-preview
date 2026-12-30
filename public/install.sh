#!/bin/sh
# Installs Markdown Preview for Linux (beta), or updates it:
#   curl -f https://markdownpreview.app/install.sh | sh
# It downloads the newest package from GitHub: the Arch package where there is
# pacman, and the snap elsewhere.
set -eu

releases="https://github.com/pluk-inc/markdown-preview/releases"
api="https://api.github.com/repos/pluk-inc/markdown-preview/releases?per_page=30"

fail() {
    echo "$1" >&2
    echo "All packages: $releases?q=Linux&expanded=true" >&2
    exit 1
}

as_root() {
    if [ "$(id -u)" = 0 ]; then "$@"; else sudo "$@"; fi
}

main() {
    [ "$(uname -s)" = Linux ] ||
        fail "This script is for Linux. The macOS app is at https://markdownpreview.app/download"

    machine="$(uname -m)"
    if command -v pacman >/dev/null 2>&1 && [ "$machine" = x86_64 ]; then
        kind=arch file='x86_64\.pkg\.tar\.zst'
    elif command -v snap >/dev/null 2>&1; then
        case "$machine" in
            x86_64) kind=snap file='amd64\.snap' ;;
            aarch64 | arm64) kind=snap file='arm64\.snap' ;;
            *) fail "There is no package for the processor $machine yet." ;;
        esac
    else
        fail "There is a package for Arch (x86_64) and a snap for other distributions, and this system has neither pacman nor snap."
    fi

    list="$(curl -fsSL "$api")" || fail "GitHub did not answer. Try again in a few minutes."
    url="$(printf '%s' "$list" | grep -o "https://[^\"]*/download/linux-v[^\"]*$file" | head -n 1)" ||
        true
    [ -n "$url" ] || fail "The newest release has no package for this system."

    folder="$(mktemp -d)"
    trap 'rm -rf "$folder"' EXIT
    package="$folder/${url##*/}"
    echo "Downloading ${url##*/}"
    curl -fL --progress-bar -o "$package" "$url" || fail "The download failed."

    echo "Installing it for the whole system, which can ask for your password"
    if [ "$kind" = arch ]; then
        chmod 755 "$folder"
        as_root pacman -U --noconfirm "$package"
    else
        # A snap that does not come from the snap store needs --dangerous.
        as_root snap install --dangerous "$package"
    fi
    echo "Markdown Preview is installed. Open it from your apps, or run: markdown-preview file.md"
}

# Last, so that a download that stops halfway runs nothing.
main
