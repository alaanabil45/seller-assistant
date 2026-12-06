"use client";

import { useCallback, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError, describeDetail } from "./client";
import type { ApiErrorBody, UploadResponse } from "./types";

export type UploadPhase = "idle" | "uploading" | "processing" | "done" | "error";

function sendFile(
  file: File,
  onProgress: (fraction: number) => void,
  onSent: () => void,
): Promise<UploadResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/sales/upload");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };

    // Every byte has been sent: from here the backend validates and saves rows
    xhr.upload.onload = () => {
      onProgress(1);
      onSent();
    };

    xhr.onload = () => {
      let body: Partial<UploadResponse & ApiErrorBody> = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        // The response was not JSON (for example a proxy error)
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        if (typeof body.saved_sales_rows !== "number") {
          reject(new ApiError("Unexpected response from the server.", xhr.status, null));
          return;
        }
        resolve(body as UploadResponse);
        return;
      }

      const fallback =
        xhr.status === 500
          ? "The server could not process this file (500). Check that the backend is running, then try again."
          : `Upload failed (${xhr.status})`;
      reject(
        new ApiError(describeDetail(body.detail, fallback), xhr.status, body.detail ?? null),
      );
    };

    xhr.onerror = () =>
      reject(new ApiError("Cannot reach the server. Is the backend running?", 0, null));

    const form = new FormData();
    form.append("file", file);
    xhr.send(form);
  });
}

export function useUploadWithProgress() {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<UploadPhase>("idle");

  const mutation = useMutation<UploadResponse, ApiError, File>({
    mutationFn: (file) =>
      sendFile(file, setProgress, () => setPhase("processing")),
    onMutate: () => {
      setProgress(0);
      setPhase("uploading");
    },
    onSuccess: () => {
      setPhase("done");
      // New data arrived: refresh everything under "sales"
      queryClient.invalidateQueries({ queryKey: ["sales"] });
    },
    onError: () => setPhase("error"),
  });

  const { reset: resetMutation } = mutation;
  const reset = useCallback(() => {
    resetMutation();
    setPhase("idle");
    setProgress(0);
  }, [resetMutation]);

  return {
    upload: mutation.mutate,
    phase,
    progress,
    error: mutation.error,
    data: mutation.data,
    reset,
  };
}