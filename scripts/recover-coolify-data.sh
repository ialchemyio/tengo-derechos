#!/usr/bin/env bash
# Recover tengo-derechos runtime data stranded in anonymous Docker volumes.
#
# Why: the Dockerfile declares VOLUME ["/app/data"] but Coolify had no
# Persistent Storage, so every redeploy got a fresh empty volume. The old files
# are still in the dangling volumes, each holding only what was written while
# it was live. All three files are mergeable:
#   donations.jsonl            union, dedup by Stripe eventId, sorted by ts
#   resource-submissions.jsonl union, dedup identical lines, sorted by ts
#   content-attestations.json  versions: highest per id; attestations: newest
#                              reviewedDate per contentId; history: union
#
# Run as root on the Coolify host (5.78.197.168).
#   ./recover-coolify-data.sh inspect   # read-only report
#   ./recover-coolify-data.sh merge [vol ...]  # merged copy -> /data/tengo-derechos
#                                   (no names = every volume inspect listed)
#
# Never deletes or modifies any volume. Old volumes stay as backups.
set -euo pipefail

VOL_ROOT="${VOL_ROOT:-/var/lib/docker/volumes}"
DEST="${DEST:-/data/tengo-derechos}"
APP_UID="${APP_UID:-1001}"   # nextjs user in the runtime image
FILES="donations.jsonl resource-submissions.jsonl content-attestations.json"

# Volume data dirs that contain at least one of our files.
volumes() {
  for vdir in "$VOL_ROOT"/*/; do
    for f in $FILES; do
      if [ -f "$vdir/_data/$f" ]; then echo "${vdir%/}/_data"; break; fi
    done
  done
}

run_py() {
  if command -v python3 >/dev/null; then
    python3 - "$@"
  else
    docker run --rm -i -v "$VOL_ROOT":"$VOL_ROOT":ro -v "$(dirname "$DEST")":"$(dirname "$DEST")" \
      python:3.12-alpine python3 - "$@"
  fi
}

inspect() {
  local dirs
  dirs="$(volumes)"
  [ -n "$dirs" ] || { echo "No volume contains $FILES under $VOL_ROOT"; return; }
  for d in $dirs; do
    local v
    v="$(basename "$(dirname "$d")")"
    echo "=== volume $v"
    for f in $FILES; do
      [ -f "$d/$f" ] || continue
      local n
      case "$f" in *.jsonl) n="$(grep -c . "$d/$f" || true) lines" ;; *) n="$(du -h "$d/$f" | cut -f1)" ;; esac
      echo "  $f: $n, modified $(date -r "$d/$f" '+%F %T')"
    done
    if command -v docker >/dev/null; then
      echo "  used by: $(docker ps -a --filter volume="$v" --format '{{.Names}} ({{.Status}})' | tr '\n' ' ')"
    fi
  done
}

merge() {
  [ -e "$DEST" ] && { echo "$DEST already exists; refusing to overwrite. Move it aside first." >&2; exit 1; }
  local dirs=""
  if [ $# -gt 0 ]; then
    for v in "$@"; do
      [ -d "$VOL_ROOT/$v/_data" ] || { echo "No volume $v" >&2; exit 1; }
      dirs="$dirs $VOL_ROOT/$v/_data"
    done
  else
    dirs="$(volumes)"
  fi
  [ -n "$dirs" ] || { echo "Nothing to recover. Just create $DEST owned by $APP_UID and mount it."; exit 1; }
  if command -v docker >/dev/null; then
    for d in $dirs; do
      local v
      v="$(basename "$(dirname "$d")")"
      if [ -n "$(docker ps --filter volume="$v" -q)" ]; then
        echo "A running container still writes to $v. Stop tengo-derechos in Coolify first." >&2
        exit 1
      fi
    done
  fi
  mkdir -p "$DEST"
  # shellcheck disable=SC2086
  run_py "$DEST" $dirs <<'PY'
import json, os, sys
dest, srcs = sys.argv[1], sys.argv[2:]

def jsonl(name, key):
    seen, rows, bad = set(), [], 0
    for s in srcs:
        p = os.path.join(s, name)
        if not os.path.exists(p): continue
        for line in open(p, encoding="utf8"):
            line = line.strip()
            if not line: continue
            try: r = json.loads(line)
            except ValueError: bad += 1; continue
            k = key(r, line)
            if k in seen: continue
            seen.add(k); rows.append((r.get("ts", ""), line))
    if not rows: return
    rows.sort(key=lambda x: x[0])
    with open(os.path.join(dest, name), "w", encoding="utf8") as f:
        f.writelines(l + "\n" for _, l in rows)
    print(f"{name}: {len(rows)} unique lines" + (f", {bad} unparseable skipped" if bad else ""))

jsonl("donations.jsonl", lambda r, l: r.get("eventId") or l)
jsonl("resource-submissions.jsonl", lambda r, l: l)

out = {"versions": {}, "attestations": {}, "history": []}
hist, found = set(), False
for s in srcs:
    p = os.path.join(s, "content-attestations.json")
    if not os.path.exists(p): continue
    found = True
    d = json.load(open(p, encoding="utf8"))
    for k, v in d.get("versions", {}).items():
        if k not in out["versions"] or v.get("version", 0) > out["versions"][k].get("version", 0):
            out["versions"][k] = v
    for k, a in d.get("attestations", {}).items():
        cur = out["attestations"].get(k)
        if cur is None or (a.get("reviewedDate", ""), a.get("signedAtVersion", 0)) > (cur.get("reviewedDate", ""), cur.get("signedAtVersion", 0)):
            out["attestations"][k] = a
    for h in d.get("history", []):
        sig = json.dumps(h, sort_keys=True)
        if sig not in hist: hist.add(sig); out["history"].append(h)
if found:
    out["history"].sort(key=lambda h: h.get("updatedAt", ""))
    with open(os.path.join(dest, "content-attestations.json"), "w", encoding="utf8") as f:
        f.write(json.dumps(out, indent=2) + "\n")
    print(f"content-attestations.json: {len(out['attestations'])} attestations, "
          f"{len(out['versions'])} versions, {len(out['history'])} history entries")
PY
  chown -R "$APP_UID:$APP_UID" "$DEST"
  chmod 755 "$DEST"
  echo
  echo "Merged into $DEST (owned by uid $APP_UID). Source volumes untouched."
  echo "Next: Coolify > tengo-derechos > Persistent Storage > + Add > Directory Mount"
  echo "      Source: $DEST   Destination: /app/data   then Redeploy."
}

case "${1:-}" in
  inspect) inspect ;;
  merge) shift; merge "$@" ;;
  *) awk 'NR>1 && /^#/ {print} /^set / {exit}' "$0"; exit 1 ;;
esac
