import type { ApiError } from "./client";

export interface UploadProblem {
  title: string;
  hint: string;
  /** Sending the same file again can help (server or network trouble) */
  canRetry: boolean;
}

/** Turns the backend's upload errors into plain language */
export function explainUploadError(error: Pick<ApiError, "message" | "status" | "detail">): UploadProblem {
  const { detail, status, message } = error;

  if (detail && typeof detail === "object" && "missing_columns" in detail) {
    return {
      title: "Some columns are missing",
      hint: `Add ${detail.missing_columns.join(", ")} to the first row of your file. The names must match exactly. Then choose the file again.`,
      canRetry: false,
    };
  }
  if (status === 0) {
    return { title: "Could not reach the server", hint: "Make sure the backend is running, then try again.", canRetry: true };
  }
  if (message.includes("CSV file")) {
    return { title: "Only CSV files are supported", hint: "Export your sales as a .csv file and choose it again.", canRetry: false };
  }
  if (message.includes("empty")) {
    return { title: "The file is empty", hint: "Choose a file that contains your sales rows.", canRetry: false };
  }
  if (message.includes("No valid sales")) {
    return {
      title: "No usable sales in this file",
      hint: "Every row was skipped: cancelled invoices, returns, zero prices or missing values. Check the file's contents.",
      canRetry: false,
    };
  }
  if (message.includes("Could not process")) {
    return { title: "The file could not be read", hint: message, canRetry: false };
  }
  return { title: "Upload failed", hint: message, canRetry: status >= 500 };
}
