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
    const {
      DispenserSrNo, Nza, Dua, Product, Rate, RoArea,
      dispenser_sr_no, nozzle_number, nozzle_id, dua, product, rate, ro_area,
    } = body

    const dispenserSrNo = DispenserSrNo ?? dispenser_sr_no
    const productValue = Product ?? product
    const rateValue = Rate ?? rate
    const roArea = RoArea ?? ro_area
    const nza = Nza ?? nozzle_id ?? nozzle_number
    const duaValue = Dua ?? dua

    if (!dispenserSrNo || !productValue || rateValue === undefined || !roArea) {
      return NextResponse.json(
        { success: false, message: "All fields are required" },
        { status: 400 }
      )
    }

    if (!nza) {
      return NextResponse.json(
        { success: false, message: "Nozzle number (Nza) is required" },
        { status: 400 }
      )
    }

    if (typeof rateValue !== "number" || rateValue <= 0) {
      return NextResponse.json(
        { success: false, message: "Rate must be a positive number" },
        { status: 400 }
      )
    }

    if (!/^\d+(\.\d{1,2})?$/.test(rateValue.toString())) {
      return NextResponse.json(
        { success: false, message: "Rate must have up to 2 decimal places" },
        { status: 400 }
      )
    }

    const database = await getMongoDatabase()
    const collection = database.collection("SetRate")

    const now = new Date().toISOString()
    const duaValueStr = typeof duaValue === "string" ? duaValue.trim() : ""

    const document = {
      DispenserSrNo: String(dispenserSrNo).trim(),
      Nza: String(nza).trim(),
      Dua: duaValueStr,
      Product: productValue,
      Rate: parseFloat(rateValue.toFixed(2)),
      RoArea: String(roArea).trim(),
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