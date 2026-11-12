function RecentSales() {
  const sales = [
    {
      bill: "#1025",
      customer: "Ahmed",
      payment: "Cash",
      amount: "₹500",
      status: "Paid",
    },
    {
      bill: "#1024",
      customer: "Rahul",
      payment: "Online",
      amount: "₹250",
      status: "Paid",
    },
    {
      bill: "#1023",
      customer: "Sameer",
      payment: "Udhaar",
      amount: "₹750",
      status: "Pending",
    },
  ];

  return (
    <div className="dashboard-card">
      <div className="card-header">
        <div>
          <h3>Recent Sales</h3>
          <p>Latest transactions</p>
        </div>

        <button className="view-button">
          View All
        </button>
      </div>

      <div className="sales-table">
        <div className="table-row table-head">
          <span>Bill</span>
          <span>Customer</span>
          <span>Payment</span>
          <span>Amount</span>
          <span>Status</span>
        </div>

        {sales.map((sale) => (
          <div className="table-row" key={sale.bill}>
            <span>{sale.bill}</span>
            <span>{sale.customer}</span>
            <span>{sale.payment}</span>
            <span>{sale.amount}</span>

            <span
              className={
                sale.status === "Paid"
                  ? "status paid"
                  : "status pending"
              }
            >
              {sale.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RecentSales;