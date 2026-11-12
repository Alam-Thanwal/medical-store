import { useEffect, useMemo, useState } from "react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

function Dashboard() {

  // =========================
  // SIDEBAR STATE
  // =========================

  const [sidebarOpen, setSidebarOpen] = useState(false);


  // =========================
  // DASHBOARD STATES
  // =========================

  const [bills, setBills] = useState([]);

  const [alerts, setAlerts] = useState({
    expired: [],
    expiring30Days: [],
    expiring60Days: [],
    lowStock: [],
  });

  const [medicineCount, setMedicineCount] = useState(0);

  const [loading, setLoading] = useState(true);


  const token = localStorage.getItem("token");


  // =========================
  // FETCH DASHBOARD DATA
  // =========================

  const fetchDashboardData = async () => {
    try {

      setLoading(true);

      const headers = {
        Authorization: `Bearer ${token}`,
      };


      // =========================
      // MEDICINES
      // =========================

      const medicinesResponse = await fetch(
        "https://noor-e-madina-medical-backend.onrender.com/api/medicines",
        {
          headers,
        }
      );

      const medicinesData =
        await medicinesResponse.json();

      if (medicinesResponse.ok) {

        const medicines = Array.isArray(medicinesData)
          ? medicinesData
          : medicinesData.medicines || [];

        setMedicineCount(medicines.length);
      }


      // =========================
      // ALERTS
      // =========================

      const alertsResponse = await fetch(
        "https://noor-e-madina-medical-backend.onrender.com/api/medicines/alerts",
        {
          headers,
        }
      );

      const alertsData =
        await alertsResponse.json();

      if (alertsResponse.ok) {

        setAlerts({
          expired: alertsData.expired || [],

          expiring30Days:
            alertsData.expiring30Days || [],

          expiring60Days:
            alertsData.expiring60Days || [],

          lowStock:
            alertsData.lowStock || [],
        });
      }


      // =========================
      // BILLS
      // =========================

      const billsResponse = await fetch(
        "https://noor-e-madina-medical-backend.onrender.com/api/bills",
        {
          headers,
        }
      );

      const billsData =
        await billsResponse.json();

      if (billsResponse.ok) {

        setBills(
          Array.isArray(billsData)
            ? billsData
            : []
        );
      }

    } catch (error) {

      console.error(
        "Dashboard Error:",
        error
      );

    } finally {

      setLoading(false);
    }
  };


  // =========================
  // FETCH ON PAGE LOAD
  // =========================

  useEffect(() => {

    fetchDashboardData();

  }, []);


  // =========================
  // DATE FUNCTIONS
  // =========================

  const isToday = (date) => {

    const d = new Date(date);
    const today = new Date();

    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };


  const isThisMonth = (date) => {

    const d = new Date(date);
    const today = new Date();

    return (
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };


  // =========================
  // TODAY SALES
  // =========================

  const todaySales = useMemo(() => {

    return bills

      .filter((bill) =>
        isToday(bill.createdAt)
      )

      .reduce(
        (total, bill) =>
          total +
          Number(bill.totalAmount || 0),

        0
      );

  }, [bills]);


  // =========================
  // MONTH SALES
  // =========================

  const monthSales = useMemo(() => {

    return bills

      .filter((bill) =>
        isThisMonth(bill.createdAt)
      )

      .reduce(
        (total, bill) =>
          total +
          Number(bill.totalAmount || 0),

        0
      );

  }, [bills]);


  // =========================
  // TOTAL UDHAAR
  // =========================

  const totalUdhaar = useMemo(() => {

    return bills

      .filter(
        (bill) =>
          bill.paymentType === "Udhaar" &&
          bill.paymentStatus === "PENDING"
      )

      .reduce(
        (total, bill) =>
          total +
          Number(bill.totalAmount || 0),

        0
      );

  }, [bills]);


  // =========================
  // TODAY BILLS
  // =========================

  const todayBills = useMemo(() => {

    return bills.filter((bill) =>
      isToday(bill.createdAt)
    ).length;

  }, [bills]);


  // =========================
  // RECENT SALES
  // =========================

  const recentSales = bills.slice(0, 5);


  // =========================
  // FORMAT DATE
  // =========================

  const formatDate = (date) => {

    return new Date(date).toLocaleString(
      "en-IN",
      {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );

  };


  // =========================
  // CLOSE SIDEBAR
  // =========================

  const closeSidebar = () => {
    setSidebarOpen(false);
  };


  // =========================
  // RETURN
  // =========================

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


      {/* =================================
          MAIN AREA
      ================================= */}

      <div className="main-area">


        {/* =================================
            NAVBAR
        ================================= */}

        <Navbar
          onMenuClick={() =>
            setSidebarOpen(true)
          }
        />


        {/* =================================
            MAIN CONTENT
        ================================= */}

        <main className="content dashboard-page">


          {/* =================================
              DASHBOARD HEADER
          ================================= */}

          <div className="dashboard-header">

            <div>

              <h1>
                Dashboard
              </h1>

              <p>
                Welcome to Medical Store
              </p>

            </div>


            {/* REFRESH BUTTON */}

            <button
              className="dashboard-refresh-button"
              onClick={fetchDashboardData}
            >
              ↻ Refresh
            </button>

          </div>


          {/* =================================
              SALES CARDS
          ================================= */}

          <div className="dashboard-stats">


            {/* TODAY SALES */}

            <div className="stat-card">

              <div className="stat-icon">
                💰
              </div>

              <div>

                <span>
                  Today Sales
                </span>

                <strong>
                  ₹{todaySales.toFixed(2)}
                </strong>

              </div>

            </div>


            {/* TODAY BILLS */}

            <div className="stat-card">

              <div className="stat-icon">
                🧾
              </div>

              <div>

                <span>
                  Today's Bills
                </span>

                <strong>
                  {todayBills}
                </strong>

              </div>

            </div>


            {/* TOTAL MEDICINES */}

            <div className="stat-card">

              <div className="stat-icon">
                💊
              </div>

              <div>

                <span>
                  Total Medicines
                </span>

                <strong>
                  {medicineCount}
                </strong>

              </div>

            </div>


            {/* TOTAL UDHAAR */}

            <div className="stat-card">

              <div className="stat-icon">
                📖
              </div>

              <div>

                <span>
                  Total Udhaar
                </span>

                <strong>
                  ₹{totalUdhaar.toFixed(2)}
                </strong>

              </div>

            </div>

          </div>


          {/* =================================
              MEDICINE ALERTS
          ================================= */}

          <div className="dashboard-section">


            <div className="dashboard-section-header">

              <div>

                <h2>
                  Medicine Alerts
                </h2>

                <p>
                  Check your inventory condition
                </p>

              </div>

            </div>


            <div className="alert-cards">


              {/* EXPIRED */}

              <div className="dashboard-alert-card expired">

                <div className="dashboard-alert-icon">
                  ❌
                </div>

                <div>

                  <span>
                    Expired
                  </span>

                  <strong>
                    {alerts.expired.length}
                  </strong>

                </div>

              </div>


              {/* EXPIRING 30 DAYS */}

              <div className="dashboard-alert-card warning">

                <div className="dashboard-alert-icon">
                  ⚠️
                </div>

                <div>

                  <span>
                    Expiring in 30 Days
                  </span>

                  <strong>
                    {alerts.expiring30Days.length}
                  </strong>

                </div>

              </div>


              {/* EXPIRING 60 DAYS */}

              <div className="dashboard-alert-card info">

                <div className="dashboard-alert-icon">
                  📅
                </div>

                <div>

                  <span>
                    Expiring in 60 Days
                  </span>

                  <strong>
                    {alerts.expiring60Days.length}
                  </strong>

                </div>

              </div>


              {/* LOW STOCK */}

              <div className="dashboard-alert-card low-stock">

                <div className="dashboard-alert-icon">
                  📦
                </div>

                <div>

                  <span>
                    Low Stock
                  </span>

                  <strong>
                    {alerts.lowStock.length}
                  </strong>

                </div>

              </div>

            </div>

          </div>


          {/* =================================
              SALES + INFO
          ================================= */}

          <div className="dashboard-bottom-grid">


            {/* =================================
                RECENT SALES
            ================================= */}

            <div className="dashboard-panel">


              <div className="dashboard-panel-header">

                <div>

                  <h2>
                    Recent Sales
                  </h2>

                  <p>
                    Latest generated bills
                  </p>

                </div>


                <a href="/sales">
                  View All
                </a>

              </div>


              {/* LOADING */}

              {loading ? (

                <div className="dashboard-empty">

                  Loading sales...

                </div>


              ) : recentSales.length === 0 ? (

                /* NO SALES */

                <div className="dashboard-empty">

                  <div>
                    🧾
                  </div>

                  <p>
                    No sales yet
                  </p>

                </div>


              ) : (

                /* SALES LIST */

                <div className="recent-sales-list">

                  {recentSales.map((bill) => (

                    <div
                      className="recent-sale-item"
                      key={bill._id}
                    >


                      {/* LEFT */}

                      <div className="recent-sale-left">

                        <strong>
                          {bill.billNumber}
                        </strong>

                        <span>
                          {bill.customerName ||
                            "Walk-in Customer"}
                        </span>

                        <small>
                          {formatDate(
                            bill.createdAt
                          )}
                        </small>

                      </div>


                      {/* RIGHT */}

                      <div className="recent-sale-right">

                        <strong>
                          ₹
                          {Number(
                            bill.totalAmount
                          ).toFixed(2)}
                        </strong>

                        <span
                          className={
                            bill.paymentStatus ===
                            "PAID"
                              ? "dashboard-paid"
                              : "dashboard-pending"
                          }
                        >
                          {bill.paymentType}
                        </span>

                      </div>

                    </div>

                  ))}

                </div>

              )}

            </div>


            {/* =================================
                SALES SUMMARY
            ================================= */}

            <div className="dashboard-panel">


              <div className="dashboard-panel-header">

                <div>

                  <h2>
                    Sales Summary
                  </h2>

                  <p>
                    Current month
                  </p>

                </div>

              </div>


              <div className="sales-summary-box">


                {/* MONTHLY SALES */}

                <div className="summary-item">

                  <span>
                    Monthly Sales
                  </span>

                  <strong>
                    ₹{monthSales.toFixed(2)}
                  </strong>

                </div>


                {/* TOTAL BILLS */}

                <div className="summary-item">

                  <span>
                    Total Bills
                  </span>

                  <strong>
                    {bills.length}
                  </strong>

                </div>


                {/* PENDING UDHAAR */}

                <div className="summary-item">

                  <span>
                    Pending Udhaar
                  </span>

                  <strong>
                    ₹{totalUdhaar.toFixed(2)}
                  </strong>

                </div>


                {/* LOW STOCK */}

                <div className="summary-item">

                  <span>
                    Low Stock Items
                  </span>

                  <strong>
                    {alerts.lowStock.length}
                  </strong>

                </div>

              </div>

            </div>

          </div>

        </main>

      </div>

    </div>
  );
}

export default Dashboard;
