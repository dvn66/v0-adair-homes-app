"use client"

import { useState } from "react"
import { PrintSelectionSheet } from "@/components/print-selection-sheet"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function PrintSelectionsPage() {
  const [customerInfo, setCustomerInfo] = useState({
    customerName: "",
    projectName: "",
    builderName: "Adair Homes",
  })

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Catalog
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-balance">Print Selection Sheet</h1>
              <p className="text-muted-foreground mt-1 text-pretty">
                Generate a professional selection sheet for customer approval
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Customer Information Form */}
          <Card className="no-print">
            <CardHeader>
              <CardTitle>Project Information</CardTitle>
              <CardDescription>Enter customer and project details for the selection sheet</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="customerName">Customer Name</Label>
                  <Input
                    id="customerName"
                    value={customerInfo.customerName}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, customerName: e.target.value })}
                    placeholder="Enter customer name"
                  />
                </div>
                <div>
                  <Label htmlFor="projectName">Project Name</Label>
                  <Input
                    id="projectName"
                    value={customerInfo.projectName}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, projectName: e.target.value })}
                    placeholder="Enter project name"
                  />
                </div>
                <div>
                  <Label htmlFor="builderName">Builder Name</Label>
                  <Input
                    id="builderName"
                    value={customerInfo.builderName}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, builderName: e.target.value })}
                    placeholder="Enter builder name"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Print Selection Sheet */}
          <PrintSelectionSheet
            customerName={customerInfo.customerName}
            projectName={customerInfo.projectName}
            builderName={customerInfo.builderName}
          />
        </div>
      </div>
    </div>
  )
}
