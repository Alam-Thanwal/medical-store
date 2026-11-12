import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    company: "",
    batchNumber: "",
    barcode: "",
    purchasePrice: "",
    sellingPrice: "",
    quantity: "",
    expiryDate: "",
    gst: "",
    minimumStock: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [editingMedicine, setEditingMedicine] = useState(null);

  // =========================
  // GET MEDICINES
  // =========================

  const fetchMedicines = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "https://noor-e-madina-medical-backend.onrender.com/api/medicines",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load medicines");
      }

      setMedicines(data.medicines || []);
    } catch (error) {
      setError(error.message);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  // =========================
  // HANDLE INPUT
  // =========================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // =========================
  // MEDICINE STATUS
  // =========================

  const getMedicineStatus = (medicine) => {
    const today = new Date();

    const expiryDate = new Date(medicine.expiryDate);

    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(today.getDate() + 30);

    const sixtyDaysLater = new Date();
    sixtyDaysLater.setDate(today.getDate() + 60);

    // Expired
    if (expiryDate < today) {
      return {
        text: "EXPIRED",
        className: "medicine-status expired-status",
      };
    }

    // Expiring within 30 days
    if (expiryDate <= thirtyDaysLater) {
      return {
        text: "EXPIRING SOON",
        className: "medicine-status expiring-status",
      };
    }

    // Expiring within 60 days
    if (expiryDate <= sixtyDaysLater) {
      return {
        text: "EXPIRING",
        className: "medicine-status warning-status",
      };
    }

    // Low stock
    if (medicine.quantity <= medicine.minimumStock) {
      return {
        text: "LOW STOCK",
        className: "medicine-status low-stock-status",
      };
    }

    return {
      text: "GOOD",
      className: "medicine-status good-status",
    };
  };

  // =========================
  // ADD / UPDATE MEDICINE
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const token = localStorage.getItem("token");

      const url = editingMedicine
        ? `https://noor-e-madina-medical-backend.onrender.com/api/medicines/${editingMedicine._id}`
        : "https://noor-e-madina-medical-backend.onrender.com/api/medicines";

      const method = editingMedicine ? "PUT" : "POST";

      const response = await fetch(url, {
        method: method,

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          name: formData.name,
          company: formData.company,
          batchNumber: formData.batchNumber,
          barcode: formData.barcode,
          purchasePrice: Number(formData.purchasePrice),
          sellingPrice: Number(formData.sellingPrice),
          quantity: Number(formData.quantity),
          expiryDate: formData.expiryDate,
          gst: Number(formData.gst || 0),
          minimumStock: Number(formData.minimumStock || 10),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Something went wrong"
        );
      }

      if (editingMedicine) {
        setMessage("Medicine updated successfully");
      } else {
        setMessage("Medicine added successfully");
      }

      setFormData({
        name: "",
        company: "",
        batchNumber: "",
        barcode: "",
        purchasePrice: "",
        sellingPrice: "",
        quantity: "",
        expiryDate: "",
        gst: "",
        minimumStock: "",
      });

      setEditingMedicine(null);
      setShowForm(false);

      fetchMedicines();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // DELETE MEDICINE
  // =========================

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this medicine?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `https://noor-e-madina-medical-backend.onrender.com/api/medicines/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Delete failed"
        );
      }

      setMessage("Medicine deleted successfully");

      fetchMedicines();
    } catch (error) {
      setError(error.message);
    }
  };

  // =========================
  // EDIT MEDICINE
  // =========================

  const handleEdit = (medicine) => {
    setEditingMedicine(medicine);

    setFormData({
      name: medicine.name,
      company: medicine.company,
      batchNumber: medicine.batchNumber,
      barcode: medicine.barcode || "",
      purchasePrice: medicine.purchasePrice,
      sellingPrice: medicine.sellingPrice,
      quantity: medicine.quantity,
      expiryDate: medicine.expiryDate
        ? medicine.expiryDate.split("T")[0]
        : "",
      gst: medicine.gst || "",
      minimumStock: medicine.minimumStock || "",
    });

    setShowForm(true);
  };

  // =========================
  // SEARCH
  // =========================

  const filteredMedicines = medicines.filter(
    (medicine) => {
      const searchText = search.toLowerCase();

      return (
        medicine.name
          .toLowerCase()
          .includes(searchText) ||
        medicine.company
          .toLowerCase()
          .includes(searchText) ||
        medicine.batchNumber
          .toLowerCase()
          .includes(searchText)
      );
    }
    
  );
    const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
  <div className="app">

    
    {/* <Sidebar /> */}
     {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
        />
      )}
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
        {/* <div className="medicines-page"> */}

          {/* HEADER */}
          <div className="medicines-header">
            <div>
              <h1>Medicines</h1>
              <p>Manage your medicine inventory</p>
            </div>

            <button
              className="add-medicine-button"
              onClick={() => {
                setShowForm(!showForm);

                if (showForm) {
                  setEditingMedicine(null);
                }
              }}
            >
              + Add Medicine
            </button>
          </div>

          {/* MESSAGE */}
          {message && (
            <div className="success-message">
              {message}
            </div>
          )}

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* ADD / EDIT FORM */}
          {showForm && (
            <div className="medicine-form-card">
              <h2>
                {editingMedicine
                  ? "Edit Medicine"
                  : "Add New Medicine"}
              </h2>

              <form onSubmit={handleSubmit}>
                <div className="medicine-form-grid">

                  <div className="form-group">
                    <label>Medicine Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Paracetamol 500mg"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Company *</label>
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleChange}
                      placeholder="ABC Pharma"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Batch Number *</label>
                    <input
                      type="text"
                      name="batchNumber"
                      value={formData.batchNumber}
                      onChange={handleChange}
                      placeholder="PCM123"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Barcode</label>
                    <input
                      type="text"
                      name="barcode"
                      value={formData.barcode}
                      onChange={handleChange}
                      placeholder="8901234567890"
                    />
                  </div>

                  <div className="form-group">
                    <label>Purchase Price *</label>
                    <input
                      type="number"
                      name="purchasePrice"
                      value={formData.purchasePrice}
                      onChange={handleChange}
                      placeholder="20"
                      min="0"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Selling Price *</label>
                    <input
                      type="number"
                      name="sellingPrice"
                      value={formData.sellingPrice}
                      onChange={handleChange}
                      placeholder="25"
                      min="0"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Quantity *</label>
                    <input
                      type="number"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleChange}
                      placeholder="100"
                      min="0"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Expiry Date *</label>
                    <input
                      type="date"
                      name="expiryDate"
                      value={formData.expiryDate}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>GST %</label>
                    <input
                      type="number"
                      name="gst"
                      value={formData.gst}
                      onChange={handleChange}
                      placeholder="5"
                      min="0"
                    />
                  </div>

                  <div className="form-group">
                    <label>Minimum Stock</label>
                    <input
                      type="number"
                      name="minimumStock"
                      value={formData.minimumStock}
                      onChange={handleChange}
                      placeholder="10"
                      min="0"
                    />
                  </div>

                </div>

                <div className="form-buttons">
                  <button
                    type="submit"
                    className="save-medicine-button"
                    disabled={loading}
                  >
                    {loading
                      ? "Saving..."
                      : editingMedicine
                      ? "Update Medicine"
                      : "Save Medicine"}
                  </button>

                  <button
                    type="button"
                    className="cancel-medicine-button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingMedicine(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* SEARCH */}
          <div className="medicine-search">
            <input
              type="text"
              placeholder="🔍 Search medicine, company or batch..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* MEDICINE TABLE */}
          <div className="medicine-table-card">
            <div className="table-header">
              <h2>Medicine List</h2>
              <span>
                {filteredMedicines.length} medicines
              </span>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Company</th>
                    <th>Batch</th>
                    <th>Barcode</th>
                    <th>Purchase</th>
                    <th>Selling</th>
                    <th>Stock</th>
                    <th>Expiry</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredMedicines.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="no-medicines">
                        No medicines found
                      </td>
                    </tr>
                  ) : (
                    filteredMedicines.map((medicine) => {
                      const status = getMedicineStatus(medicine);

                      return (
                        <tr key={medicine._id}>
                          <td>
                            <strong>{medicine.name}</strong>
                          </td>

                          <td>{medicine.company}</td>
                          <td>{medicine.batchNumber}</td>
                          <td>{medicine.barcode || "-"}</td>
                          <td>₹{medicine.purchasePrice}</td>
                          <td>₹{medicine.sellingPrice}</td>

                          <td>
                            <span
                              className={
                                medicine.quantity <= medicine.minimumStock
                                  ? "stock-low"
                                  : "stock-good"
                              }
                            >
                              {medicine.quantity}
                            </span>
                          </td>

                          <td>
                            {new Date(
                              medicine.expiryDate
                            ).toLocaleDateString("en-IN")}
                          </td>

                          <td>
                            <span className={status.className}>
                              {status.text}
                            </span>
                          </td>

                          <td className="action-buttons">
                            <button
                              className="edit-button"
                              onClick={() => handleEdit(medicine)}
                            >
                              Edit
                            </button>

                            <button
                              className="delete-button"
                              onClick={() => handleDelete(medicine._id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        {/* </div> */}
      </main>
    </div>
  </div>
);
}

export default Medicines;