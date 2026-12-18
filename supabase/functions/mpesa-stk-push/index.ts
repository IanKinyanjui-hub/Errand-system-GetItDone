import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS });
  }

  try {
    const { phone, amount, errand_id } = await req.json();

    if (!phone || !amount || !errand_id) {
      return new Response(JSON.stringify({ error: "phone, amount, and errand_id are required" }), {
        status: 400,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }
    const userId = claimsData.claims.sub;

    // Get errand to find runner
    const { data: errand } = await supabase
      .from("errands")
      .select("runner_id")
      .eq("id", errand_id)
      .single();

    // Format phone: ensure 254 prefix
    let formattedPhone = phone.replace(/\s+/g, "").replace(/^0/, "254").replace(/^\+/, "");
    if (!formattedPhone.startsWith("254")) {
      formattedPhone = "254" + formattedPhone;
    }

    // Get M-Pesa access token
    const consumerKey = Deno.env.get("MPESA_CONSUMER_KEY")!;
    const consumerSecret = Deno.env.get("MPESA_CONSUMER_SECRET")!;
    const shortcode = Deno.env.get("MPESA_SHORTCODE")!;
    const passkey = Deno.env.get("MPESA_PASSKEY")!;

    if (!consumerKey || !consumerSecret || !shortcode || !passkey) {
      console.error("Missing M-Pesa env vars:", { consumerKey: !!consumerKey, consumerSecret: !!consumerSecret, shortcode: !!shortcode, passkey: !!passkey });
      return new Response(JSON.stringify({ error: "M-Pesa credentials not configured" }), {
        status: 500,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    const auth = btoa(`${consumerKey}:${consumerSecret}`);
    const tokenRes = await fetch(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      { headers: { Authorization: `Basic ${auth}` } }
    );
    const tokenText = await tokenRes.text();
    console.log("Token response status:", tokenRes.status, "body:", tokenText);
    if (!tokenRes.ok) {
      return new Response(JSON.stringify({ error: "Failed to get M-Pesa access token", details: tokenText }), {
        status: 502,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }
    const { access_token } = JSON.parse(tokenText);

    // STK Push
    const timestamp = new Date().toISOString().replace(/[-T:.Z]/g, "").slice(0, 14);
    const password = btoa(`${shortcode}${passkey}${timestamp}`);

    const stkRes = await fetch(
      "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          BusinessShortCode: shortcode,
          Password: password,
          Timestamp: timestamp,
          TransactionType: "CustomerPayBillOnline",
          Amount: Math.ceil(amount),
          PartyA: formattedPhone,
          PartyB: shortcode,
          PhoneNumber: formattedPhone,
          CallBackURL: `${Deno.env.get("SUPABASE_URL")}/functions/v1/mpesa-callback`,
          AccountReference: errand_id.slice(0, 12),
          TransactionDesc: "Errand Payment",
        }),
      }
    );

    const stkText = await stkRes.text();
    console.log("STK response status:", stkRes.status, "body:", stkText);
    if (!stkText) {
      return new Response(JSON.stringify({ error: "Empty response from M-Pesa STK API" }), {
        status: 502,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }
    const stkData = JSON.parse(stkText);

    if (stkData.ResponseCode === "0") {
      // Create payment record
      const serviceClient = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
      );

      await serviceClient.from("payments").insert({
        payer_id: userId,
        payee_id: errand?.runner_id || null,
        errand_id,
        amount,
        method: "mpesa",
        status: "pending",
        transaction_ref: stkData.CheckoutRequestID,
      });

      return new Response(JSON.stringify({ success: true, checkoutRequestId: stkData.CheckoutRequestID }), {
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: stkData.errorMessage || "STK push failed", details: stkData }), {
      status: 400,
      headers: { ...CORS, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("M-Pesa STK error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...CORS, "Content-Type": "application/json" },
    });
  }
});
