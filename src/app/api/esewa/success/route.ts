import { NextRequest, NextResponse } from "next/server";
import { decodeAndVerifyEsewaCallback } from "@/lib/esewa";
import { verifyAndReconcilePayment } from "@/lib/esewa-verify";

export async function GET(request: NextRequest) {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin).replace(/\/$/, "");
  const encodedData = request.nextUrl.searchParams.get("data");

  if (!encodedData) {
    return NextResponse.redirect(`${baseUrl}/checkout/esewa/failure?reason=missing_payload`);
  }

  const { parsed, signatureValid } = decodeAndVerifyEsewaCallback(encodedData);

  if (!parsed || typeof parsed.transaction_uuid !== "string") {
    return NextResponse.redirect(`${baseUrl}/checkout/esewa/failure?reason=invalid_payload`);
  }

  const result = await verifyAndReconcilePayment({
    transactionUuid: parsed.transaction_uuid,
    callbackData: parsed,
    signatureValid,
  });

  if (!result.orderId) {
    return NextResponse.redirect(`${baseUrl}/checkout/esewa/failure?reason=order_not_found`);
  }

  if (result.paymentStatus === "COMPLETE") {
    return NextResponse.redirect(`${baseUrl}/orders/${result.orderId}?payment=success`);
  }

  if (result.paymentStatus === "PENDING" || result.paymentStatus === "AMBIGUOUS") {
    return NextResponse.redirect(
      `${baseUrl}/orders/${result.orderId}?payment=${encodeURIComponent(result.paymentStatus.toLowerCase())}`
    );
  }

  return NextResponse.redirect(
    `${baseUrl}/checkout/esewa/failure?orderId=${encodeURIComponent(result.orderId)}&reason=${encodeURIComponent(result.paymentStatus.toLowerCase())}`
  );
}
