"use client";

import {
  completeReleaseChunkUpload,
  deleteAdminRelease,
  fetchAdminReleases,
  initReleaseChunkUpload,
  updateAdminRelease,
  uploadReleaseChunk,
} from "@/services/licensing.service";
import { formatDateVi, formatFileSizeVi } from "@/services/storefront.service";
import type { AdminAppRelease, AdminProduct } from "@/types/storefront";
import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";

const CHUNK_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB / phần
const MAX_UPLOAD_SIZE_BYTES = 1600 * 1024 * 1024; // 1.600 MB
const MAX_VERSION_LENGTH = 30;
const ALLOWED_RELEASE_EXTENSIONS = [
  ".rar",
  ".zip",
  ".exe",
  ".apk",
  ".gz",
] as const;

interface ReleasesUploadTabProps {
  products: AdminProduct[];
  selectedProductId: number | null;
  refreshSignal: number;
  onNotify: (msg: string) => void;
}

type ReleasePlatform = "windows" | "android";
type ReleaseArtifactKind =
  | "installer_rar"
  | "ota_zip"
  | "installer_exe"
  | "installer_apk"
  | "data_core"
  | "data_tiles";

function isDataPackKind(kind?: string | null): boolean {
  const k = (kind || "").trim().toLowerCase();
  return k === "data_core" || k === "data_tiles";
}

function normalizeReleasePlatform(raw?: string | null): ReleasePlatform {
  return (raw || "").trim().toLowerCase() === "android" ? "android" : "windows";
}

/** Ánh xạ cứng loại bộ cài sang nền tảng chuẩn để chặn gửi cặp lệch (artifactKind, platform). */
function platformForArtifactKind(kind: ReleaseArtifactKind): ReleasePlatform {
  return kind === "installer_apk" ||
    kind === "data_core" ||
    kind === "data_tiles"
    ? "android"
    : "windows";
}

/** Chọn loại bộ cài mặc định tương ứng khi chuyển sang sản phẩm thuộc nền tảng khác. */
function defaultArtifactKindForPlatform(
  plat: ReleasePlatform,
): ReleaseArtifactKind {
  return plat === "android" ? "installer_apk" : "installer_rar";
}

/** Suy luận loại bộ cài từ tên tệp (không gộp .tar.gz vào gói dữ liệu data_core/data_tiles). */
function detectArtifactKind(filename: string): ReleaseArtifactKind {
  const lower = filename.trim().toLowerCase();
  if (lower.endsWith(".gz") && !lower.endsWith(".tar.gz")) {
    if (lower.includes("tile")) return "data_tiles";
    return "data_core";
  }
  if (lower.endsWith(".apk")) return "installer_apk";
  if (lower.endsWith(".rar")) return "installer_rar";
  if (lower.endsWith(".exe")) return "installer_exe";
  if (lower.endsWith(".zip") || lower.endsWith(".tar.gz")) return "ota_zip";
  return "installer_rar";
}

function getArtifactKindLabel(
  kind?: string | null,
  platform?: string | null,
): string {
  switch ((kind || "").trim().toLowerCase()) {
    case "installer_rar":
      return "Bộ cài nén (.rar)";
    case "ota_zip":
      return "Gói cập nhật (.zip)";
    case "installer_exe":
      return "Bộ cài Windows (.exe)";
    case "installer_apk":
      return "Bộ cài Android (.apk)";
    case "data_core":
      return "Gói thửa đất (.gz)";
    case "data_tiles":
      return "Gói lớp màu (.gz)";
    default: {
      const normalizedPlatform = (platform || "").trim().toLowerCase();
      if (normalizedPlatform === "android") return "Điện thoại Android";
      if (normalizedPlatform === "windows") return "Máy tính Windows";
      return "Bộ cài ứng dụng";
    }
  }
}

function detectVersionFromFilename(filename: string, fallback = "1.0.0"): string {
  const match = filename.match(/(\d+\.\d+(\.\d+)?)/);
  return match ? match[1] : fallback;
}

