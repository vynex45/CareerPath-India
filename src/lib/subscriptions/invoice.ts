import { PaymentRecord } from "./types";

export function generateInvoiceHTML(payment: PaymentRecord, studentName?: string, studentEmail?: string): string {
  const formattedDate = new Date(payment.createdAt).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const baseAmount = payment.amount - payment.taxAmount;
  const cgst = (payment.taxAmount / 2).toFixed(2);
  const sgst = (payment.taxAmount / 2).toFixed(2);

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Invoice - ${payment.invoiceNumber}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #202033;
      background: #FFFFFF;
      padding: 40px;
      max-width: 800px;
      margin: 0 auto;
      line-height: 1.5;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #EEE8DF;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .brand-title {
      font-size: 24px;
      font-weight: 700;
      color: #202033;
    }
    .brand-title span {
      color: #FF8317;
    }
    .invoice-title {
      font-size: 28px;
      font-weight: 800;
      color: #202033;
      text-align: right;
    }
    .meta-box {
      display: flex;
      justify-content: space-between;
      margin-bottom: 30px;
    }
    .meta-column h4 {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #70738A;
      margin-bottom: 6px;
    }
    .meta-column p {
      margin: 0;
      font-size: 14px;
      font-weight: 500;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 30px;
    }
    th {
      background: #FFFCF7;
      border-bottom: 1px solid #EEE8DF;
      text-align: left;
      padding: 12px 16px;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #70738A;
    }
    td {
      padding: 14px 16px;
      border-bottom: 1px solid #EEE8DF;
      font-size: 14px;
    }
    .summary-table {
      width: 320px;
      margin-left: auto;
    }
    .summary-table td {
      border: none;
      padding: 6px 16px;
    }
    .total-row td {
      border-top: 2px solid #202033;
      font-size: 18px;
      font-weight: 700;
      color: #202033;
      padding-top: 12px;
    }
    .paid-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 9999px;
      background: #DCFCE7;
      color: #166534;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .footer {
      border-top: 1px solid #EEE8DF;
      margin-top: 40px;
      padding-top: 20px;
      text-align: center;
      font-size: 12px;
      color: #70738A;
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand-title">CareerPath <span>India</span></div>
      <p style="font-size: 12px; color: #70738A; margin-top: 4px;">
        CareerPath India EdTech Services Pvt. Ltd.<br>
        GSTIN: 27AABCC1234F1Z9<br>
        Pune & New Delhi, India
      </p>
    </div>
    <div>
      <div class="invoice-title">TAX INVOICE</div>
      <p style="text-align: right; margin-top: 4px;">
        <span class="paid-badge">PAID</span>
      </p>
    </div>
  </div>

  <div class="meta-box">
    <div class="meta-column">
      <h4>Billed To</h4>
      <p>${studentName || "CareerPath Student"}</p>
      <p style="color: #70738A; font-size: 13px;">${studentEmail || "support@careerpathindia.in"}</p>
      <p style="color: #70738A; font-size: 13px;">India</p>
    </div>
    <div class="meta-column" style="text-align: right;">
      <h4>Invoice Number</h4>
      <p>${payment.invoiceNumber}</p>
      <h4 style="margin-top: 12px;">Invoice Date</h4>
      <p>${formattedDate}</p>
      <h4 style="margin-top: 12px;">Payment Method</h4>
      <p>${payment.paymentMethod} (${payment.razorpayPaymentId})</p>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th>Billing Period</th>
        <th style="text-align: right;">Rate</th>
        <th style="text-align: right;">Amount (INR)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>
          <strong>CareerPath ${payment.planName} Plan</strong><br>
          <span style="font-size: 12px; color: #70738A;">
            Full access to career roadmaps, college discovery & AI assessments
          </span>
        </td>
        <td>${payment.billingCycle === "yearly" ? "1 Year (Annual)" : "1 Month"}</td>
        <td style="text-align: right;">₹${baseAmount.toFixed(2)}</td>
        <td style="text-align: right;">₹${baseAmount.toFixed(2)}</td>
      </tr>
    </tbody>
  </table>

  <table class="summary-table">
    <tr>
      <td style="color: #70738A;">Subtotal</td>
      <td style="text-align: right; font-weight: 600;">₹${baseAmount.toFixed(2)}</td>
    </tr>
    <tr>
      <td style="color: #70738A;">CGST (9%)</td>
      <td style="text-align: right; font-weight: 600;">₹${cgst}</td>
    </tr>
    <tr>
      <td style="color: #70738A;">SGST (9%)</td>
      <td style="text-align: right; font-weight: 600;">₹${sgst}</td>
    </tr>
    <tr class="total-row">
      <td>Total Paid</td>
      <td style="text-align: right;">₹${payment.amount.toFixed(2)}</td>
    </tr>
  </table>

  <div class="footer">
    <p>This is a computer-generated invoice and requires no physical signature.</p>
    <p>Questions? Contact student counseling support at <strong>support@careerpathindia.in</strong> or call toll-free +91 (800) 123-4567.</p>
  </div>
</body>
</html>
  `;
}

export function downloadInvoice(payment: PaymentRecord, studentName?: string, studentEmail?: string): void {
  const html = generateInvoiceHTML(payment, studentName, studentEmail);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `CareerPath_${payment.invoiceNumber}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
