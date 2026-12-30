#!/usr/bin/env bash
# Page-level access to the owned books in library/ (local only, gitignored).
#   scripts/library.sh build               extract library/pdf/*.pdf to text
#   scripts/library.sh find REGEX [BOOK]   list matches as book:pdf-page: line
#   scripts/library.sh page BOOK FROM [TO] print whole pages
set -euo pipefail
cd "$(dirname "$0")/../library"
case "${1:-}" in
build)
	mkdir -p txt
	for f in pdf/*.pdf; do
		b=$(basename "$f" .pdf)
		pdftotext -layout "$f" "txt/$b.txt"
		echo "[+] $b"
	done ;;
find)
	# pdftotext separates pages with a form feed, so counting them gives the page
	for f in txt/${3:-*}.txt; do
		RE="${2:?regex}" awk -v b="$(basename "$f" .txt)" '
			{ p += gsub(/\f/, "") }
			tolower($0) ~ tolower(ENVIRON["RE"]) { sub(/^ +/, ""); print b ":" p+1 ": " $0 }' "$f"
	done ;;
page) pdftotext -layout -f "${3:?page}" -l "${4:-$3}" "pdf/${2:?book}.pdf" - ;;
*) sed -n '2,5p' "../scripts/library.sh"; exit 1 ;;
esac