function getErrorText(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const body = err.response?.data as { message?: string; detail?: string } | undefined;
    return body?.message || body?.detail || err.message || fallback;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

/** Tab phát hành bộ cài đa sản phẩm — hỗ trợ Chunked Upload 8 MB/chunk cho file lớn (1.5 GB APK). */
export default function ReleasesUploadTab({
  products,
  selectedProductId,
  refreshSignal,
  onNotify,
}: ReleasesUploadTabProps) {
  const [releases, setReleases] = useState<AdminAppRelease[]>([]);
  const [loading, setLoading] = useState(true);

  const [targetProductId, setTargetProductId] = useState<number>(
    selectedProductId || products[0]?.id || 0,
  );
  const initialProduct = selectedProductId
    ? products.find((p) => p.id === selectedProductId)
    : products[0];
  const initialPlatform = normalizeReleasePlatform(initialProduct?.platform);
  const [platform, setPlatform] = useState<ReleasePlatform>(initialPlatform);
  const [artifactKind, setArtifactKind] = useState<ReleaseArtifactKind>(
    defaultArtifactKindForPlatform(initialPlatform),
  );
  const [version, setVersion] = useState<string>("1.0.0");
  const [dataVersion, setDataVersion] = useState<string>("1");
  const [updatePolicy, setUpdatePolicy] = useState<
    "OPTIONAL" | "RECOMMENDED" | "MANDATORY"
  >("RECOMMENDED");
  const [isPublished, setIsPublished] = useState<boolean>(true);
  const [releaseNotes, setReleaseNotes] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Upload progress state
  const [uploading, setUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState<string>("");
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [chunksUploaded, setChunksUploaded] = useState<number>(0);
  const [totalChunks, setTotalChunks] = useState<number>(0);
  const [speedMbps, setSpeedMbps] = useState<number>(0);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [prevSyncDeps, setPrevSyncDeps] = useState({
    selectedProductId,
    products,
  });
  if (
    !uploading &&
    (prevSyncDeps.selectedProductId !== selectedProductId ||
      prevSyncDeps.products !== products)
  ) {
    setPrevSyncDeps({ selectedProductId, products });
    const targetExists = products.some((p) => p.id === targetProductId);
    if (selectedProductId) {
      setTargetProductId(selectedProductId);
      const found = products.find((p) => p.id === selectedProductId);
      if (!selectedFile && found?.platform) {
        const nextPlatform = normalizeReleasePlatform(found.platform);
        setPlatform(nextPlatform);
        if (platformForArtifactKind(artifactKind) !== nextPlatform) {
          setArtifactKind(defaultArtifactKindForPlatform(nextPlatform));
        }
      }
    } else if ((!targetProductId || !targetExists) && products.length > 0) {
      setTargetProductId(products[0].id);
      if (!selectedFile && products[0].platform) {
        const nextPlatform = normalizeReleasePlatform(products[0].platform);
        setPlatform(nextPlatform);
        if (platformForArtifactKind(artifactKind) !== nextPlatform) {
          setArtifactKind(defaultArtifactKindForPlatform(nextPlatform));
        }
      }
    }
  }

  const loadReleases = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminReleases(selectedProductId);
      setReleases(data);
    } catch {
      onNotify("Không thể tải danh sách bản phát hành.");
    } finally {
      setLoading(false);
    }
  }, [selectedProductId, onNotify]);

  const [prevFetchDeps, setPrevFetchDeps] = useState({
    selectedProductId,
    refreshSignal,
  });
  if (
    prevFetchDeps.selectedProductId !== selectedProductId ||
    prevFetchDeps.refreshSignal !== refreshSignal
  ) {
    setPrevFetchDeps({ selectedProductId, refreshSignal });
    setLoading(true);
  }

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        const data = await fetchAdminReleases(selectedProductId);
        if (active) setReleases(data);
      } catch {
        if (active) onNotify("Không thể tải danh sách bản phát hành.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [selectedProductId, onNotify, refreshSignal]);

  const handleSelectFile = (file: File | null) => {
    if (uploading) return;
    setSelectedFile(file);
    if (!file) return;
    const kind = detectArtifactKind(file.name);
    setArtifactKind(kind);
    setPlatform(platformForArtifactKind(kind));
    if (isDataPackKind(kind)) {
      const m = file.name.match(/_v(\d+)/i);
      const dv = m ? m[1] : "1";
      setDataVersion(dv);
      setVersion(`data-v${dv}`);
    } else {
      const fallbackVer =
        version && !version.startsWith("data-v") ? version : "1.0.0";
      setVersion(detectVersionFromFilename(file.name, fallbackVer));
    }
  };

  const handleCancelUpload = () => {
    abortControllerRef.current?.abort();
  };

  const handleChunkedUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      alert("Vui lòng chọn tệp bộ cài (.rar, .zip, .exe, .apk, .gz).");
      return;
    }
    if (!targetProductId) {
      alert("Vui lòng chọn sản phẩm cần phát hành.");
      return;
    }
    const lowerFilename = selectedFile.name.trim().toLowerCase();
    const hasValidExt = ALLOWED_RELEASE_EXTENSIONS.some(
      (ext) => lowerFilename.length > ext.length && lowerFilename.endsWith(ext),
    );
    if (!hasValidExt) {
      alert(
        "Định dạng tệp không hợp lệ. Chỉ chấp nhận tệp .rar, .zip, .exe, .apk hoặc .gz.",
      );
      return;
    }
    if (isDataPackKind(artifactKind)) {
      if (lowerFilename.endsWith(".tar.gz")) {
        alert(
          "Gói dữ liệu chỉ chấp nhận tệp nén đơn .gz (ví dụ: .db.gz), không chấp nhận .tar.gz.",
        );
        return;
      }
      if (!lowerFilename.endsWith(".gz")) {
        alert("Gói thửa đất và Gói lớp màu bắt buộc phải có định dạng .gz.");
        return;
      }
    } else if (
      (artifactKind === "installer_rar" && !lowerFilename.endsWith(".rar")) ||
      (artifactKind === "installer_exe" && !lowerFilename.endsWith(".exe")) ||
      (artifactKind === "installer_apk" && !lowerFilename.endsWith(".apk")) ||
      (artifactKind === "ota_zip" &&
        !lowerFilename.endsWith(".zip") &&
        !lowerFilename.endsWith(".tar.gz"))
    ) {
      alert(
        "Định dạng tệp đã chọn không khớp với Loại bộ cài. Vui lòng kiểm tra lại.",
      );
      return;
    }
    if (selectedFile.size <= 0) {
      alert("Dung lượng tệp phải lớn hơn 0 byte.");
      return;
    }
    if (selectedFile.size > MAX_UPLOAD_SIZE_BYTES) {
      alert("Dung lượng tệp vượt quá giới hạn cho phép (1.600 MB).");
      return;
    }
    const cleanVersion = version.trim();
    if (!cleanVersion) {
      alert("Vui lòng nhập số phiên bản.");
      return;
    }
    if (cleanVersion.length > MAX_VERSION_LENGTH) {
      alert(`Số phiên bản không được vượt quá ${MAX_VERSION_LENGTH} ký tự.`);
      return;
    }
    const cleanDataVersion = dataVersion.trim();
    if (isDataPackKind(artifactKind)) {
      if (!cleanDataVersion) {
        alert("Vui lòng nhập phiên bản dữ liệu.");
        return;
      }
      if (cleanDataVersion.length > MAX_VERSION_LENGTH) {
        alert(
          `Phiên bản dữ liệu không được vượt quá ${MAX_VERSION_LENGTH} ký tự.`,
        );
        return;
      }
    }

    const syncedPlatform = platformForArtifactKind(artifactKind);
    if (platform !== syncedPlatform) {
      setPlatform(syncedPlatform);
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setUploading(true);
    setProgressPercent(0);
    setChunksUploaded(0);
    setSpeedMbps(0);
    setUploadStage("Đang khởi tạo phiên tải lên...");

    try {
      const initRes = await initReleaseChunkUpload({
        product_id: targetProductId,
        platform: syncedPlatform,
        artifact_kind: artifactKind,
        version: cleanVersion,
        data_version: isDataPackKind(artifactKind)
          ? cleanDataVersion || cleanVersion
          : undefined,
        filename: selectedFile.name,
        total_size: selectedFile.size,
        chunk_size: CHUNK_SIZE_BYTES,
        release_notes: releaseNotes.trim(),
        update_policy: updatePolicy,
        is_mandatory: updatePolicy === "MANDATORY",
        is_published: isPublished,
      });

      const serverChunkSize = initRes.chunk_size || CHUNK_SIZE_BYTES;
      const computedTotal =
        initRes.total_chunks || Math.ceil(selectedFile.size / serverChunkSize);
      setTotalChunks(computedTotal);

      const startedAt = Date.now();
      let uploadedBytes = 0;

      for (let idx = 0; idx < computedTotal; idx++) {
        if (controller.signal.aborted) {
          throw new Error("Đã hủy tải lên theo yêu cầu.");
        }

        const start = idx * serverChunkSize;
        const end = Math.min(start + serverChunkSize, selectedFile.size);
        const blob = selectedFile.slice(start, end);

        setUploadStage(`Đang tải phần ${idx + 1} / ${computedTotal}...`);

        let attempt = 0;
        while (true) {
          try {
            await uploadReleaseChunk(
              initRes.upload_id,
              idx,
              blob,
              controller.signal,
            );
            break;
          } catch (chunkErr) {
            if (controller.signal.aborted) throw chunkErr;
            attempt += 1;
            if (attempt >= 2) throw chunkErr;
          }
        }

        uploadedBytes += blob.size;
        const elapsedSec = Math.max((Date.now() - startedAt) / 1000, 0.1);
        setSpeedMbps(uploadedBytes / (1024 * 1024) / elapsedSec);
        setChunksUploaded(idx + 1);
        setProgressPercent(Math.min(95, Math.round(((idx + 1) / computedTotal) * 95)));
      }

      setUploadStage("Đang ghép tệp và xác thực trên máy chủ...");
      const completeRes = await completeReleaseChunkUpload(initRes.upload_id);
      setProgressPercent(100);
      setUploadStage("Hoàn tất phát hành.");

      const ver = completeRes.release?.version || version;
      onNotify(
        `Đã tải lên và ${isPublished ? "phát hành" : "lưu nháp"} phiên bản v${ver} thành công.`,
      );
      setSelectedFile(null);
      setReleaseNotes("");
      setDataVersion("1");
      await loadReleases();
    } catch (err) {
      if (controller.signal.aborted) {
        onNotify("Đã hủy quá trình tải tệp lên.");
      } else {
        alert(getErrorText(err, "Tải lên bộ cài thất bại."));
      }
    } finally {
      setUploading(false);
      abortControllerRef.current = null;
    }
  };

  const handleTogglePublished = async (rel: AdminAppRelease) => {
    try {
      await updateAdminRelease(rel.id, { is_published: !rel.is_published });
      onNotify(
        `Đã ${!rel.is_published ? "phát hành" : "chuyển nháp"} phiên bản v${rel.version}.`,
      );
      await loadReleases();
    } catch (err) {
      alert(getErrorText(err, "Không thể đổi trạng thái phát hành."));
    }
  };

  const handleDelete = async (rel: AdminAppRelease) => {
    if (!confirm(`Xác nhận xóa bản phát hành v${rel.version}?`)) return;
    try {
      await deleteAdminRelease(rel.id);
      onNotify(`Đã xóa bản phát hành v${rel.version}.`);
      await loadReleases();
    } catch (err) {
      alert(getErrorText(err, "Không thể xóa bản phát hành."));
    }
  };

  const copyShortLink = async (slug: string) => {
    const relative = `/dl/${slug}`;
    const full =
      typeof window !== "undefined"
        ? `${window.location.origin}${relative}`
        : relative;
    try {
      await navigator.clipboard.writeText(full);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 2000);
    } catch {
      // ignore
    }
  };

  const getProductSlug = (rel: AdminAppRelease): string => {
    if (rel.product_slug) return rel.product_slug;
    const found = products.find((p) => p.id === rel.product);
    return found?.slug || "";
  };

  return (
    <div className="space-y-6">
      {/* Form tải lên từng phần (8 MB/chunk) */}
      <form
        onSubmit={handleChunkedUpload}
        className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs dark:border-gray-800 dark:bg-gray-900"
      >
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Phát hành bộ cài đặt (Hỗ trợ tệp lớn đến 1,5 GB+)
          </h2>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Tự động chia nhỏ mỗi phần 8 MB khi tải lên (hỗ trợ .rar, .zip, .exe, .apk và gói dữ liệu .gz) để tránh lỗi quá thời gian chờ với bộ cài dung lượng lớn.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-xs">
            <span className="font-semibold text-gray-700 dark:text-gray-300">
              Sản phẩm *
            </span>
            <select
              value={targetProductId}
              disabled={uploading}
              onChange={(e) => {
                if (uploading) return;
                const pid = Number(e.target.value);
                setTargetProductId(pid);
                const prod = products.find((p) => p.id === pid);
                if (!selectedFile && prod?.platform) {
                  const nextPlatform = normalizeReleasePlatform(prod.platform);
                  setPlatform(nextPlatform);
                  if (platformForArtifactKind(artifactKind) !== nextPlatform) {
                    setArtifactKind(
                      defaultArtifactKindForPlatform(nextPlatform),
                    );
                  }
                }
              }}
              className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id} title={p.code}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs">
            <span className="font-semibold text-gray-700 dark:text-gray-300">
              Nền tảng *
            </span>
            <select
              value={platform}
              disabled
              title="Tự động đồng bộ theo loại bộ cài"
              className="mt-1 w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
            >
              <option value="windows">Máy tính Windows</option>
              <option value="android">Điện thoại Android</option>
            </select>
          </label>

          <label className="block text-xs">
            <span className="font-semibold text-gray-700 dark:text-gray-300">
              Loại bộ cài *
            </span>
            <select
              value={artifactKind}
              disabled={uploading}
              onChange={(e) => {
                if (uploading) return;
                const nextKind = e.target.value as ReleaseArtifactKind;
                setArtifactKind(nextKind);
                setPlatform(platformForArtifactKind(nextKind));
              }}
              className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            >
              <option value="installer_rar">Bộ cài nén (.rar)</option>
              <option value="ota_zip">Gói cập nhật (.zip)</option>
              <option value="installer_exe">Bộ cài Windows (.exe)</option>
              <option value="installer_apk">Bộ cài Android (.apk)</option>
              <option value="data_core">Gói thửa đất (.gz — chỉ tải trong ứng dụng)</option>
              <option value="data_tiles">Gói lớp màu (.gz — chỉ tải trong ứng dụng)</option>
            </select>
          </label>

          <label className="block text-xs">
            <span className="font-semibold text-gray-700 dark:text-gray-300">
              {isDataPackKind(artifactKind) ? "Mã bản ghi phát hành *" : "Phiên bản *"}
            </span>
            <input
              type="text"
              required
              maxLength={MAX_VERSION_LENGTH}
              disabled={uploading}
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder={isDataPackKind(artifactKind) ? "VD: data-v1" : "VD: 2.0.10"}
              className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 font-mono text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            />
          </label>

          {isDataPackKind(artifactKind) && (
            <label className="block text-xs sm:col-span-2 lg:col-span-4">
              <span
                className="font-semibold text-emerald-700 dark:text-emerald-300"
                title="data_version"
              >
                Phiên bản dữ liệu *
              </span>
              <input
                type="text"
                required
                maxLength={MAX_VERSION_LENGTH}
                disabled={uploading}
                value={dataVersion}
                onChange={(e) => setDataVersion(e.target.value)}
                placeholder="VD: 1, 2, 2026-12"
                className="mt-1 w-full max-w-xs rounded-xl border border-emerald-300 bg-emerald-50/40 px-3 py-2 font-mono text-sm dark:border-emerald-800 dark:bg-emerald-950/20 dark:text-white"
              />
              <span className="ml-3 text-[11px] text-gray-500">
                Chỉ tải trong ứng dụng qua đường dẫn ký 60 phút, không hiển thị trên trang chủ.
              </span>
            </label>
          )}
        </div>

        {/* File picker */}
        <div>
          <span className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
            Tệp cài đặt / dữ liệu (.rar, .zip, .exe, .apk, .gz) *
          </span>
          {!selectedFile ? (
            <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/40 p-6 text-center transition hover:bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/20">
              <input
                type="file"
                accept=".rar,.zip,.exe,.apk,.gz"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  handleSelectFile(file);
                  e.target.value = "";
                }}
              />
              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                Bấm để chọn tệp bộ cài hoặc gói dữ liệu
              </span>
              <span className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Hỗ trợ tệp lớn (VD: GGmaps_v2.0.10.rar, QuyHoach_DaNang_v1.2.2.apk, quyhoach_core_v1.db.gz)
              </span>
            </label>
          ) : (
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
              <div>
                <div className="text-sm font-bold text-gray-900 dark:text-white">
                  {selectedFile.name}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-300">
                  Dung lượng: {formatFileSizeVi(selectedFile.size)} ·{" "}
                  {Math.ceil(selectedFile.size / CHUNK_SIZE_BYTES)} phần (8 MB/phần)
                </div>
              </div>
              {!uploading && (
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  Đổi tệp
                </button>
              )}
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Chính sách cập nhật
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(
                [
                  { val: "RECOMMENDED", label: "Khuyến nghị" },
                  { val: "MANDATORY", label: "Bắt buộc" },
                  { val: "OPTIONAL", label: "Tùy chọn" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  disabled={uploading}
                  onClick={() => setUpdatePolicy(opt.val)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    updatePolicy === opt.val
                      ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2.5 pt-6 text-xs font-semibold text-gray-700 dark:text-gray-300">
            <input
              type="checkbox"
              disabled={uploading}
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-brand-600"
            />
            Phát hành công khai ngay sau khi tải xong
          </label>
        </div>

        <label className="block text-xs">
          <span className="font-semibold text-gray-700 dark:text-gray-300">
            Ghi chú phiên bản
          </span>
          <textarea
            rows={2}
            disabled={uploading}
            value={releaseNotes}
            onChange={(e) => setReleaseNotes(e.target.value)}
            placeholder="Mô tả các thay đổi chính trong phiên bản này..."
            className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          />
        </label>

        {uploading && (
          <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900 dark:bg-emerald-950/20">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-gray-800 dark:text-gray-200">
              <span>{uploadStage}</span>
              <span>
                {progressPercent}% ({chunksUploaded}/{totalChunks} phần ·{" "}
                {speedMbps.toFixed(1)} MB/s)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-emerald-100 dark:bg-gray-800">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          {uploading && (
            <button
              type="button"
              onClick={handleCancelUpload}
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
            >
              Hủy tải lên
            </button>
          )}
          <button
            type="submit"
            disabled={uploading || !selectedFile}
            className="rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
          >
            {uploading ? `Đang tải lên (${progressPercent}%)...` : "Tải lên và phát hành"}
          </button>
        </div>
      </form>

      {/* Danh sách bản phát hành */}
      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="border-b border-gray-100 px-5 py-4 dark:border-gray-800">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white">
            Danh sách bản phát hành ({releases.length})
          </h3>
        </div>
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-gray-100 bg-gray-50/70 text-xs text-gray-500 dark:border-gray-800 dark:bg-gray-950/30 dark:text-gray-400">
            <tr>
              <th className="px-4 py-3">Sản phẩm / Phiên bản</th>
              <th className="px-4 py-3">Loại / Dung lượng</th>
              <th className="px-4 py-3">Đường dẫn tải ngắn</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Ngày cập nhật</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                  Đang tải...
                </td>
              </tr>
            ) : releases.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                  Chưa có bản phát hành nào.
                </td>
              </tr>
            ) : (
              releases.map((rel) => {
                const slug = getProductSlug(rel);
                return (
                  <tr
                    key={rel.id}
                    className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30"
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {rel.product_name || rel.app_name} — v{rel.version}
                      </div>
                      {rel.file_hash && (
                        <div
                          className="font-mono text-[11px] text-gray-400"
                          title={`SHA-256: ${rel.file_hash}`}
                        >
                          Mã kiểm tra: {rel.file_hash.slice(0, 16)}...
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-700 dark:text-gray-300">
                      <div className="font-semibold">
                        {getArtifactKindLabel(rel.artifact_kind, rel.platform)}
                      </div>
                      <div className="text-gray-500">
                        {formatFileSizeVi(rel.file_size_bytes)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {isDataPackKind(rel.artifact_kind) || rel.is_data_pack ? (
                        <div className="flex flex-col gap-1">
                          <span className="inline-flex w-fit items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            Chỉ tải trong ứng dụng
                          </span>
                          {rel.data_version && (
                            <span
                              className="text-[11px] text-gray-500"
                              title={`data_version: ${rel.data_version}`}
                            >
                              Phiên bản dữ liệu:{" "}
                              <code className="font-mono">
                                {rel.data_version}
                              </code>
                            </span>
                          )}
                        </div>
                      ) : slug ? (
                        <div className="flex items-center gap-2">
                          <code className="rounded bg-gray-100 px-2 py-0.5 font-mono text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                            /dl/{slug}
                          </code>
                          <button
                            type="button"
                            onClick={() => copyShortLink(slug)}
                            className="rounded border border-gray-200 px-2 py-0.5 text-[11px] font-semibold text-brand-600 hover:bg-brand-50 dark:border-gray-700"
                          >
                            {copiedSlug === slug ? "Đã chép" : "Sao chép"}
                          </button>
                        </div>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleTogglePublished(rel)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          rel.is_published
                            ? "bg-success-50 text-success-700 dark:bg-success-950/40 dark:text-success-300"
                            : "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                        }`}
                      >
                        {rel.is_published ? "Đang phát hành" : "Bản nháp"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {formatDateVi(rel.updated_at || rel.created_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(rel)}
                        className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
