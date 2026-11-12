
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";


function Udhaar() {
  const [bills, setBills] = useState([]);
  const [search, setSearch] = useState("");
  const [paymentMethods, setPaymentMethods] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);


  // Customer history states
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerHistory, setCustomerHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const API = "https://noor-e-madina-medical-backend.onrender.com/api/bills";
  const token = localStorage.getItem("token");

  // Fetch all bills
  const fetchUdhaar = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load bills");
      }

      const udhaarBills = data.filter(
        (bill) => bill.paymentType === "Udhaar"
      );

      setBills(udhaarBills);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUdhaar();
  }, []);

  // Only pending bills
  const pendingBills = bills.filter(
    (bill) => bill.paymentStatus === "PENDING"
  );

  // Calculate total outstanding
  const totalOutstanding = pendingBills.reduce(
    (total, bill) => total + Number(bill.totalAmount || 0),
    0
  );

  // Create unique customer list
  const customerMap = new Map();

  bills.forEach((bill) => {
    const mobile = bill.customerMobile?.trim();

    if (!mobile) return;

    if (!customerMap.has(mobile)) {
      customerMap.set(mobile, {
        name: bill.customerName,
        mobile,
        totalUdhaar: 0,
        totalPaid: 0,
        outstanding: 0,
        billCount: 0,
      });
    }

    const customer = customerMap.get(mobile);
    const amount = Number(bill.totalAmount || 0);

    customer.totalUdhaar += amount;
    customer.billCount += 1;

    if (bill.paymentStatus === "PAID") {
      customer.totalPaid += amount;
    } else {
      customer.outstanding += amount;
    }
  });

  const customers = Array.from(customerMap.values());

  const filteredCustomers = customers.filter((customer) => {
    const text = search.toLowerCase();

    return (
      customer.name?.toLowerCase().includes(text) ||
      customer.mobile.includes(text)
    );
  });

  // Mark Udhaar as paid
  const markAsPaid = async (billId) => {
    const paidVia = paymentMethods[billId] || "Cash";

    const confirmed = window.confirm(
      `Confirm payment through ${paidVia}?`
    );

    if (!confirmed) return;

    try {
      setMessage("");
      setError("");

      const response = await fetch(`${API}/${billId}/pay`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ paidVia }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Payment update failed");
      }

      setMessage("Udhaar payment received successfully!");

      await fetchUdhaar();

      if (selectedCustomer) {
        await fetchCustomerHistory(selectedCustomer.mobile);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Fetch customer-wise history
  const fetchCustomerHistory = async (mobile) => {
    try {
      setHistoryLoading(true);
      setHistoryError("");
      setCustomerHistory(null);

      const response = await fetch(
        `${API}/udhaar/customer/${encodeURIComponent(mobile)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load customer history"
        );
      }

      setCustomerHistory(data);
    } catch (err) {
      setHistoryError(err.message);
    } finally {
      setHistoryLoading(false);
    }
  };

  // Open customer history
  const viewCustomerHistory = (customer) => {
    setSelectedCustomer(customer);
    fetchCustomerHistory(customer.mobile);
  };

  // Close history
  const closeCustomerHistory = () => {
    setSelectedCustomer(null);
    setCustomerHistory(null);
    setHistoryError("");
  };

  // Search pending bills
  const filteredBills = pendingBills.filter((bill) => {
    const text = search.toLowerCase();

    return (
      bill.billNumber?.toLowerCase().includes(text) ||
      bill.customerName?.toLowerCase().includes(text) ||
      bill.customerMobile?.includes(text)
    );
  });
   const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="app">

       {/* =================================
          MOBILE SIDEBAR OVERLAY
      ================================= */}

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
        />
      )}


      {/* =================================
          SIDEBAR
      ================================= */}

      <div
        className={`sidebar-wrapper ${
          sidebarOpen
            ? "sidebar-open"
            : ""
        }`}
      >

        <Sidebar
          onNavigate={closeSidebar}
          onClose={closeSidebar}
        />

      </div>

      <div className="main-area">
        {/* TOP NAVBAR */}
       <Navbar
          onMenuClick={() =>
            setSidebarOpen(true)
          }
        />

        <main className="content udhaar-page">

          <div className="sales-header">
            <div>
              <h1>Udhaar Management</h1>
              <p>Manage pending customer payments
              </p>
            </div>

            <button
              className="sales-refresh-button"
              onClick={fetchUdhaar}
            >
              ↻ Refresh
            </button>
          </div>








          {/* PAGE HEADER */}
          {/* <div className="page-header">
            <div>
              <h1>Udhaar Management</h1>
              <p>Manage pending customer payments</p>
            </div>
             <button
              className="refresh-alert-button"
              onClick={fetchUdhaar}
            >
              ↻ Refresh
            </button>
          </div> */}

          {message && (
            <div className="success-message">{message}</div>
          )}

          {error && (
            <div className="error-message">{error}</div>
          )}

          {/* SUMMARY */}
          <div className="udhaar-summary">

            <div className="udhaar-summary-card">
              <span>Total Pending Bills</span>
              <h2>{pendingBills.length}</h2>
            </div>

            <div className="udhaar-summary-card outstanding">
              <span>Total Outstanding</span>
              <h2>₹{totalOutstanding.toFixed(2)}</h2>
            </div>

            <div className="udhaar-summary-card">
              <span>Total Customers</span>
              <h2>{customers.length}</h2>
            </div>

          </div>

          {/* CUSTOMER HISTORY SECTION */}
          <div className="udhaar-table-container customer-history-section">

            <div className="udhaar-toolbar">
              <div>
                <h3>Customer Udhaar History</h3>
                <p>View complete payment history customer-wise</p>
              </div>

              <input
                type="text"
                placeholder="Search customer or mobile..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {loading ? (
              <p>Loading customers...</p>
            ) : filteredCustomers.length === 0 ? (
              <div className="empty-udhaar">
                <h3>No Customers Found</h3>
                <p>No Udhaar customers with mobile numbers available.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="udhaar-table">
                  <thead>
                    <tr>
                      <th>Customer Name</th>
                      <th>Mobile</th>
                      <th>Total Bills</th>
                      <th>Total Udhaar</th>
                      <th>Paid</th>
                      <th>Outstanding</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCustomers.map((customer) => (
                      <tr key={customer.mobile}>
                        <td>{customer.name}</td>
                        <td>{customer.mobile}</td>
                        <td>{customer.billCount}</td>

                        <td>
                          ₹{customer.totalUdhaar.toFixed(2)}
                        </td>

                        <td className="paid-amount">
                          ₹{customer.totalPaid.toFixed(2)}
                        </td>

                        <td className="udhaar-amount">
                          ₹{customer.outstanding.toFixed(2)}
                        </td>

                        <td>
                          <button
                            className="paid-btn"
                            onClick={() =>
                              viewCustomerHistory(customer)
                            }
                          >
                            View History
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* CUSTOMER HISTORY DETAILS */}
          {selectedCustomer && (
            <div className="udhaar-table-container customer-history-details">

              <div className="udhaar-toolbar">
                <div>
                  <h3>Customer Complete History</h3>
                  <p>
                    {selectedCustomer.name} - {selectedCustomer.mobile}
                  </p>
                </div>

                <button
                  className="refresh-btn"
                  onClick={closeCustomerHistory}
                >
                  Close
                </button>
              </div>

              {historyLoading ? (
                <p>Loading customer history...</p>
              ) : historyError ? (
                <div className="error-message">
                  {historyError}
                </div>
              ) : customerHistory ? (
                <>
                  {/* CUSTOMER SUMMARY */}
                  <div className="udhaar-summary">

                    <div className="udhaar-summary-card">
                      <span>Total Udhaar</span>
                      <h2>
                        ₹{customerHistory.summary.totalUdhaar.toFixed(2)}
                      </h2>
                    </div>

                    <div className="udhaar-summary-card">
                      <span>Total Paid</span>
                      <h2 className="paid-amount">
                        ₹{customerHistory.summary.totalPaid.toFixed(2)}
                      </h2>
                    </div>

                    <div className="udhaar-summary-card outstanding">
                      <span>Outstanding Amount</span>
                      <h2>
                        ₹{customerHistory.summary.outstandingAmount.toFixed(2)}
                      </h2>
                    </div>

                  </div>

                  {/* BILL HISTORY TABLE */}
                  <div className="table-responsive">
                    <table className="udhaar-table">
                      <thead>
                        <tr>
                          <th>Bill Number</th>
                          <th>Date</th>
                          <th>Medicines</th>
                          <th>Amount</th>
                          <th>Status</th>
                          <th>Paid Via</th>
                          <th>Paid Date</th>
                        </tr>
                      </thead>

                      <tbody>
                        {customerHistory.bills.map((bill) => (
                          <tr key={bill._id}>
                            <td>{bill.billNumber}</td>

                            <td>
                              {new Date(
                                bill.createdAt
                              ).toLocaleDateString("en-IN")}
                            </td>

                            <td>
                              {bill.items?.map((item) => item.name).join(", ")}
                            </td>

                            <td>
                              ₹{Number(bill.totalAmount).toFixed(2)}
                            </td>

                            <td>
                              <span
                                className={
                                  bill.paymentStatus === "PAID"
                                    ? "status-paid"
                                    : "status-pending"
                                }
                              >
                                {bill.paymentStatus}
                              </span>
                            </td>

                            <td>
                              {bill.paymentStatus === "PAID"
                                ? bill.paidVia || "Cash"
                                : "-"}
                            </td>

                            <td>
                              {bill.paidAt
                                ? new Date(
                                    bill.paidAt
                                  ).toLocaleDateString("en-IN")
                                : "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : null}
            </div>
          )}

          {/* PENDING PAYMENTS SECTION */}
          <div className="udhaar-table-container">

            <div className="udhaar-toolbar">
              <div>
                <h3>Pending Payments</h3>
                <p>Collect outstanding customer payments</p>
              </div>
            </div>

            {loading ? (
              <p>Loading Udhaar bills...</p>
            ) : filteredBills.length === 0 ? (
              <div className="empty-udhaar">
                <h3>No Pending Udhaar</h3>
                <p>There are no outstanding customer payments.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="udhaar-table">
                  <thead>
                    <tr>
                      <th>Bill Number</th>
                      <th>Customer</th>
                      <th>Mobile</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Payment Method</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBills.map((bill) => (
                      <tr key={bill._id}>
                        <td>{bill.billNumber}</td>
                        <td>{bill.customerName}</td>
                        <td>{bill.customerMobile || "-"}</td>

                        <td>
                          {new Date(
                            bill.createdAt
                          ).toLocaleDateString("en-IN")}
                        </td>

                        <td className="udhaar-amount">
                          ₹{Number(bill.totalAmount).toFixed(2)}
                        </td>

                        <td>
                          <select
                            value={paymentMethods[bill._id] || "Cash"}
                            onChange={(e) =>
                              setPaymentMethods((prev) => ({
                                ...prev,
                                [bill._id]: e.target.value,
                              }))
                            }
                          >
                            <option value="Cash">Cash</option>
                            <option value="Online">Online</option>
                          </select>
                        </td>

                        <td>
                          <button
                            className="paid-btn"
                            onClick={() => markAsPaid(bill._id)}
                          >
                            Mark as Paid
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </main>
      </div>
    </div>
  );
}

export default Udhaar;
