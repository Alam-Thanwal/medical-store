import { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import BillReceipt from "../components/BillReceipt";

function Sales() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [sidebarOpen, setSidebarOpen] = useState(false);


  const [selectedBill, setSelectedBill] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);

  const token = localStorage.getItem("token");

  // FETCH BILLS
  const fetchBills = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "https://noor-e-madina-medical-backend.onrender.com/api/bills",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to load sales");
        return;
      }

      setBills(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch Sales Error:", error);
      alert("Server error while loading sales");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

  // DATE HELPERS
  const isToday = (date) => {
    const d = new Date(date);
    const today = new Date();

    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };

  const isThisWeek = (date) => {
    const d = new Date(date);
    const today = new Date();

    const startOfWeek = new Date(today);
    const day = startOfWeek.getDay();

    startOfWeek.setDate(
      startOfWeek.getDate() - day
    );
    startOfWeek.setHours(0, 0, 0, 0);

    return d >= startOfWeek && d <= today;
  };

  const isThisMonth = (date) => {
    const d = new Date(date);
    const today = new Date();

    return (
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };

  // SALES CALCULATIONS
  const todaySales = useMemo(() => {
    return bills
      .filter((bill) => isToday(bill.createdAt))
      .reduce(
        (total, bill) =>
          total + Number(bill.totalAmount || 0),
        0
      );
  }, [bills]);

  const weekSales = useMemo(() => {
    return bills
      .filter((bill) => isThisWeek(bill.createdAt))
      .reduce(
        (total, bill) =>
          total + Number(bill.totalAmount || 0),
        0
      );
  }, [bills]);

  const monthSales = useMemo(() => {
    return bills
      .filter((bill) => isThisMonth(bill.createdAt))
      .reduce(
        (total, bill) =>
          total + Number(bill.totalAmount || 0),
        0
      );
  }, [bills]);

  const totalUdhaar = useMemo(() => {
    return bills
      .filter(
        (bill) =>
          bill.paymentType === "Udhaar" &&
          bill.paymentStatus === "PENDING"
      )
      .reduce(
        (total, bill) =>
          total + Number(bill.totalAmount || 0),
        0
      );
  }, [bills]);

  // FILTER BILLS
  const filteredBills = useMemo(() => {
    const text = search.toLowerCase().trim();

    return bills.filter((bill) => {
      const matchesSearch =
        !text ||
        bill.billNumber
          ?.toLowerCase()
          .includes(text) ||
        bill.customerName
          ?.toLowerCase()
          .includes(text) ||
        bill.customerMobile
          ?.toLowerCase()
          .includes(text);

      const matchesPayment =
        paymentFilter === "All" ||
        bill.paymentType === paymentFilter;

      return matchesSearch && matchesPayment;
    });
  }, [bills, search, paymentFilter]);

  // OPEN RECEIPT
  const openReceipt = (bill) => {
    setSelectedBill(bill);
    setShowReceipt(true);
  };

  const closeReceipt = () => {
    setSelectedBill(null);
    setShowReceipt(false);
  };

  // FORMAT DATE
  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };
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
        <Navbar
          onMenuClick={() =>
            setSidebarOpen(true)
          }
        />

        <main className="content sales-page">

          {/* HEADER */}
          <div className="sales-header">
            <div>
              <h1>Sales History</h1>
              <p>
                View all customer bills and sales
              </p>
            </div>

            <button
              className="sales-refresh-button"
              onClick={fetchBills}
            >
              ↻ Refresh
            </button>
          </div>

          {/* SUMMARY CARDS */}
          <div className="sales-summary-grid">

            <div className="sales-summary-card">
              <div className="sales-summary-icon">
                💰
              </div>

              <div>
                <span>Today Sales</span>
                <strong>
                  ₹{todaySales.toFixed(2)}
                </strong>
              </div>
            </div>

            <div className="sales-summary-card">
              <div className="sales-summary-icon">
                📅
              </div>

              <div>
                <span>This Week</span>
                <strong>
                  ₹{weekSales.toFixed(2)}
                </strong>
              </div>
            </div>

            <div className="sales-summary-card">
              <div className="sales-summary-icon">
                🗓️
              </div>

              <div>
                <span>This Month</span>
                <strong>
                  ₹{monthSales.toFixed(2)}
                </strong>
              </div>
            </div>

            <div className="sales-summary-card udhaar-card">
              <div className="sales-summary-icon">
                📖
              </div>

              <div>
                <span>Total Udhaar</span>
                <strong>
                  ₹{totalUdhaar.toFixed(2)}
                </strong>
              </div>
            </div>

          </div>

          {/* FILTERS */}
          <div className="sales-filters">

            <input
              type="text"
              placeholder="Search bill number, customer or mobile..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

            <select
              value={paymentFilter}
              onChange={(e) =>
                setPaymentFilter(e.target.value)
              }
            >
              <option value="All">
                All Payments
              </option>

              <option value="Cash">
                Cash
              </option>

              <option value="Online">
                Online
              </option>

              <option value="Udhaar">
                Udhaar
              </option>
            </select>

          </div>

          {/* SALES TABLE */}
          <div className="sales-table-container">

            {loading ? (
              <div className="sales-empty">
                Loading sales...
              </div>
            ) : filteredBills.length === 0 ? (
              <div className="sales-empty">
                <div className="sales-empty-icon">
                  🧾
                </div>

                <h3>No sales found</h3>

                <p>
                  Generated bills will appear here.
                </p>
              </div>
            ) : (
              <div className="sales-table-wrapper">

                <table className="sales-table">

                  <thead>
                    <tr>
                      <th>Bill No.</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Payment</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBills.map((bill) => (
                      <tr key={bill._id}>

                        <td>
                          <strong>
                            {bill.billNumber}
                          </strong>
                        </td>

                        <td>
                          <div className="sales-customer">
                            <strong>
                              {bill.customerName ||
                                "Walk-in Customer"}
                            </strong>

                            {bill.customerMobile && (
                              <small>
                                {bill.customerMobile}
                              </small>
                            )}
                          </div>
                        </td>

                        <td>
                          {formatDate(
                            bill.createdAt
                          )}
                        </td>

                        <td>
                          <strong>
                            ₹
                            {Number(
                              bill.totalAmount
                            ).toFixed(2)}
                          </strong>
                        </td>

                        <td>
                          <span
                            className={`payment-badge ${bill.paymentType.toLowerCase()}`}
                          >
                            {bill.paymentType}
                          </span>
                        </td>

                        <td>
                          <span
                            className={
                              bill.paymentStatus ===
                              "PAID"
                                ? "status-badge paid"
                                : "status-badge pending"
                            }
                          >
                            {bill.paymentStatus}
                          </span>
                        </td>

                        <td>
                          <button
                            className="view-bill-button"
                            onClick={() =>
                              openReceipt(bill)
                            }
                          >
                            👁 View
                          </button>
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>

              </div>
            )}

          </div>

          {/* RESULT COUNT */}
          {!loading &&
            filteredBills.length > 0 && (
              <div className="sales-result-count">
                Showing{" "}
                <strong>
                  {filteredBills.length}
                </strong>{" "}
                of{" "}
                <strong>
                  {bills.length}
                </strong>{" "}
                bills
              </div>
            )}

        </main>

        {/* RECEIPT */}
        {showReceipt && selectedBill && (
          <BillReceipt
            bill={selectedBill}
            onClose={closeReceipt}
          />
        )}

      </div>
    </div>
  );
}

export default Sales;