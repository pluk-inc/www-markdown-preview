#!/bin/sh
# Installs Markdown Preview for Linux (beta), or updates it:
#   curl -f https://markdownpreview.app/install.sh | sh
# It downloads the newest archive from GitHub and puts it in ~/.local, so it
# needs no password. To remove the app again:
#   curl -f https://markdownpreview.app/install.sh | sh -s -- --uninstall
set -eu

releases="https://github.com/pluk-inc/markdown-preview/releases"
api="https://api.github.com/repos/pluk-inc/markdown-preview/releases?per_page=30"
app="$HOME/.local/markdown-preview"
command="$HOME/.local/bin/markdown-preview"
data="${XDG_DATA_HOME:-$HOME/.local/share}"
entry="$data/applications/markdown-preview.desktop"
icon="$data/icons/hicolor/256x256/apps/markdown-preview.png"

fail() {
    echo "$1" >&2
    echo "All packages: $releases?q=Linux&expanded=true" >&2
    exit 1
}

refresh() {
    if command -v update-desktop-database >/dev/null 2>&1; then
        update-desktop-database "$data/applications" >/dev/null 2>&1 || true
    fi
}

uninstall() {
    [ ! -L "$command" ] || rm -f "$command"
    rm -rf "$app"
    rm -f "$entry" "$icon"
    refresh
    echo "Markdown Preview is removed. Its settings stay in ~/.config/markdown-preview."
}

install_app() {
    machine="$(uname -m)"
    case "$machine" in
        x86_64) ;;
        aarch64 | arm64) machine=aarch64 ;;
        *) fail "There is no package for the processor $machine yet." ;;
    esac
    glibc="$(getconf GNU_LIBC_VERSION 2>/dev/null | sed -n 's/^glibc 2\.\([0-9]*\).*/\1/p')" || true
    [ -n "$glibc" ] || fail "The app needs glibc, and this system does not have it."
    [ "$glibc" -ge 38 ] || fail "This system is too old for the app: it has glibc 2.$glibc, and the app needs 2.38. With snap, the snap package works here."
    if command -v pacman >/dev/null 2>&1 && pacman -Qq markdown-preview >/dev/null 2>&1; then
        fail "Markdown Preview is already installed with pacman. To use this script, remove that one first: sudo pacman -R markdown-preview"
    fi
    if command -v snap >/dev/null 2>&1 && snap list markdown-preview >/dev/null 2>&1; then
        fail "Markdown Preview is already installed as a snap. To use this script, remove that one first: sudo snap remove markdown-preview"
    fi

    list="$(curl -fsSL "$api")" || fail "GitHub did not answer. Try again in a few minutes."
    url="$(printf '%s' "$list" | grep -o "https://[^\"]*/download/linux-v[^\"]*linux-$machine\.tar\.gz" | head -n 1)" ||
        true
    [ -n "$url" ] || fail "The newest release has no package for this system."

    mkdir -p "$HOME/.local/bin" "$(dirname "$entry")" "$(dirname "$icon")"
    # Beside the app, so that the last step is a rename and an old version
    # stays until the new one is complete.
    folder="$(mktemp -d "$HOME/.local/markdown-preview.XXXXXX")"
    trap 'rm -rf "$folder"' EXIT
    echo "Downloading ${url##*/}"
    curl -fL --progress-bar -o "$folder/app.tar.gz" "$url" || fail "The download failed."
    tar -xzf "$folder/app.tar.gz" -C "$folder" || fail "The download is not complete."
    [ -x "$folder/markdown-preview/bin/markdown-preview" ] || fail "The download is not complete."

    [ ! -e "$app" ] || mv "$app" "$folder/old"
    mv "$folder/markdown-preview" "$app"
    ln -sf "$app/bin/markdown-preview" "$command"
    cp "$app/share/icons/hicolor/256x256/apps/markdown-preview.png" "$icon"
    sed -e "s|^Exec=.*|Exec=\"$app/bin/markdown-preview\" %F|" -e "s|^Icon=.*|Icon=$icon|" \
        "$app/share/applications/markdown-preview.desktop" > "$entry"
    refresh

    echo "Markdown Preview is installed. Open it from your apps, or run: markdown-preview file.md"
    case ":$PATH:" in
        *":$HOME/.local/bin:"*) ;;
        *) echo "To run it in a terminal, add ~/.local/bin to your PATH, or use $command" ;;
    esac

    if command -v pacman >/dev/null 2>&1; then
        package="$(printf '%s' "$list" | grep -o "${url%/*}/[^\"]*-$machine\.pkg\.tar\.zst" | head -n 1)" || true
        if [ -n "$package" ]; then
            echo
            echo "This copy brings its own Qt. The pacman package is smaller and uses the Qt of your system. To change to it:"
            echo "  curl -f https://markdownpreview.app/install.sh | sh -s -- --uninstall"
            echo "  curl -fLO $package"
            echo "  sudo pacman -U ./${package##*/}"
        fi
    fi
}

main() {
    [ "$(uname -s)" = Linux ] ||
        fail "This script is for Linux. The macOS app is at https://markdownpreview.app/download"
    if [ "${1:-}" = --uninstall ]; then uninstall; else install_app; fi
}

# Last, so that a download that stops halfway runs nothing.
main "$@"
