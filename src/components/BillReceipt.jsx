function BillReceipt({ bill, onClose }) {
  if (!bill) return null;

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="receipt-overlay">

      <div className="receipt-container">

        {/* 80MM RECEIPT */}
        <div className="thermal-receipt" id="print-bill">

          {/* HEADER */}
          <div className="thermal-header">

            <h1>MEDICAL STORE</h1>

            <h2>MEDICAL</h2>

            <p>Medicine & Healthcare</p>

          </div>

          <div className="thermal-line">
            --------------------------------
          </div>

          {/* BILL INFO */}
          <div className="thermal-info">

            <div>
              <span>Bill No:</span>
              <strong>{bill.billNumber}</strong>
            </div>

            <div>
              <span>Date:</span>
              <strong>
                {formatDate(bill.createdAt)}
              </strong>
            </div>

          </div>

          <div className="thermal-line">
            --------------------------------
          </div>

          {/* CUSTOMER */}
          <div className="thermal-customer">

            <strong>CUSTOMER</strong>

            <p>
              Name:{" "}
              {bill.customerName ||
                "Walk-in Customer"}
            </p>

            {bill.customerMobile && (
              <p>
                Mobile: {bill.customerMobile}
              </p>
            )}

          </div>

          <div className="thermal-line">
            --------------------------------
          </div>

          {/* ITEMS */}
          <table className="thermal-items">

            <thead>

              <tr>
                <th>Medicine</th>
                <th>Qty</th>
                <th>Rate</th>
                <th>Amt</th>
              </tr>

            </thead>

            <tbody>

              {bill.items.map(
                (item, index) => (

                  <tr key={index}>

                    <td>
                      {item.name}

                      {item.batchNumber && (
                        <small>
                          Batch:{" "}
                          {item.batchNumber}
                        </small>
                      )}
                    </td>

                    <td>
                      {item.quantity}
                    </td>

                    <td>
                      ₹
                      {Number(
                        item.sellingPrice
                      ).toFixed(2)}
                    </td>

                    <td>
                      ₹
                      {Number(
                        item.amount
                      ).toFixed(2)}
                    </td>

                  </tr>

                )
              )}

            </tbody>

          </table>

          <div className="thermal-line">
            --------------------------------
          </div>

          {/* SUMMARY */}
          <div className="thermal-summary">

            <div>
              <span>Subtotal</span>
              <strong>
                ₹
                {Number(
                  bill.subtotal
                ).toFixed(2)}
              </strong>
            </div>

            <div>
              <span>Discount</span>
              <strong>
                - ₹
                {Number(
                  bill.discount
                ).toFixed(2)}
              </strong>
            </div>

            <div className="thermal-total">

              <span>TOTAL</span>

              <strong>
                ₹
                {Number(
                  bill.totalAmount
                ).toFixed(2)}
              </strong>

            </div>

          </div>

          <div className="thermal-line">
            --------------------------------
          </div>

          {/* PAYMENT */}
<div className="thermal-payment">

  <div>
    <span>Payment</span>
    <strong>{bill.paymentType}</strong>
  </div>

  <div>
    <span>Status</span>

    <strong
      className={
        bill.paymentStatus === "PAID"
          ? "thermal-paid"
          : "thermal-pending"
      }
    >
      {bill.paymentStatus}
    </strong>
  </div>

  {bill.paidVia && (
    <div>
      <span>Paid Via</span>
      <strong>{bill.paidVia}</strong>
    </div>
  )}

  {bill.paidAt && (
    <div>
      <span>Paid Date</span>
      <strong>{formatDate(bill.paidAt)}</strong>
    </div>
  )}

</div>

          <div className="thermal-line">
            --------------------------------
          </div>

          {/* FOOTER */}
          <div className="thermal-footer">

            <strong>
              THANK YOU!
            </strong>

            <p>
              Visit Again 🙏
            </p>

            <small>
              Please keep this bill
              for your records.
            </small>

          </div>

        </div>

        {/* BUTTONS */}
        <div className="receipt-actions">

          <button
            className="print-receipt-button"
            onClick={() =>
              window.print()
            }
          >
            🖨️ Print Bill
          </button>

          <button
            className="close-receipt-button"
            onClick={onClose}
          >
            Close
          </button>

        </div>

      </div>

    </div>
  );
}

export default BillReceipt;