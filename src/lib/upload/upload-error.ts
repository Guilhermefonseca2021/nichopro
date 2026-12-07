export type UploadErrorCode =
  | "INVALID_FILE_TYPE"
  | "FILE_TOO_LARGE"
  | "STORAGE_NOT_CONFIGURED"
  | "UPLOAD_FAILED"
  | "UNKNOWN";

export interface UploadError {
  code: UploadErrorCode;
  message: string;
}

export class UploadErrorException extends Error {
  readonly code: UploadErrorCode;

  constructor(code: UploadErrorCode, message: string) {
    super(message);
    this.name = "UploadErrorException";
    this.code = code;
  }
}

export function isUploadError(value: unknown): value is UploadErrorException {
  return value instanceof UploadErrorException;
}

export function uploadErrorMessage(error: unknown): string {
  if (isUploadError(error)) return error.message;
  if (error instanceof Error) return error.message;
  return "Não foi possível processar a imagem.";
}
