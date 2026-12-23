import crypto from "crypto";

export interface EsewaConfig {
  env: "sandbox" | "production";
  productCode: string;
  secretKey: string;
  formUrl: string;
  statusUrl: string;
}

export function getEsewaConfig(): EsewaConfig {
  const env = process.env.ESEWA_ENV === "production" ? "production" : "sandbox";
  const productCode =
    process.env.ESEWA_PRODUCT_CODE || (env === "sandbox" ? "EPAYTEST" : "");
  const secretKey =
    process.env.ESEWA_SECRET_KEY || (env === "sandbox" ? "8gBm/:&EnhH.1/q" : "");

  if (!productCode || !secretKey) {
    throw new Error("Missing eSewa merchant credentials (ESEWA_PRODUCT_CODE / ESEWA_SECRET_KEY).");
  }

  return {
    env,
    productCode,
    secretKey,
    formUrl:
      env === "production"
        ? "https://epay.esewa.com.np/api/epay/main/v2/form"
        : "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
    statusUrl:
      env === "production"
        ? "https://esewa.com.np/api/epay/transaction/status/"
        : "https://rc.esewa.com.np/api/epay/transaction/status/",
  };
}

export function generateEsewaSignature(message: string, secretKey: string): string {
  return crypto.createHmac("sha256", secretKey).update(message).digest("base64");
}

export interface EsewaFormPayload {
  amount: string;
  tax_amount: string;
  total_amount: string;
  transaction_uuid: string;
  product_code: string;
  product_service_charge: string;
  product_delivery_charge: string;
  success_url: string;
  failure_url: string;
  signed_field_names: string;
  signature: string;
}

export function buildEsewaFormPayload(params: {
  amount: number;
  taxAmount?: number;
  serviceCharge?: number;
  deliveryCharge?: number;
  totalAmount: number;
  transactionUuid: string;
  successUrl: string;
  failureUrl: string;
}): { formUrl: string; fields: EsewaFormPayload; productCode: string; env: "sandbox" | "production" } {
  const config = getEsewaConfig();
  const signedFieldNames = "total_amount,transaction_uuid,product_code";
  const totalAmountStr = String(params.totalAmount);
  const message = `total_amount=${totalAmountStr},transaction_uuid=${params.transactionUuid},product_code=${config.productCode}`;
  const signature = generateEsewaSignature(message, config.secretKey);

  return {
    formUrl: config.formUrl,
    productCode: config.productCode,
    env: config.env,
    fields: {
      amount: String(params.amount),
      tax_amount: String(params.taxAmount ?? 0),
      total_amount: totalAmountStr,
      transaction_uuid: params.transactionUuid,
      product_code: config.productCode,
      product_service_charge: String(params.serviceCharge ?? 0),
      product_delivery_charge: String(params.deliveryCharge ?? 0),
      success_url: params.successUrl,
      failure_url: params.failureUrl,
      signed_field_names: signedFieldNames,
      signature,
    },
  };
}

export interface EsewaDecodedCallback {
  transaction_code?: string;
  status?: string;
  total_amount?: string | number;
  transaction_uuid?: string;
  product_code?: string;
  signed_field_names?: string;
  signature?: string;
  [key: string]: unknown;
}

export function decodeAndVerifyEsewaCallback(encodedData: string): {
  parsed: EsewaDecodedCallback | null;
  signatureValid: boolean;
} {
  try {
    const jsonString = Buffer.from(encodedData, "base64").toString("utf-8");
    const parsed = JSON.parse(jsonString) as EsewaDecodedCallback;

    if (
      !parsed ||
      typeof parsed.signed_field_names !== "string" ||
      typeof parsed.signature !== "string"
    ) {
      return { parsed, signatureValid: false };
    }

    const config = getEsewaConfig();
    const fieldNames = parsed.signed_field_names
      .split(",")
      .map((field) => field.trim())
      .filter(Boolean);

    const message = fieldNames
      .map((field) => {
        const raw = parsed[field];
        // eSewa sometimes sends comma-formatted amounts like "1,000.0" in callback JSON
        const value = raw === undefined || raw === null ? "" : String(raw);
        return `${field}=${value}`;
      })
      .join(",");

    const expectedSignature = generateEsewaSignature(message, config.secretKey);
    const expectedBuf = Buffer.from(expectedSignature, "utf-8");
    const actualBuf = Buffer.from(parsed.signature, "utf-8");

    if (expectedBuf.length !== actualBuf.length) {
      return { parsed, signatureValid: false };
    }

    const signatureValid = crypto.timingSafeEqual(expectedBuf, actualBuf);
    return { parsed, signatureValid };
  } catch {
    return { parsed: null, signatureValid: false };
  }
}

export interface EsewaStatusResponse {
  ok: boolean;
  status: string;
  refId: string | null;
  totalAmount: string | null;
  transactionUuid: string | null;
  raw: Record<string, unknown>;
  error?: string;
}

export async function checkEsewaTransactionStatus(params: {
  productCode: string;
  totalAmount: number | string;
  transactionUuid: string;
}): Promise<EsewaStatusResponse> {
  const config = getEsewaConfig();
  const url = new URL(config.statusUrl);
  url.searchParams.set("product_code", params.productCode);
  url.searchParams.set("total_amount", String(params.totalAmount));
  url.searchParams.set("transaction_uuid", params.transactionUuid);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;

    if (!response.ok) {
      return {
        ok: false,
        status: typeof data.status === "string" ? data.status : "ERROR",
        refId: typeof data.ref_id === "string" ? data.ref_id : null,
        totalAmount: data.total_amount ? String(data.total_amount) : null,
        transactionUuid:
          typeof data.transaction_uuid === "string" ? data.transaction_uuid : null,
        raw: data,
        error:
          typeof data.error_message === "string"
            ? data.error_message
            : `eSewa returned HTTP ${response.status}`,
      };
    }

    return {
      ok: true,
      status: typeof data.status === "string" ? data.status.toUpperCase() : "UNKNOWN",
      refId: typeof data.ref_id === "string" ? data.ref_id : null,
      totalAmount: data.total_amount !== undefined ? String(data.total_amount) : null,
      transactionUuid:
        typeof data.transaction_uuid === "string" ? data.transaction_uuid : null,
      raw: data,
    };
  } catch (err) {
    return {
      ok: false,
      status: "UNREACHABLE",
      refId: null,
      totalAmount: null,
      transactionUuid: params.transactionUuid,
      raw: { error: err instanceof Error ? err.message : "Network error" },
      error:
        err instanceof Error
          ? err.message
          : "Could not reach eSewa verification endpoint.",
    };
  } finally {
    clearTimeout(timeout);
  }
}

export function normalizeEsewaAmount(value: string | number | undefined | null): number {
  if (value === undefined || value === null) return NaN;
  const cleaned = String(value).replace(/,/g, "").trim();
  return Number(cleaned);
}
