import { NextRequest, NextResponse } from "next/server"
import { getMongoDatabase } from "@/lib/mongodb"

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
    const { dispenser_sr_no, product, rate, ro_area } = body

    if (!dispenser_sr_no || !product || rate === undefined || !ro_area) {
      return NextResponse.json(
        { success: false, message: "All fields are required" },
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
    const collection = database.collection("dispenser_rates")

    const document = {
      dispenser_sr_no: dispenser_sr_no.trim(),
      product,
      rate: parseFloat(rate.toFixed(2)),
      ro_area: ro_area.trim(),
      created_at: new Date(),
      updated_at: new Date(),
    }

    const result = await collection.insertOne(document)

    return NextResponse.json({
      success: true,
      message: "Rate saved successfully",
      data: {
        ...document,
        _id: result.insertedId.toString(),
      },
    })
  } catch (error) {
    console.error("Error saving rate:", error)
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}