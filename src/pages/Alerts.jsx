import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

function Alerts() {
  const [alerts, setAlerts] = useState({
    expired: [],
    expiring30Days: [],
    expiring60Days: [],
    lowStock: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);


  const fetchAlerts = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        "https://noor-e-madina-medical-backend.onrender.com/api/medicines/alerts",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load alerts");
      }

      setAlerts({
        expired: data.expired || [],
        expiring30Days: data.expiring30Days || [],
        expiring60Days: data.expiring60Days || [],
        lowStock: data.lowStock || [],
      });
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
  return (
    <div className="app">
      <Sidebar />

      <div className="main-area">
        <Navbar />

        <main className="content">
          <div className="alerts-page">
            <div className="alerts-loading">
              Loading alerts...
            </div>
          </div>
        </main>
      </div>
    </div>
  );
  
}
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

      <main className="content">
        <div className="alerts-page">

          <div className="alerts-header">
            <div>
              <h1>Alerts</h1>
              <p>Medicine expiry and stock alerts</p>
            </div>

            <button
              className="refresh-alert-button"
              onClick={fetchAlerts}
            >
              ↻ Refresh
            </button>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* ALERT SUMMARY */}
          <div className="alert-summary-grid">

            <div className="alert-summary-card expired-card">
              <div className="alert-summary-icon">🔴</div>
              <div>
                <h3>Expired</h3>
                <strong>{alerts.expired.length}</strong>
              </div>
            </div>

            <div className="alert-summary-card warning-card">
              <div className="alert-summary-icon">🟠</div>
              <div>
                <h3>Expiring in 30 Days</h3>
                <strong>{alerts.expiring30Days.length}</strong>
              </div>
            </div>

            <div className="alert-summary-card soon-card">
              <div className="alert-summary-icon">🟡</div>
              <div>
                <h3>Expiring in 60 Days</h3>
                <strong>{alerts.expiring60Days.length}</strong>
              </div>
            </div>

            <div className="alert-summary-card stock-card">
              <div className="alert-summary-icon">⚠️</div>
              <div>
                <h3>Low Stock</h3>
                <strong>{alerts.lowStock.length}</strong>
              </div>
            </div>

          </div>

          {/* EXPIRED */}
          <AlertSection
            title="🔴 Expired Medicines"
            medicines={alerts.expired}
            type="expired"
            formatDate={formatDate}
          />

          {/* 30 DAYS */}
          <AlertSection
            title="🟠 Expiring Within 30 Days"
            medicines={alerts.expiring30Days}
            type="expiring"
            formatDate={formatDate}
          />

          {/* 60 DAYS */}
          <AlertSection
            title="🟡 Expiring Within 60 Days"
            medicines={alerts.expiring60Days}
            type="expiring"
            formatDate={formatDate}
          />

          {/* LOW STOCK */}
          <AlertSection
            title="⚠️ Low Stock Medicines"
            medicines={alerts.lowStock}
            type="lowStock"
            formatDate={formatDate}
          />

        </div>
      </main>
    </div>
  </div>
);
}


/* =================================
   ALERT SECTION COMPONENT
================================= */

function AlertSection({
  title,
  medicines,
  type,
  formatDate,
}) {
  return (
    <div className="alert-section">

      <div className="alert-section-header">
        <h2>{title}</h2>

        <span className="alert-count">
          {medicines.length}
        </span>
      </div>

      {medicines.length === 0 ? (
        <div className="no-alerts">
          ✅ No medicines in this category
        </div>
      ) : (
        <div className="alert-table-wrapper">

          <table className="alert-table">

            <thead>
              <tr>
                <th>Medicine</th>
                <th>Company</th>
                <th>Batch</th>

                {type !== "lowStock" && (
                  <th>Expiry Date</th>
                )}

                <th>Stock</th>

                {type === "lowStock" && (
                  <th>Minimum Stock</th>
                )}

                <th>Price</th>
              </tr>
            </thead>

            <tbody>

              {medicines.map((medicine) => (
                <tr key={medicine._id}>

                  <td>
                    <strong>{medicine.name}</strong>
                  </td>

                  <td>
                    {medicine.company}
                  </td>

                  <td>
                    {medicine.batchNumber}
                  </td>

                  {type !== "lowStock" && (
                    <td>
                      {formatDate(medicine.expiryDate)}
                    </td>
                  )}

                  <td>
                    <span
                      className={
                        type === "expired"
                          ? "stock-danger"
                          : type === "lowStock"
                          ? "stock-warning"
                          : "stock-normal"
                      }
                    >
                      {medicine.quantity}
                    </span>
                  </td>

                  {type === "lowStock" && (
                    <td>
                      {medicine.minimumStock}
                    </td>
                  )}

                  <td>
                    ₹{Number(medicine.sellingPrice).toFixed(2)}
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      )}

    </div>
  );
}

export default Alerts;