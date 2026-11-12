import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import BillReceipt from "../components/BillReceipt";

function Billing() {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  // Receipt
  const [createdBill, setCreatedBill] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);

  // Customer
  const [customerName, setCustomerName] = useState("");
  const [customerMobile, setCustomerMobile] = useState("");
  const [wantsBill, setWantsBill] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);


  // Billing
  const [discount, setDiscount] = useState(0);
  const [paymentType, setPaymentType] = useState("Cash");

  const token = localStorage.getItem("token");

  // =========================
  // FETCH MEDICINES
  // =========================
  const fetchMedicines = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "https://noor-e-madina-medical-backend.onrender.com/api/medicines",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        if (Array.isArray(data)) {
          setMedicines(data);
        } else if (Array.isArray(data.medicines)) {
          setMedicines(data.medicines);
        } else {
          console.error("Unexpected medicines response:", data);
          setMedicines([]);
        }
      } else {
        alert(data.message || "Failed to load medicines");
        setMedicines([]);
      }
    } catch (error) {
      console.error("Fetch Medicines Error:", error);
      alert("Server error");
      setMedicines([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  // =========================
  // ADD TO CART
  // =========================
  const addToCart = (medicine) => {
    const existingItem = cart.find(
      (item) => item._id === medicine._id
    );

    if (existingItem) {
      if (existingItem.cartQuantity >= medicine.quantity) {
        alert("Available stock limit reached");
        return;
      }

      setCart(
        cart.map((item) =>
          item._id === medicine._id
            ? {
                ...item,
                cartQuantity: item.cartQuantity + 1,
              }
            : item
        )
      );

      return;
    }

    setCart([
      ...cart,
      {
        ...medicine,
        cartQuantity: 1,
      },
    ]);
  };

  // =========================
  // INCREASE QUANTITY
  // =========================
  const increaseQuantity = (id) => {
    setCart(
      cart.map((item) => {
        if (item._id === id) {
          if (item.cartQuantity >= item.quantity) {
            alert("Available stock limit reached");
            return item;
          }

          return {
            ...item,
            cartQuantity: item.cartQuantity + 1,
          };
        }

        return item;
      })
    );
  };

  // =========================
  // DECREASE QUANTITY
  // =========================
  const decreaseQuantity = (id) => {
    setCart(
      cart
        .map((item) => {
          if (item._id === id) {
            return {
              ...item,
              cartQuantity: item.cartQuantity - 1,
            };
          }

          return item;
        })
        .filter((item) => item.cartQuantity > 0)
    );
  };

  // =========================
  // REMOVE FROM CART
  // =========================
  const removeFromCart = (id) => {
    setCart(cart.filter((item) => item._id !== id));
  };

  // =========================
  // SEARCH
  // =========================
  const filteredMedicines = medicines.filter((medicine) => {
    const text = search.toLowerCase();

    return (
      medicine.name?.toLowerCase().includes(text) ||
      medicine.company?.toLowerCase().includes(text) ||
      medicine.batchNumber?.toLowerCase().includes(text) ||
      medicine.barcode?.toLowerCase().includes(text)
    );
  });

  // =========================
  // SUBTOTAL
  // =========================
  const subtotal = cart.reduce(
    (total, item) =>
      total + item.sellingPrice * item.cartQuantity,
    0
  );

  // =========================
  // DISCOUNT
  // =========================
  const discountAmount = Number(discount) || 0;

  const finalTotal = Math.max(
    subtotal - discountAmount,
    0
  );

  // =========================
  // CREATE BILL
  // =========================
  const createBill = async () => {
    if (cart.length === 0) {
      alert("Please add at least one medicine");
      return;
    }

    // Udhaar validation
    if (
      paymentType === "Udhaar" &&
      !customerName.trim() &&
      !customerMobile.trim()
    ) {
      alert(
        "For Udhaar, please enter customer name or mobile number"
      );
      return;
    }

    try {
      setLoading(true);

      const billData = {
        customerName:
          customerName.trim() || "Walk-in Customer",

        customerMobile:
          customerMobile.trim(),

        items: cart.map((item) => ({
          medicineId: item._id,
          quantity: item.cartQuantity,
        })),

        discount: discountAmount,
        paymentType,
      };

      const response = await fetch(
        "https://noor-e-madina-medical-backend.onrender.com/api/bills",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify(billData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(
          data.message || "Failed to create bill"
        );
        return;
      }

      // Save created bill
      setCreatedBill(data.bill);

      // Show receipt
      setShowReceipt(true);

      // Clear cart
      setCart([]);

      // Clear customer details
      setCustomerName("");
      setCustomerMobile("");
      setWantsBill(false);

      // Reset discount
      setDiscount(0);

      // Reset payment
      setPaymentType("Cash");

      // Refresh medicine stock
      fetchMedicines();

    } catch (error) {
      console.error(
        "Create Bill Error:",
        error
      );

      alert(
        "Server error while creating bill"
      );
    } finally {
      setLoading(false);
    }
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

        <main className="content billing-page">

          {/* =========================
              HEADER
          ========================= */}
          <div className="billing-header">

            <div>

              <h1>Billing</h1>

              <p>
                Create a new customer bill
              </p>

            </div>

          </div>

          <div className="billing-layout">

            {/* =========================
                LEFT SIDE
            ========================= */}
            <div className="billing-medicines">

              {/* SEARCH */}
              <div className="billing-search-box">

                <input
                  type="text"
                  placeholder="Search medicine by name, company, batch or barcode..."
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                />

              </div>

              {/* MEDICINES */}
              {loading ? (

                <div className="billing-loading">
                  Loading medicines...
                </div>

              ) : (

                <div className="billing-medicine-grid">

                  {filteredMedicines.length === 0 ? (

                    <div className="billing-empty">
                      No medicines found
                    </div>

                  ) : (

                    filteredMedicines.map(
                      (medicine) => (

                        <div
                          className="billing-medicine-card"
                          key={medicine._id}
                        >

                          <div>

                            <h3>
                              {medicine.name}
                            </h3>

                            <p>
                              Company:{" "}
                              {medicine.company}
                            </p>

                            <p>
                              Batch:{" "}
                              {medicine.batchNumber}
                            </p>

                            <p>
                              Stock:{" "}
                              {medicine.quantity}
                            </p>

                          </div>

                          <div className="billing-card-bottom">

                            <strong>
                              ₹
                              {medicine.sellingPrice}
                            </strong>

                            <button
                              onClick={() =>
                                addToCart(medicine)
                              }
                              disabled={
                                medicine.quantity <= 0
                              }
                            >
                              {medicine.quantity <= 0
                                ? "Out of Stock"
                                : "Add"}
                            </button>

                          </div>

                        </div>

                      )
                    )

                  )}

                </div>

              )}

            </div>

            {/* =========================
                RIGHT SIDE
            ========================= */}
            <div className="billing-cart">

              {/* CART HEADER */}
              <div className="cart-header">

                <h2>
                  Current Bill
                </h2>

                <span>
                  {cart.length} item(s)
                </span>

              </div>

              {/* CART */}
              {cart.length === 0 ? (

                <div className="cart-empty">

                  <div className="cart-empty-icon">
                    🛒
                  </div>

                  <p>
                    No medicine added
                  </p>

                  <span>
                    Search and add medicines
                    to the bill
                  </span>

                </div>

              ) : (

                <div className="cart-items">

                  {cart.map((item) => (

                    <div
                      className="cart-item"
                      key={item._id}
                    >

                      <div className="cart-item-info">

                        <h3>
                          {item.name}
                        </h3>

                        <p>
                          ₹
                          {item.sellingPrice}
                          {" × "}
                          {item.cartQuantity}
                        </p>

                      </div>

                      <div className="cart-item-actions">

                        <div className="quantity-control">

                          <button
                            onClick={() =>
                              decreaseQuantity(
                                item._id
                              )
                            }
                          >
                            −
                          </button>

                          <span>
                            {item.cartQuantity}
                          </span>

                          <button
                            onClick={() =>
                              increaseQuantity(
                                item._id
                              )
                            }
                          >
                            +
                          </button>

                        </div>

                        <strong>
                          ₹
                          {(
                            item.sellingPrice *
                            item.cartQuantity
                          ).toFixed(2)}
                        </strong>

                        <button
                          className="remove-cart-button"
                          onClick={() =>
                            removeFromCart(
                              item._id
                            )
                          }
                        >
                          ×
                        </button>

                      </div>

                    </div>

                  ))}

                </div>

              )}

              {/* =========================
                  CUSTOMER DETAILS
              ========================= */}
              <div className="customer-section">

                <div className="customer-section-header">

                  <h3>
                    Customer Details
                  </h3>

                  <span>
                    Optional
                  </span>

                </div>

                <label className="bill-checkbox">

                  <input
                    type="checkbox"
                    checked={wantsBill}
                    onChange={(e) =>
                      setWantsBill(
                        e.target.checked
                      )
                    }
                  />

                  <span>
                    Customer wants bill
                  </span>

                </label>

                {wantsBill && (

                  <div className="customer-fields">

                    <div className="customer-field">

                      <label>
                        Customer Name
                      </label>

                      <input
                        type="text"
                        placeholder="Enter customer name"
                        value={customerName}
                        onChange={(e) =>
                          setCustomerName(
                            e.target.value
                          )
                        }
                      />

                    </div>

                    <div className="customer-field">

                      <label>
                        Mobile Number
                      </label>

                      <input
                        type="tel"
                        placeholder="Enter mobile number"
                        value={customerMobile}
                        onChange={(e) =>
                          setCustomerMobile(
                            e.target.value
                          )
                        }
                      />

                    </div>

                  </div>

                )}

              </div>

              {/* =========================
                  PAYMENT
              ========================= */}
              <div className="payment-section">

                <h3>
                  Payment Method
                </h3>

                <div className="payment-buttons">

                  <button
                    type="button"
                    className={
                      paymentType === "Cash"
                        ? "payment-button active"
                        : "payment-button"
                    }
                    onClick={() =>
                      setPaymentType("Cash")
                    }
                  >
                    💵 Cash
                  </button>

                  <button
                    type="button"
                    className={
                      paymentType === "Online"
                        ? "payment-button active"
                        : "payment-button"
                    }
                    onClick={() =>
                      setPaymentType("Online")
                    }
                  >
                    📱 Online
                  </button>

                  <button
                    type="button"
                    className={
                      paymentType === "Udhaar"
                        ? "payment-button active"
                        : "payment-button"
                    }
                    onClick={() =>
                      setPaymentType("Udhaar")
                    }
                  >
                    📖 Udhaar
                  </button>

                </div>

              </div>

              {/* =========================
                  DISCOUNT
              ========================= */}
              <div className="discount-section">

                <label>
                  Discount
                </label>

                <div className="discount-input-wrapper">

                  <span>
                    ₹
                  </span>

                  <input
                    type="number"
                    min="0"
                    max={subtotal}
                    value={discount}
                    onChange={(e) => {

                      const value =
                        Number(
                          e.target.value
                        );

                      if (value > subtotal) {

                        setDiscount(
                          subtotal
                        );

                      } else if (
                        value < 0
                      ) {

                        setDiscount(0);

                      } else {

                        setDiscount(
                          value
                        );

                      }

                    }}
                  />

                </div>

              </div>

              {/* =========================
                  SUMMARY
              ========================= */}
              <div className="cart-summary">

                <div className="summary-row">

                  <span>
                    Subtotal
                  </span>

                  <strong>
                    ₹
                    {subtotal.toFixed(2)}
                  </strong>

                </div>

                <div className="summary-row">

                  <span>
                    Discount
                  </span>

                  <strong className="discount-value">
                    - ₹
                    {discountAmount.toFixed(2)}
                  </strong>

                </div>

                <div className="summary-total">

                  <span>
                    Total
                  </span>

                  <strong>
                    ₹
                    {finalTotal.toFixed(2)}
                  </strong>

                </div>

                <button
                  className="generate-bill-button"
                  disabled={
                    cart.length === 0 ||
                    loading
                  }
                  onClick={createBill}
                >
                  {loading
                    ? "Creating Bill..."
                    : "Generate Bill"}
                </button>

              </div>

            </div>

          </div>

        </main>

        {/* =========================
            BILL RECEIPT
        ========================= */}
        {showReceipt &&
          createdBill && (
            <BillReceipt
              bill={createdBill}
              onClose={() => {
                setShowReceipt(false);
                setCreatedBill(null);
              }}
            />
          )}

      </div>

    </div>
  );
}

export default Billing;