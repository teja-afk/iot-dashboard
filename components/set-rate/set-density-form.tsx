"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle2Icon, AlertCircleIcon, Loader2Icon } from "lucide-react"

const PRODUCTS = ["Diesel", "Petrol", "Premium", "Xtra Premium"] as const
type Product = typeof PRODUCTS[number]

interface FormData {
  dispenser_sr_no: string
  nozzle_number: string
  dua: string
  product: Product | ""
  density: string
  ro_area: string
}

interface FormErrors {
  dispenser_sr_no?: string
  nozzle_number?: string
  dua?: string
  product?: string
  density?: string
  ro_area?: string
}

export function SetDensityForm({
  initialDispenserSrNo = "",
  initialNozzleNumber = "",
  initialDua = "",
  initialRoArea = "",
  initialProduct,
  lockDetails = false,
}: {
  initialDispenserSrNo?: string
  initialNozzleNumber?: string
  initialDua?: string
  initialRoArea?: string
  initialProduct?: string
  lockDetails?: boolean
} = {}) {
  const defaultProduct: Product | "" =
    initialProduct && (PRODUCTS as readonly string[]).includes(initialProduct)
      ? (initialProduct as Product)
      : ""
  const [formData, setFormData] = useState<FormData>({
    dispenser_sr_no: initialDispenserSrNo,
    nozzle_number: initialNozzleNumber,
    dua: initialDua,
    product: defaultProduct,
    density: "",
    ro_area: initialRoArea,
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)

  const validateField = (name: keyof FormData, value: string): string | undefined => {
    switch (name) {
      case "dispenser_sr_no":
        if (!value.trim()) return "Dispenser serial number is required"
        if (!/^[A-Za-z0-9]+$/.test(value.trim())) return "Dispenser serial number must be alphanumeric"
        break
      case "nozzle_number":
        if (!value.trim()) return "Nozzle number is required"
        break
      case "dua":
        if (!value.trim()) return "Dispenser unit address (dua) is required"
        break
      case "product":
        if (!value) return "Product is required"
        break
      case "density":
        if (!value.trim()) return "Density is required"
        const densityNum = parseFloat(value)
        if (isNaN(densityNum)) return "Density must be a valid number"
        if (densityNum <= 0) return "Density must be greater than 0"
        if (!/^\d+(\.\d{1,4})?$/.test(value.trim())) return "Density must have up to 4 decimal places"
        break
      case "ro_area":
        if (!value.trim()) return "RO Area is required"
        break
    }
    return undefined
  }

  const isLocked = lockDetails && !!formData.nozzle_number && !!formData.dua
  const lockedFields = isLocked
    ? new Set(["dispenser_sr_no", "nozzle_number", "dua", "product", "ro_area"])
    : new Set<string>()

  const handleChange = (name: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
    const error = lockedFields.has(name) ? undefined : validateField(name, value)
    setErrors((prev) => ({ ...prev, [name]: error }))
    if (submitStatus) setSubmitStatus(null)
  }

  const handleBlur = (name: keyof FormData) => {
    const error = lockedFields.has(name) ? undefined : validateField(name, formData[name])
    setErrors((prev) => ({ ...prev, [name]: error }))
  }

  const validateAll = (): boolean => {
    const newErrors: FormErrors = {}
    let isValid = true
    for (const key of Object.keys(formData) as (keyof FormData)[]) {
      if (lockedFields.has(key)) continue
      const error = validateField(key, formData[key])
      if (error) {
        newErrors[key] = error
        isValid = false
      }
    }
    setErrors(newErrors)
    return isValid
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateAll()) return

    setIsSubmitting(true)
    setSubmitStatus(null)

    try {
      const response = await fetch("/api/set-density", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          DispenserSrNo: formData.dispenser_sr_no.trim(),
          Nza: formData.nozzle_number.trim(),
          Dua: formData.dua.trim(),
          Product: formData.product,
          Density: parseFloat(formData.density),
          RoArea: formData.ro_area.trim(),
        }),
      })

      const result = await response.json()

      if (response.ok && result.success) {
        let message = result.message || "Density saved successfully"
        if (result.external) {
          if (result.external.skipped) {
            message += " (external endpoint not configured)"
          } else if (result.external.success) {
            message += " & sent to external endpoint"
          } else {
            message += ` (external send failed: ${result.external.error})`
          }
        }
        setSubmitStatus({ type: "success", message })
        setFormData((prev) => ({
          dispenser_sr_no: lockDetails ? prev.dispenser_sr_no : "",
          nozzle_number: lockDetails ? prev.nozzle_number : "",
          dua: lockDetails ? prev.dua : "",
          product: "",
          density: "",
          ro_area: lockDetails ? prev.ro_area : "",
        }))
      } else {
        setSubmitStatus({
          type: "error",
          message: result.message || "Failed to save density",
        })
      }
    } catch {
      setSubmitStatus({
        type: "error",
        message: "Network error. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Set Density</CardTitle>
          <CardDescription>
            {isLocked
              ? `Density for nozzle ${formData.nozzle_number} (DUA ${formData.dua}) on dispenser ${formData.dispenser_sr_no}`
              : "Enter dispenser density details for the selected station"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="density-dispenser_sr_no">Dispenser Serial No. <span className="text-red-500">*</span></Label>
                <Input
                  id="density-dispenser_sr_no"
                  placeholder="Enter alphanumeric serial number"
                  value={formData.dispenser_sr_no}
                  onChange={(e) => handleChange("dispenser_sr_no", e.target.value)}
                  onBlur={() => handleBlur("dispenser_sr_no")}
                  className={errors.dispenser_sr_no ? "border-red-500 focus-visible:ring-red-500" : ""}
                  aria-invalid={!!errors.dispenser_sr_no}
                  disabled={isSubmitting || isLocked}
                />
                {errors.dispenser_sr_no && (
                  <p className="text-sm text-red-500" role="alert">{errors.dispenser_sr_no}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="density-nozzle_number">Nozzle Number (nza) <span className="text-red-500">*</span></Label>
                <Input
                  id="density-nozzle_number"
                  placeholder="e.g. 1"
                  value={formData.nozzle_number}
                  onChange={(e) => handleChange("nozzle_number", e.target.value)}
                  onBlur={() => handleBlur("nozzle_number")}
                  className={errors.nozzle_number ? "border-red-500 focus-visible:ring-red-500" : ""}
                  aria-invalid={!!errors.nozzle_number}
                  disabled={isSubmitting || isLocked}
                />
                {errors.nozzle_number && (
                  <p className="text-sm text-red-500" role="alert">{errors.nozzle_number}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="density-dua">Dispenser Unit Address (dua) <span className="text-red-500">*</span></Label>
                <Input
                  id="density-dua"
                  placeholder="e.g. 41"
                  value={formData.dua}
                  onChange={(e) => handleChange("dua", e.target.value)}
                  onBlur={() => handleBlur("dua")}
                  className={errors.dua ? "border-red-500 focus-visible:ring-red-500" : ""}
                  aria-invalid={!!errors.dua}
                  disabled={isSubmitting || isLocked}
                />
                {errors.dua && (
                  <p className="text-sm text-red-500" role="alert">{errors.dua}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="density-product">Product <span className="text-red-500">*</span></Label>
                <Select
                  value={formData.product}
                  onValueChange={(value: string | null) => handleChange("product", value ?? "")}
                  disabled={isSubmitting || isLocked}
                >
                  <SelectTrigger
                    className={errors.product ? "border-red-500 focus-visible:ring-red-500" : ""}
                    aria-invalid={!!errors.product}
                  >
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {PRODUCTS.map((product) => (
                      <SelectItem key={product} value={product}>
                        {product}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.product && (
                  <p className="text-sm text-red-500" role="alert">{errors.product}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="density-density">Density (kg/L) <span className="text-red-500">*</span></Label>
                <Input
                  id="density-density"
                  type="text"
                  inputMode="decimal"
                  placeholder="Enter density (e.g., 0.8350)"
                  value={formData.density}
                  onChange={(e) => handleChange("density", e.target.value)}
                  onBlur={() => handleBlur("density")}
                  className={errors.density ? "border-red-500 focus-visible:ring-red-500" : ""}
                  aria-invalid={!!errors.density}
                  disabled={isSubmitting}
                />
                {errors.density && (
                  <p className="text-sm text-red-500" role="alert">{errors.density}</p>
                )}
                <p className="text-xs text-muted-foreground">Up to 4 decimal places</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="density-ro_area">RO Area <span className="text-red-500">*</span></Label>
                <Input
                  id="density-ro_area"
                  placeholder="Enter RO area"
                  value={formData.ro_area}
                  onChange={(e) => handleChange("ro_area", e.target.value)}
                  onBlur={() => handleBlur("ro_area")}
                  className={errors.ro_area ? "border-red-500 focus-visible:ring-red-500" : ""}
                  aria-invalid={!!errors.ro_area}
                  disabled={isSubmitting || isLocked}
                />
                {errors.ro_area && (
                  <p className="text-sm text-red-500" role="alert">{errors.ro_area}</p>
                )}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={isSubmitting} className="min-w-[160px]">
                {isSubmitting ? (
                  <>
                    <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Density"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {submitStatus && (
        <Alert className={submitStatus.type === "success" ? "border-green-500" : "border-red-500"}>
          {submitStatus.type === "success" ? (
            <CheckCircle2Icon className="h-4 w-4 text-green-500" />
          ) : (
            <AlertCircleIcon className="h-4 w-4 text-red-500" />
          )}
          <AlertDescription className={submitStatus.type === "success" ? "text-green-700" : "text-red-700"}>
            {submitStatus.message}
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
