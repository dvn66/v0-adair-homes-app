"use client"

import { useCart } from "@/lib/cart-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Printer, Download } from "lucide-react"
import { format } from "date-fns"

interface PrintSelectionSheetProps {
  customerName?: string
  projectName?: string
  builderName?: string
}

export function PrintSelectionSheet({
  customerName = "Customer Name",
  projectName = "Project Name",
  builderName = "Adair Homes",
}: PrintSelectionSheetProps) {
  const { state, getTotalItems, getTotalPrice } = useCart()

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPDF = () => {
    // Create a new window with the print content
    const printWindow = window.open("", "_blank")
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Selection Sheet - ${projectName}</title>
            <style>
              ${getPrintStyles()}
            </style>
          </head>
          <body>
            ${document.querySelector(".print-content")?.innerHTML || ""}
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }
  }

  const getPrintStyles = () => `
    @media print {
      body { 
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 12px;
        line-height: 1.4;
        color: #000;
        background: #fff;
        margin: 0;
        padding: 20px;
      }
      .no-print { display: none !important; }
      .print-break { page-break-after: always; }
      .print-avoid-break { page-break-inside: avoid; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
      th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
      th { background-color: #f5f5f5; font-weight: bold; }
      .header { margin-bottom: 30px; }
      .logo { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
      .project-info { margin-bottom: 20px; }
      .summary { background-color: #f9f9f9; padding: 15px; margin: 20px 0; }
      .signature-section { margin-top: 40px; }
      .signature-line { border-bottom: 1px solid #000; width: 300px; margin: 20px 0 5px 0; }
    }
    
    @media screen {
      .print-content {
        max-width: 8.5in;
        margin: 0 auto;
        background: white;
        padding: 1in;
        box-shadow: 0 0 10px rgba(0,0,0,0.1);
      }
    }
  `

  if (state.items.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <p className="text-muted-foreground">No selections to print. Add items to your cart first.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Print Controls */}
      <div className="no-print flex items-center gap-4">
        <Button onClick={handlePrint} className="flex items-center gap-2">
          <Printer className="h-4 w-4" />
          Print Selection Sheet
        </Button>
        <Button variant="outline" onClick={handleDownloadPDF} className="flex items-center gap-2 bg-transparent">
          <Download className="h-4 w-4" />
          Download PDF
        </Button>
      </div>

      {/* Print Content */}
      <div className="print-content">
        <style dangerouslySetInnerHTML={{ __html: getPrintStyles() }} />

        {/* Header */}
        <div className="header">
          <div className="logo">{builderName}</div>
          <div className="text-lg font-semibold">Home Options Selection Sheet</div>
          <div className="text-sm text-muted-foreground">
            Generated on {format(new Date(), "MMMM d, yyyy 'at' h:mm a")}
          </div>
        </div>

        {/* Project Information */}
        <div className="project-info print-avoid-break">
          <h2 className="text-xl font-bold mb-4">Project Information</h2>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <strong>Customer Name:</strong>
              <div className="signature-line"></div>
              <div className="text-sm text-muted-foreground">{customerName}</div>
            </div>
            <div>
              <strong>Project Name:</strong>
              <div className="signature-line"></div>
              <div className="text-sm text-muted-foreground">{projectName}</div>
            </div>
            <div>
              <strong>Date:</strong>
              <div className="signature-line"></div>
              <div className="text-sm text-muted-foreground">{format(new Date(), "MM/dd/yyyy")}</div>
            </div>
            <div>
              <strong>Sales Representative:</strong>
              <div className="signature-line"></div>
            </div>
          </div>
        </div>

        {/* Selection Summary */}
        <div className="summary print-avoid-break">
          <h3 className="font-bold mb-2">Selection Summary</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold">{getTotalItems()}</div>
              <div className="text-sm">Total Items</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{state.items.length}</div>
              <div className="text-sm">Product Types</div>
            </div>
            <div>
              <div className="text-2xl font-bold">${getTotalPrice().toLocaleString()}</div>
              <div className="text-sm">Total Value</div>
            </div>
          </div>
        </div>

        {/* Detailed Selections */}
        <div className="selections">
          <h2 className="text-xl font-bold mb-4">Selected Options</h2>

          <table className="w-full">
            <thead>
              <tr>
                <th className="text-left">Product</th>
                <th className="text-left">Brand</th>
                <th className="text-left">Option Code</th>
                <th className="text-left">Finish</th>
                <th className="text-center">Qty</th>
                <th className="text-right">Unit Price</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {state.items.map((item, index) => (
                <tr key={item.id} className="print-avoid-break">
                  <td>
                    <div className="font-medium">{item.product_name}</div>
                    {item.notes && <div className="text-xs text-muted-foreground mt-1">Notes: {item.notes}</div>}
                  </td>
                  <td>{item.product_brand || "-"}</td>
                  <td>{item.product_option_code || "-"}</td>
                  <td>{item.selected_finish || "-"}</td>
                  <td className="text-center">{item.quantity}</td>
                  <td className="text-right">{item.price ? `$${item.price.toLocaleString()}` : "-"}</td>
                  <td className="text-right font-medium">
                    {item.price ? `$${(item.price * item.quantity).toLocaleString()}` : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-black">
                <td colSpan={6} className="text-right font-bold">
                  Total:
                </td>
                <td className="text-right font-bold text-lg">${getTotalPrice().toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Terms and Conditions */}
        <div className="terms print-avoid-break mt-8">
          <h3 className="font-bold mb-3">Terms and Conditions</h3>
          <div className="text-sm space-y-2">
            <p>• All selections are subject to availability and may require lead time for special orders.</p>
            <p>• Prices are subject to change without notice and will be confirmed at time of order.</p>
            <p>• Custom finishes or modifications may incur additional charges.</p>
            <p>• Final selections must be confirmed before construction begins.</p>
            <p>• Changes to selections after construction has started may result in additional costs and delays.</p>
          </div>
        </div>

        {/* Signature Section */}
        <div className="signature-section print-break">
          <h3 className="font-bold mb-4">Approvals</h3>
          <div className="grid grid-cols-2 gap-8">
            <div>
              <div className="mb-4">
                <strong>Customer Signature:</strong>
                <div className="signature-line mt-2"></div>
                <div className="text-sm text-muted-foreground mt-1">Date: ___________</div>
              </div>
              <div>
                <strong>Print Name:</strong>
                <div className="signature-line mt-2"></div>
              </div>
            </div>
            <div>
              <div className="mb-4">
                <strong>Builder Representative:</strong>
                <div className="signature-line mt-2"></div>
                <div className="text-sm text-muted-foreground mt-1">Date: ___________</div>
              </div>
              <div>
                <strong>Print Name:</strong>
                <div className="signature-line mt-2"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground mt-8 pt-4 border-t">
          <p>{builderName} • Custom Home Builder • www.adairhomes.com</p>
          <p>This document contains confidential and proprietary information.</p>
        </div>
      </div>
    </div>
  )
}
