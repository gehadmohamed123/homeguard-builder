import { useState } from "react";
import data from "./data/products.json";

const STORAGE_KEY = "homeguard-system";

const loadSaved = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
};

function App() {
  const [activeStep, setActiveStep] = useState(1);
  const [quantities, setQuantities] = useState(
    () => loadSaved()?.quantities ?? data.initialQuantities
  );
  const [selectedVariants, setSelectedVariants] = useState(
    () => loadSaved()?.selectedVariants ?? {}
  );
  const [message, setMessage] = useState("");
  const cameras = data.cameras;

  const steps = [
    { id: 1, title: "Choose your cameras", icon: "/images/cameras.png" },
    { id: 2, title: "Choose your plan", icon: "/images/plan.png" },
    { id: 3, title: "Choose your sensors", icon: "/images/sensors.png" },
    { id: 4, title: "Add extra protection", icon: "/images/protection.png" },
  ];

  const getVariant = (camera) =>
    selectedVariants[camera.id] || camera.variants[0]?.id || "default";

  const getKey = (camera) => `${camera.id}:${getVariant(camera)}`;

  const getProductQty = (camera) =>
    Object.entries(quantities)
      .filter(([key]) => key.startsWith(`${camera.id}:`))
      .reduce((sum, [, qty]) => sum + qty, 0);

  const changeQty = (key, diff) => {
    setQuantities((prev) => ({
      ...prev,
      [key]: Math.max(0, (prev[key] || 0) + diff),
    }));
  };

  const countSelected = (products) =>
    products.filter((p) => getProductQty(p) > 0).length;

  const stepCounts = {
    1: countSelected(data.cameras),
    2: 1,
    3: countSelected(data.sensors),
    4: countSelected(data.accessories),
  };

  const getItems = (products) =>
    products.flatMap((product) => {
      const variants =
        product.variants.length > 0
          ? product.variants
          : [{ id: "default", label: "" }];

      return variants
        .map((variant) => {
          const key = `${product.id}:${variant.id}`;
          return { key, product, variant, qty: quantities[key] || 0 };
        })
        .filter((item) => item.qty > 0);
    });

  const reviewGroups = [
    { title: "Cameras", items: getItems(data.cameras) },
    { title: "Sensors", items: getItems(data.sensors) },
    { title: "Accessories", items: getItems(data.accessories) },
  ].filter((group) => group.items.length > 0);

  const allItems = reviewGroups.flatMap((group) => group.items);

  const itemsTotal = allItems.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );
  const itemsOldTotal = allItems.reduce(
    (sum, item) => sum + (item.product.oldPrice ?? item.product.price) * item.qty,
    0
  );

  const total = itemsTotal + data.plan.price;
  const oldTotal = itemsOldTotal + data.plan.oldPrice + data.shipping.oldPrice;
  const savings = oldTotal - total;

  const saveSystem = () => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ quantities, selectedVariants })
      );
      setMessage("Your system was saved.");
    } catch {
      setMessage("Couldn’t save your system.");
    }
  };

  const checkout = () => {
    setMessage("Thanks! Checkout isn’t available in this prototype.");
  };

  return (
    <main className="page-layout">
      <section className="builder-section">
        <h1 className="mobile-title">Let’s get started!</h1>

        <div className="steps-container">
          {steps.map((step) => (
            <div
              className={`step-item ${activeStep === step.id ? "open" : ""}`}
              key={step.id}
            >
              <p className="step-progress">Step {step.id} of 4</p>
              <button
                className="step-header"
                onClick={() => setActiveStep(step.id)}
              >
                <span className="step-title">
                  <img src={step.icon} alt="" className="step-icon" />
                  {step.title}
                </span>
                <span className="step-indicator">
                  <span
                    className={`selected-count ${
                      activeStep === step.id ? "" : "collapsed-count"
                    }`}
                  >
                    {stepCounts[step.id]} selected
                  </span>
                  <span className={`chevron ${activeStep === step.id ? "up" : ""}`} />
                </span>
              </button>

              {activeStep === step.id && (
                <div className="step-content">
                  {step.id === 1 ? (
                    <>
                      <div className="cameras-grid">
                        {cameras.map((camera) => (
                          <div
                            className={`camera-card ${getProductQty(camera) > 0 ? "selected" : ""}`}
                            key={camera.id}
                          >
                            <div className="card-image">
                              <img src={camera.image} alt={camera.name} />
                            </div>

                            <div className="card-info">
                              <h3>{camera.name}</h3>
                              <p>
                                {camera.description}{" "}
                                <a href="#" className="learn-more">Learn More</a>
                              </p>

                              {camera.variants.length > 0 && (
                                <div className="variants">
                                  {camera.variants.map((variant) => (
                                    <button
                                      key={variant.id}
                                      className={`variant-chip ${getVariant(camera) === variant.id ? "active" : ""}`}
                                      onClick={() =>
                                        setSelectedVariants((prev) => ({ ...prev, [camera.id]: variant.id }))
                                      }
                                    >
                                      <img src={variant.image} alt="" className="variant-thumb" />
                                      {variant.label}
                                    </button>
                                  ))}
                                </div>
                              )}

                              <div className="card-footer">
                                <div className="qty">
                                  <button
                                    disabled={(quantities[getKey(camera)] || 0) === 0}
                                    onClick={() => changeQty(getKey(camera), -1)}
                                  >
                                    −
                                  </button>
                                  <span>{quantities[getKey(camera)] || 0}</span>
                                  <button onClick={() => changeQty(getKey(camera), 1)}>+</button>
                                </div>

                                <div className="camera-price">
                                  {camera.oldPrice && (
                                    <span className="old-price">${camera.oldPrice}</span>
                                  )}
                                  <span>${camera.price}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button className="next-btn" onClick={() => setActiveStep(2)}>
                        Next: Choose your plan
                      </button>
                    </>
                  ) : (
                    <p>{step.title} products will appear here.</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <aside className="review-section">
        <div className="review-list">
          <p className="review-label">Review</p>
          <h2 className="review-title">Your security system</h2>
          <p className="review-subtitle">
            Review your personalized protection system designed to keep what matters most safe.
          </p>

          {reviewGroups.length === 0 && <p>Your selected products will appear here.</p>}

          {reviewGroups.map((group) => (
            <div className="review-group" key={group.title}>
              <p className="review-group-title">{group.title}</p>

              {group.items.map((item) => (
                <div className="review-item" key={item.key}>
                  <img
                    src={item.variant.image || item.product.image}
                    alt=""
                    className="review-thumb"
                  />

                  <div className="review-name">
                    {item.product.name}
                    {item.variant.label && (
                      <span className="review-variant">{item.variant.label}</span>
                    )}
                  </div>

                  <div className="qty">
                    <button
                      disabled={item.product.required}
                      onClick={() => changeQty(item.key, -1)}
                    >
                      −
                    </button>
                    <span>{item.qty}</span>
                    <button
                      disabled={item.product.required}
                      onClick={() => changeQty(item.key, 1)}
                    >
                      +
                    </button>
                  </div>

                  <div className="review-price">
                    {item.product.oldPrice && (
                      <span className="review-old-price">
                        ${(item.product.oldPrice * item.qty).toFixed(2)}
                      </span>
                    )}
                    <span className="review-new-price">
                      {item.product.price === 0
                        ? "FREE"
                        : `$${(item.product.price * item.qty).toFixed(2)}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ))}

          <div className="review-group">
            <p className="review-group-title">
              <span className="mobile-only">Home monitoring </span>Plan
            </p>
            <div className="review-plan">
              <img src={data.plan.image} alt={data.plan.name} className="plan-logo" />
              <div className="review-price">
                <span className="review-old-price">${data.plan.oldPrice}/mo</span>
                <span className="review-new-price">${data.plan.price}/mo</span>
              </div>
            </div>
          </div>

          <div className="review-shipping">
            <img src={data.shipping.image} alt="" className="review-thumb" />
            <span className="review-name">{data.shipping.name}</span>
            <div className="review-price">
              <span className="review-old-price">${data.shipping.oldPrice}</span>
              <span className="review-new-price">FREE</span>
            </div>
          </div>
        </div>

        <div className="review-summary">
          <div className="review-total">
            <img src={data.guarantee} alt="100% satisfaction guarantee" className="guarantee-badge" />
            <div className="returns-text">
              <strong>{data.returns.title}</strong>
              <p>{data.returns.text}</p>
            </div>
            <div className="total-info">
              <span className="financing-tag">{data.financing}</span>
              <div className="total-prices">
                <span className="total-old">${oldTotal.toFixed(2)}</span>
                <span className="total-new">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {savings > 0 && (
            <p className="savings-note">
              Congrats! You’re saving ${savings.toFixed(2)} on your security bundle!
            </p>
          )}

          <button className="checkout-btn" onClick={checkout}>
            Checkout
          </button>

          <button className="save-link" onClick={saveSystem}>
            Save my system for later
          </button>

          {message && <p className="review-message">{message}</p>}
        </div>
      </aside>
    </main>
  );
}

export default App;