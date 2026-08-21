import { Link } from "react-router-dom";
import "./HomePage.css";

function HomePage() {
  const features = [
    "Browse products",
    "Manage your shopping cart",
    "Place and track orders",
  ];

  return (
    <section className="welcome-card">
      <p className="eyebrow">Welcome to Shopper Stop</p>

      <h1>Everything you need in one place.</h1>

      <p className="welcome-text">
        Explore products, manage your cart, and complete your shopping journey
        through a simple online experience.
      </p>

      <Link className="primary-link" to="/products">
        Browse products
      </Link>

      <div className="feature-section">
        <h2>What you can do</h2>

        <ul className="feature-list">
          {features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default HomePage;