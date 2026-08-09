
import React, { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [purchases, setPurchases] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const [formData, setFormData] = useState({
    product: "",
    deliveredDate: "",
    returnDays: "",
    warranty: "",
  });


  /* ================= DATE CALCULATION ================= */

  const calculateDate = (startDate, amount, type) => {
    if (!startDate || !amount) return "";

    const date = new Date(startDate);

    if (type === "days") {
      date.setDate(date.getDate() + Number(amount));
    }

    if (type === "months") {
      date.setMonth(date.getMonth() + Number(amount));
    }

    if (type === "years") {
      date.setFullYear(date.getFullYear() + Number(amount));
    }

    return date.toISOString().split("T")[0];
  };


  /* ================= FORMAT DATE ================= */

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };


  /* ================= DAYS LEFT ================= */

  const getDaysLeft = (date) => {
    if (!date) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const target = new Date(date);
    target.setHours(0, 0, 0, 0);

    const difference = target - today;

    return Math.ceil(
      difference / (1000 * 60 * 60 * 24)
    );
  };


  /* ================= FORM CHANGE ================= */

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };


  /* ================= NOTIFICATION CHECK ================= */

  const checkNotifications = (items) => {
    const newNotifications = [];

    items.forEach((purchase) => {

      /* RETURN ALERT */

      const returnDaysLeft = getDaysLeft(
        purchase.returnBy
      );

      if (returnDaysLeft !== null) {

        if (returnDaysLeft < 0) {

          newNotifications.push({
            id: `return-${purchase.id}`,
            type: "expired",
            icon: "❌",
            title: "Return Window Expired",
            message: `${purchase.product}'s return window has expired.`,
            date: purchase.returnBy,
          });

        } else if (returnDaysLeft <= 3) {

          newNotifications.push({
            id: `return-${purchase.id}`,
            type: "urgent",
            icon: "🚨",
            title: "Return Window Ending Soon!",
            message: `${purchase.product} has only ${returnDaysLeft} ${
              returnDaysLeft === 1 ? "day" : "days"
            } left to return.`,
            date: purchase.returnBy,
          });

        } else if (returnDaysLeft <= 7) {

          newNotifications.push({
            id: `return-${purchase.id}`,
            type: "warning",
            icon: "🔔",
            title: "Return Window Closing Soon",
            message: `${purchase.product} has ${returnDaysLeft} days left to return.`,
            date: purchase.returnBy,
          });

        }
      }


      /* WARRANTY ALERT */

      if (
        purchase.warrantyUntil &&
        purchase.warranty !== "none"
      ) {

        const warrantyDaysLeft = getDaysLeft(
          purchase.warrantyUntil
        );

        if (warrantyDaysLeft < 0) {

          newNotifications.push({
            id: `warranty-${purchase.id}`,
            type: "expired",
            icon: "🛡️",
            title: "Warranty Expired",
            message: `${purchase.product}'s warranty has expired.`,
            date: purchase.warrantyUntil,
          });

        } else if (warrantyDaysLeft <= 3) {

          newNotifications.push({
            id: `warranty-${purchase.id}`,
            type: "urgent",
            icon: "⚠️",
            title: "Warranty Expiring Very Soon!",
            message: `${purchase.product}'s warranty expires in ${warrantyDaysLeft} ${
              warrantyDaysLeft === 1 ? "day" : "days"
            }.`,
            date: purchase.warrantyUntil,
          });

        } else if (warrantyDaysLeft <= 7) {

          newNotifications.push({
            id: `warranty-${purchase.id}`,
            type: "warning",
            icon: "🛡️",
            title: "Warranty Expiring Soon",
            message: `${purchase.product}'s warranty expires in ${warrantyDaysLeft} days.`,
            date: purchase.warrantyUntil,
          });

        }
      }

    });

    setNotifications(newNotifications);
  };


  /* ================= CHECK WHEN PURCHASES CHANGE ================= */

  useEffect(() => {
    checkNotifications(purchases);
  }, [purchases]);


  /* ================= CLOSE NOTIFICATION ================= */

  const closeNotification = (id) => {
    setNotifications((current) =>
      current.filter(
        (notification) =>
          notification.id !== id
      )
    );
  };


  /* ================= ADD PURCHASE ================= */

  const addPurchase = (e) => {
    e.preventDefault();

    if (
      !formData.product ||
      !formData.deliveredDate ||
      !formData.returnDays ||
      !formData.warranty
    ) {
      alert("Please fill all the purchase details.");
      return;
    }


    /* Calculate Return Date */

    const returnBy = calculateDate(
      formData.deliveredDate,
      formData.returnDays,
      "days"
    );


    /* Calculate Warranty Date */

    let warrantyUntil = "";

    if (formData.warranty !== "none") {

      const [amount, type] =
        formData.warranty.split("-");

      warrantyUntil = calculateDate(
        formData.deliveredDate,
        amount,
        type
      );
    }


    const newPurchase = {
      id: Date.now(),

      product: formData.product,

      deliveredDate:
        formData.deliveredDate,

      returnDays:
        formData.returnDays,

      returnBy: returnBy,

      warranty:
        formData.warranty,

      warrantyUntil:
        warrantyUntil,
    };


    setPurchases((current) => [
      ...current,
      newPurchase,
    ]);


    setFormData({
      product: "",
      deliveredDate: "",
      returnDays: "",
      warranty: "",
    });

    setShowForm(false);
  };


  /* ================= DELETE PURCHASE ================= */

  const deletePurchase = (id) => {
    setPurchases((current) =>
      current.filter(
        (item) => item.id !== id
      )
    );
  };


  return (
    <div className="app">


      {/* =================================================
          NOTIFICATION POP-UPS
          ================================================= */}

      <div className="notification-container">

        {notifications.map((notification) => (

          <div
            className={`notification ${notification.type}`}
            key={notification.id}
          >

            <div className="notification-icon">
              {notification.icon}
            </div>


            <div className="notification-content">

              <h4>
                {notification.title}
              </h4>

              <p>
                {notification.message}
              </p>

              <span>
                {notification.date
                  ? `Deadline: ${formatDate(
                      notification.date
                    )}`
                  : ""}
              </span>

            </div>


            <button
              className="notification-close"
              onClick={() =>
                closeNotification(
                  notification.id
                )
              }
            >
              ×
            </button>

          </div>

        ))}

      </div>


      {/* ================= FLOATING OBJECTS ================= */}

      <div className="floating-layer">

        <div className="float-item bag bag-1">
          🛍️
        </div>

        <div className="float-item bag bag-2">
          🛒
        </div>

        <div className="float-item package package-1">
          📦
        </div>

        <div className="float-item package package-2">
          🎁
        </div>

        <div className="float-item item item-1">
          👟
        </div>

        <div className="float-item item item-2">
          👕
        </div>

        <div className="float-item item item-3">
          🧴
        </div>

        <div className="float-item item item-4">
          🎧
        </div>

        <div className="float-item sparkle sparkle-1">
          ✦
        </div>

        <div className="float-item sparkle sparkle-2">
          ✧
        </div>

        <div className="float-item sparkle sparkle-3">
          ✦
        </div>

      </div>


      {/* ================= NAVBAR ================= */}

      <nav className="navbar">

        <a
          href="#home"
          className="logo-section"
        >

          <div className="logo-icon">
            ↩
          </div>

          <div>
            <h2>ReturnRadar</h2>
            <span>
              Never miss a return again.
            </span>
          </div>

        </a>


        <div className="nav-links">

          <a href="#about">
            About
          </a>

          <a href="#features">
            Features
          </a>

          <a href="#dashboard">
            Dashboard
          </a>

        </div>


        <button
          className="nav-add-button"
          onClick={() => setShowForm(true)}
        >
          <span>＋</span>
          Add Purchase
        </button>

      </nav>


      {/* ================= MAIN ================= */}

      <main className="main-container">


        {/* ================= HERO ================= */}

        <section
          className="hero-section"
          id="home"
        >

          <div className="hero-content">

            <div className="small-label">
              ✦ SMART PURCHASE TRACKER
            </div>

            <h1>
              Keep track of every
              <span>
                {" "}return & warranty.
              </span>
            </h1>

            <p>
              ReturnRadar helps you remember
              return windows, replacement periods
              and warranty deadlines — so you never
              lose money because you forgot a date.
            </p>


            <div className="hero-buttons">

              <button
                className="primary-button"
                onClick={() => setShowForm(true)}
              >
                <span>＋</span>
                Track a Purchase
              </button>

              <a
                href="#dashboard"
                className="secondary-button"
              >
                View Dashboard
                <span>↓</span>
              </a>

            </div>

          </div>


          <div className="hero-card-wrapper">

            <div className="hero-card">

              <div className="card-top">

                <div>

                  <span className="card-label">
                    YOUR PURCHASE
                  </span>

                  <h3>
                    Wireless Headphones
                  </h3>

                </div>

                <div className="product-icon">
                  🎧
                </div>

              </div>


              <div className="deadline-card">

                <div className="deadline-icon">
                  ↩
                </div>

                <div className="deadline-info">

                  <span>
                    RETURN WINDOW
                  </span>

                  <strong>
                    12 days left
                  </strong>

                </div>

                <div className="status-dot"></div>

              </div>


              <div className="progress-area">

                <div className="progress-header">

                  <span>
                    Return period
                  </span>

                  <span>
                    68%
                  </span>

                </div>

                <div className="progress-bar">

                  <div className="progress-fill"></div>

                </div>

              </div>


              <div className="mini-details">

                <div>

                  <span>
                    Delivered
                  </span>

                  <strong>
                    12 Jul 2026
                  </strong>

                </div>

                <div>

                  <span>
                    Return by
                  </span>

                  <strong>
                    24 Jul 2026
                  </strong>

                </div>

              </div>

            </div>

          </div>

        </section>


        {/* ================= ABOUT ================= */}

        <section
          className="about-section"
          id="about"
        >

          <div className="about-content">

            <div className="about-text">

              <span className="section-label">
                ABOUT RETURNRADAR
              </span>

              <h2>
                Your purchases deserve
                <span>
                  {" "}a second look.
                </span>
              </h2>

              <p>
                Online shopping is convenient,
                but keeping track of return windows,
                replacement periods and warranties
                can be difficult.
              </p>

              <p>
                ReturnRadar gives you one simple
                place to record your purchases and
                keep an eye on important deadlines.
              </p>

              <a
                href="#dashboard"
                className="about-button"
              >
                Start Tracking
                <span>→</span>
              </a>

            </div>


            <div className="about-visual">

              <div className="about-main-card">

                <div className="about-card-icon">
                  🛍️
                </div>

                <h3>
                  Never miss a deadline.
                </h3>

                <p>
                  Track returns, replacements
                  and warranties from one simple
                  dashboard.
                </p>

                <div className="about-stats">

                  <div>
                    <strong>01</strong>
                    <span>Track</span>
                  </div>

                  <div>
                    <strong>02</strong>
                    <span>Monitor</span>
                  </div>

                  <div>
                    <strong>03</strong>
                    <span>Act</span>
                  </div>

                </div>

              </div>

            </div>

          </div>

        </section>


        {/* ================= FEATURES ================= */}

        <section
          className="features-section"
          id="features"
        >

          <div className="section-heading">

            <span>
              WHY RETURNRADAR?
            </span>

            <h2>
              Everything important,
              in one place.
            </h2>

            <p>
              Simple tools designed to make
              post-purchase tracking easier.
            </p>

          </div>


          <div className="features-grid">

            <div className="feature-card">

              <div className="feature-icon purple">
                ↩
              </div>

              <h3>
                Return Tracking
              </h3>

              <p>
                Keep an eye on every return
                deadline before it expires.
              </p>

            </div>


            <div className="feature-card">

              <div className="feature-icon blue">
                ⟳
              </div>

              <h3>
                Warranty Tracking
              </h3>

              <p>
                Know exactly when your product
                warranty is about to end.
              </p>

            </div>


            <div className="feature-card">

              <div className="feature-icon orange">
                🔔
              </div>

              <h3>
                Smart Alerts
              </h3>

              <p>
                Get notified when your return
                or warranty deadline is approaching.
              </p>

            </div>


            <div className="feature-card">

              <div className="feature-icon green">
                ✓
              </div>

              <h3>
                Stay Organized
              </h3>

              <p>
                Keep all your purchase information
                neatly organized in one dashboard.
              </p>

            </div>

          </div>

        </section>


        {/* ================= DASHBOARD ================= */}

        <section
          className="dashboard-section"
          id="dashboard"
        >

          <div className="dashboard-heading">

            <div>

              <span className="section-label">
                YOUR RADAR
              </span>

              <h2>
                Purchase Dashboard
              </h2>

            </div>

            <button
              className="dashboard-add"
              onClick={() => setShowForm(true)}
            >
              ＋ Add Purchase
            </button>

          </div>


          {purchases.length === 0 ? (

            <div className="empty-dashboard">

              <div className="empty-icon">
                🛍️
              </div>

              <h3>
                No purchases tracked yet
              </h3>

              <p>
                Add your first purchase and let
                ReturnRadar keep an eye on your
                important deadlines.
              </p>

              <button
                className="primary-button"
                onClick={() => setShowForm(true)}
              >
                ＋ Add Your First Purchase
              </button>

            </div>

          ) : (

            <div className="purchase-grid">

              {purchases.map((purchase) => {

                const daysLeft =
                  getDaysLeft(
                    purchase.returnBy
                  );

                const warrantyDaysLeft =
                  purchase.warrantyUntil
                    ? getDaysLeft(
                        purchase.warrantyUntil
                      )
                    : null;


                return (

                  <div
                    className="purchase-card"
                    key={purchase.id}
                  >

                    <div className="purchase-top">

                      <div className="purchase-product-icon">
                        📦
                      </div>

                      <button
                        className="delete-button"
                        onClick={() =>
                          deletePurchase(
                            purchase.id
                          )
                        }
                      >
                        ×
                      </button>

                    </div>


                    <h3>
                      {purchase.product}
                    </h3>


                    <div className="purchase-date">
                      Delivered:{" "}
                      {formatDate(
                        purchase.deliveredDate
                      )}
                    </div>


                    {/* RETURN */}

                    <div className="purchase-deadline">

                      <div>

                        <span>
                          Return by
                        </span>

                        <strong>
                          {formatDate(
                            purchase.returnBy
                          )}
                        </strong>

                      </div>


                      <div
                        className={
                          daysLeft <= 3
                            ? "days urgent"
                            : "days"
                        }
                      >

                        {daysLeft >= 0
                          ? `${daysLeft} days left`
                          : "Expired"}

                      </div>

                    </div>


                    {/* WARRANTY */}

                    <div className="warranty-row">

                      {purchase.warranty === "none" ? (

                        <>
                          🛡️ No Warranty
                        </>

                      ) : (

                        <>
                          🛡️ Warranty until{" "}
                          {formatDate(
                            purchase.warrantyUntil
                          )}

                          {warrantyDaysLeft !== null && (
                            <span>
                              {" "}
                              (
                              {warrantyDaysLeft >= 0
                                ? `${warrantyDaysLeft} days left`
                                : "Expired"}
                              )
                            </span>
                          )}
                        </>

                      )}

                    </div>

                  </div>

                );

              })}

            </div>

          )}

        </section>

      </main>


      {/* =================================================
          ADD PURCHASE MODAL
          ================================================= */}

      {showForm && (

        <div
          className="modal-overlay"
          onClick={() =>
            setShowForm(false)
          }
        >

          <div
            className="modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <button
              className="modal-close"
              onClick={() =>
                setShowForm(false)
              }
            >
              ×
            </button>


            <div className="modal-icon">
              🛍️
            </div>


            <h2>
              Add a Purchase
            </h2>

            <p className="modal-description">
              Enter your delivery date and
              return or warranty period.
              ReturnRadar will calculate
              the deadlines automatically.
            </p>


            <form onSubmit={addPurchase}>


              {/* PRODUCT */}

              <div className="form-group">

                <label>
                  Product Name
                </label>

                <input
                  type="text"
                  name="product"
                  value={formData.product}
                  onChange={handleChange}
                  placeholder="e.g. Wireless Headphones"
                />

              </div>


              {/* DELIVERED DATE */}

              <div className="form-group">

                <label>
                  Delivered Date
                </label>

                <input
                  type="date"
                  name="deliveredDate"
                  value={formData.deliveredDate}
                  onChange={handleChange}
                />

              </div>


              {/* RETURN WINDOW */}

              <div className="form-group">

                <label>
                  Return Window
                </label>

                <select
                  name="returnDays"
                  value={formData.returnDays}
                  onChange={handleChange}
                >

                  <option value="">
                    Select return period
                  </option>

                  <option value="3">
                    3 days
                  </option>

                  <option value="7">
                    7 days
                  </option>

                  <option value="10">
                    10 days
                  </option>

                  <option value="15">
                    15 days
                  </option>

                  <option value="30">
                    30 days
                  </option>

                  <option value="60">
                    60 days
                  </option>

                </select>

              </div>


              {/* WARRANTY */}

              <div className="form-group">

                <label>
                  Warranty Period
                </label>

                <select
                  name="warranty"
                  value={formData.warranty}
                  onChange={handleChange}
                >

                  <option value="">
                    Select warranty period
                  </option>

                  <option value="none">
                    No Warranty
                  </option>

                  <option value="1-month">
                    1 Month
                  </option>

                  <option value="3-months">
                    3 Months
                  </option>

                  <option value="6-months">
                    6 Months
                  </option>

                  <option value="1-years">
                    1 Year
                  </option>

                  <option value="2-years">
                    2 Years
                  </option>

                  <option value="3-years">
                    3 Years
                  </option>

                  <option value="5-years">
                    5 Years
                  </option>

                </select>

              </div>


              {/* DATE PREVIEW */}

              {formData.deliveredDate &&
                formData.returnDays && (

                <div className="date-preview">

                  <div>

                    <span>
                      Return By
                    </span>

                    <strong>
                      {formatDate(
                        calculateDate(
                          formData.deliveredDate,
                          formData.returnDays,
                          "days"
                        )
                      )}
                    </strong>

                  </div>


                  {formData.warranty &&
                    formData.warranty !== "none" && (

                    <div>

                      <span>
                        Warranty Until
                      </span>

                      <strong>

                        {(() => {

                          const [
                            amount,
                            type
                          ] =
                            formData.warranty
                              .split("-");

                          return formatDate(
                            calculateDate(
                              formData.deliveredDate,
                              amount,
                              type
                            )
                          );

                        })()}

                      </strong>

                    </div>

                  )}

                </div>

              )}


              <button
                type="submit"
                className="submit-button"
              >
                Save Purchase
              </button>

            </form>

          </div>

        </div>

      )}


      {/* ================= FOOTER ================= */}

      <footer>

        <div className="footer-logo">
          ↩ ReturnRadar
        </div>

        <p>
          Track it. Return it. Never miss it.
        </p>

      </footer>

    </div>
  );
}

export default App;
