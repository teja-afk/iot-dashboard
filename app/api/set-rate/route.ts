import { NextRequest, NextResponse } from "next/server"
import { getMongoDatabase } from "@/lib/mongodb"

const EXTERNAL_ENDPOINT = process.env.SET_RATE_EXTERNAL_ENDPOINT

async function sendToExternalEndpoint(data: Record<string, unknown>) {
  if (!EXTERNAL_ENDPOINT) {
    console.log("External endpoint not configured, skipping external send")
    return { success: true, skipped: true }
  }

  try {
    const response = await fetch(EXTERNAL_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const text = await response.text()
      console.error("External endpoint error:", response.status, text)
      return { success: false, error: `HTTP ${response.status}: ${text}` }
    }

    return { success: true }
  } catch (error) {
    console.error("Failed to send to external endpoint:", error)
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" }
  }
}

export async function POST(request: NextRequest) {
  try {
    let body
    try {
      body = await request.json()
    } catch (e) {
      console.error("JSON parse error:", e)
      return NextResponse.json(
        { success: false, message: "Invalid JSON body" },
        { status: 400 }
      )
    }
    console.log("Parsed body:", body)
    const { dispenser_sr_no, nozzle_number, dua, nozzle_id, product, rate, ro_area } = body

    if (!dispenser_sr_no || !product || rate === undefined || !ro_area) {
      return NextResponse.json(
        { success: false, message: "All fields are required" },
        { status: 400 }
      )
    }

    // nozzle_id carries only the NZA value; dua is a separate field.
    const nza =
      (typeof nozzle_id === "string" && nozzle_id.trim()) ||
      (typeof nozzle_number === "string" ? nozzle_number.trim() : "")
    const resolvedDua = (typeof dua === "string" && dua.trim()) || ""
    if (!nza) {
      return NextResponse.json(
        { success: false, message: "Nozzle number (nza) is required" },
        { status: 400 }
      )
    }

    if (typeof rate !== "number" || rate <= 0) {
      return NextResponse.json(
        { success: false, message: "Rate must be a positive number" },
        { status: 400 }
      )
    }

    if (!/^\d+(\.\d{1,2})?$/.test(rate.toString())) {
      return NextResponse.json(
        { success: false, message: "Rate must have up to 2 decimal places" },
        { status: 400 }
      )
    }

    const database = await getMongoDatabase()
    const collection = database.collection("SetRate")

    const now = new Date().toISOString()

    const document = {
      DispenserSrNo: dispenser_sr_no.trim(),
      Nza: nza,
      Dua: resolvedDua,
      product,
      Rate: parseFloat(rate.toFixed(2)),
      RoArea: ro_area.trim(),
      CreatedAt: now,
      UpdatedAt: now,
    }

    const result = await collection.insertOne(document)

    const savedData = {
      ...document,
      _id: result.insertedId.toString(),
    }

    // Send to external endpoint (async, don't block response)
    const externalResult = await sendToExternalEndpoint(savedData)

    return NextResponse.json({
      success: true,
      message: "Rate saved successfully",
      data: savedData,
      external: externalResult,
    })
  } catch (error) {
    console.error("Error saving rate:", error)
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}