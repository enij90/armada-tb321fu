#!/bin/bash
# Set the "created" time of a single-image OCI layout without touching its
# layers. Chunkah takes the creation time from --source-date-epoch, which is 0
# so that unchanged layers keep their digests across builds; an ostree commit
# dated 1970 makes `rpm-ostree status` abort (no "timestamp" in the deployment).
# Usage: set-oci-created.sh <oci-dir> <RFC 3339 time>
set -euo pipefail

dir=$1
created=$2
blobs="${dir}/blobs/sha256"

put_blob() { # file -> prints "digest size", stores the file as a blob
    local sum size
    sum=$(sha256sum "$1" | cut -d" " -f1)
    size=$(stat -c %s "$1")
    mv "$1" "${blobs}/${sum}"
    echo "sha256:${sum} ${size}"
}

jq -e ".manifests | length == 1" "${dir}/index.json" >/dev/null || {
    echo "::error::expected one manifest in ${dir}/index.json"
    exit 1
}
manifest="${blobs}/$(jq -r ".manifests[0].digest" "${dir}/index.json" | cut -d: -f2)"
config="${blobs}/$(jq -r ".config.digest" "${manifest}" | cut -d: -f2)"

tmp=$(mktemp -p "${blobs}")
jq -c --arg created "${created}" ".created = \$created" "${config}" > "${tmp}"
read -r config_digest config_size < <(put_blob "${tmp}")

tmp=$(mktemp -p "${blobs}")
jq -c --arg d "${config_digest}" --argjson s "${config_size}" \
    ".config.digest = \$d | .config.size = \$s" "${manifest}" > "${tmp}"
read -r manifest_digest manifest_size < <(put_blob "${tmp}")

jq -c --arg d "${manifest_digest}" --argjson s "${manifest_size}" \
    ".manifests[0].digest = \$d | .manifests[0].size = \$s" \
    "${dir}/index.json" > "${dir}/index.json.new"
mv "${dir}/index.json.new" "${dir}/index.json"
echo "created=${created} config=${config_digest} manifest=${manifest_digest}"
