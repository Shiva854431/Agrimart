import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout/Layout";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/auth";
import { useCart } from "../../context/cart";
import toast from "react-hot-toast";
import "../../styles/ProductStyles.css";

const ProductDetail = () => {
  const params = useParams();
  const navigate = useNavigate();
  const [auth, setAuth] = useAuth();
  const [cart, setCart] = useCart();
  const [product, setProduct] = useState({});
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    if (params?.slug) {
      getProduct();
    }
  }, [params?.slug]);

  const getProduct = async () => {
    try {
      const { data } = await axios.get(
        `http://localhost:8080/api/v1/product/get-product/${params.slug}`
      );
      setProduct(data?.product);
      getSimilarProduct(data?.product._id, data?.product.category._id);
      getReviews(data?.product._id);
    } catch (error) {
      console.log(error);
    }
  };

  const getSimilarProduct = async (pid, cid) => {
    try {
      const { data } = await axios.get(
        `http://localhost:8080/api/v1/product/related-product/${pid}/${cid}`
      );
      setRelatedProducts(data?.products);
    } catch (error) {
      console.log(error);
    }
  };

  const getReviews = async (pid) => {
    try {
      const { data } = await axios.get(
        `http://localhost:8080/api/v1/reviews/product/${pid}`
      );
      setReviews(data?.reviews || []);
    } catch (error) {
      console.log(error);
      setReviews([]);
    }
  };

  const calculateFreshness = (harvestedDate) => {
    const harvested = new Date(harvestedDate);
    const now = new Date();
    const daysDiff = Math.floor((now - harvested) / (1000 * 60 * 60 * 24));
    
    if (daysDiff <= 1) return { level: "Very Fresh", color: "success", icon: "🌟" };
    if (daysDiff <= 3) return { level: "Fresh", color: "info", icon: "🍃" };
    if (daysDiff <= 7) return { level: "Good", color: "primary", icon: "👍" };
    if (daysDiff <= 14) return { level: "Fair", color: "warning", icon: "⚠️" };
    return { level: "Old", color: "danger", icon: "❌" };
  };

  const getQualityBadge = (quality) => {
    const badges = {
      "Premium": { class: "bg-warning text-dark", icon: "⭐" },
      "Grade A": { class: "bg-success text-white", icon: "🥇" },
      "Grade B": { class: "bg-info text-white", icon: "🥈" },
      "Organic": { class: "bg-success text-white", icon: "🌿" }
    };
    return badges[quality] || { class: "bg-secondary text-white", icon: "📋" };
  };

  const addToCart = (product) => {
    if (!auth?.user) {
      toast.error("Please login to add products to cart");
      navigate("/login");
      return;
    }

    if (auth?.user?.role === 1) {
      toast.error("Farmers cannot add products to cart. This feature is for consumers only.");
      return;
    }

    let existingCart = [...cart];
    const existingProductIndex = existingCart.findIndex(item => item._id === product._id);
    
    if (existingProductIndex !== -1) {
      existingCart[existingProductIndex].quantity += selectedQuantity;
    } else {
      existingCart.push({
        ...product,
        quantity: selectedQuantity
      });
    }
    
    setCart(existingCart);
    localStorage.setItem('cart', JSON.stringify(existingCart));
    toast.success(`${product.name} added to cart!`);
  };

  const buyNow = (product) => {
    if (!auth?.user) {
      toast.error("Please login to purchase products");
      navigate("/login");
      return;
    }

    if (auth?.user?.role === 1) {
      toast.error("Farmers cannot purchase products. This feature is for consumers only.");
      return;
    }

    addToCart(product);
    navigate("/cart");
  };

  if (!product) {
    return (
      <Layout title="Product Not Found">
        <div className="text-center py-5">
          <h4>Product not found</h4>
          <button className="btn btn-primary" onClick={() => navigate("/products")}>
            Browse Products
          </button>
        </div>
      </Layout>
    );
  }

  const freshness = calculateFreshness(product.harvestedDate);
  const qualityBadge = getQualityBadge(product.quality);

  return (
    <Layout title={product?.name || "Product Details - ArovaStore"}>
      <div className="row container product-detail">
        <div className="col-md-6">
          <div className="product-image-section">
            <div className="main-image">
              <img 
                src={product.image || "https://picsum.photos/seed/product/600/400"} 
                alt={product.name}
                className="img-fluid rounded"
              />
            </div>
            
            <div className="badges-overlay">
              <span className={`badge ${qualityBadge.class} me-2`}>
                {qualityBadge.icon} {qualityBadge.text}
              </span>
              <span className={`badge bg-${freshness.color}`}>
                {freshness.icon} {freshness.level}
              </span>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="product-info">
            <h2 className="product-title mb-3">{product.name}</h2>
            
            <div className="farmer-profile mb-3">
              <div className="d-flex align-items-center mb-2">
                <img 
                  src="https://picsum.photos/seed/farmer/100/100" 
                  alt="Farmer" 
                  className="farmer-avatar me-3"
                />
                <div>
                  <h6 className="mb-0">{product.farmerName || "Local Farmer"}</h6>
                  <small className="text-muted">
                    <i className="fas fa-map-marker-alt me-1"></i>
                    {product.farmLocation || "Bangalore, Karnataka"}
                  </small>
                </div>
              </div>
            </div>

            <div className="product-details mb-3">
              <div className="detail-item">
                <span className="detail-label">Category:</span>
                <span className="detail-value">{product.category}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Price:</span>
                <span className="detail-value fw-bold text-success">
                  ₹{product.price} / {product.unit}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Available:</span>
                <span className="detail-value">{product.quantity} {product.unit}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Harvested:</span>
                <span className="detail-value">{new Date(product.harvestedDate).toLocaleDateString()}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Shelf Life:</span>
                <span className="detail-value">{product.shelfLife || "N/A"}</span>
              </div>
            </div>

            <div className="quantity-selector mb-3">
              <label className="form-label">Quantity:</label>
              <div className="d-flex align-items-center">
                <button 
                  className="btn btn-outline-secondary"
                  onClick={() => setSelectedQuantity(Math.max(1, selectedQuantity - 1))}
                  disabled={selectedQuantity <= 1}
                >
                  <i className="fas fa-minus"></i>
                </button>
                <span className="mx-3 fw-bold">{selectedQuantity} {product.unit}</span>
                <button 
                  className="btn btn-outline-secondary"
                  onClick={() => setSelectedQuantity(selectedQuantity + 1)}
                  disabled={selectedQuantity >= product.quantity}
                >
                  <i className="fas fa-plus"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        {auth?.user && auth?.user?.role === 0 && (
          <div className="action-buttons mb-4">
            <div className="d-grid gap-2">
              <button 
                className="btn btn-primary btn-lg"
                onClick={() => addToCart(product)}
                disabled={selectedQuantity > product.quantity}
              >
                <i className="fas fa-shopping-cart me-2"></i>
                Add to Cart
              </button>
              <button 
                className="btn btn-success btn-lg"
                onClick={() => buyNow(product)}
                disabled={selectedQuantity > product.quantity}
              >
                <i className="fas fa-bolt me-2"></i>
                Buy Now
              </button>
            </div>
            {selectedQuantity > product.quantity && (
              <small className="text-danger d-block mt-1">
                Only {product.quantity} {product.unit} available
              </small>
            )}
          </div>
        )}

        {auth?.user?.role === 1 && (
          <div className="alert alert-info mb-4">
            <i className="fas fa-info-circle me-2"></i>
            <strong>Farmer View:</strong> You are viewing this product as a farmer. 
            Consumers can purchase this product using the "Add to Cart" and "Buy Now" buttons.
          </div>
        )}

        {!auth?.user && (
          <div className="alert alert-warning mb-4">
            <i className="fas fa-exclamation-triangle me-2"></i>
            <strong>Please Login:</strong> <a href="/login" className="alert-link">Login as a consumer</a> to purchase this product with "Buy Now" and "Add to Cart" buttons.
          </div>
        )}

        <div className="description mb-4">
          <h5>Description</h5>
          <p>{product.description}</p>
        </div>

        <div className="farm-story mb-4">
          <h5 className="mb-3">
            <i className="fas fa-book-open me-2"></i>
            Farm Story
          </h5>
          <div className="story-content">
            <p>{product.farmStory || "This product is grown with care and dedication to quality."}</p>
            <div className="story-meta">
              <small className="text-muted">
                <i className="fas fa-heart text-danger me-1"></i>
                Grown with love by {product.farmerName || "local farmers"}
              </small>
            </div>
          </div>
        </div>

        <div className="reviews-section mb-4">
          <h5 className="mb-3">
            <i className="fas fa-star text-warning me-2"></i>
            Customer Reviews
          </h5>
          {reviews.length > 0 ? (
            <div className="reviews-list">
              {reviews.map(review => (
                <div key={review._id} className="review-card mb-3">
                  <div className="review-header">
                    <div className="review-rating">
                      {[...Array(5)].map((_, i) => (
                        <i 
                          key={i}
                          className={`fas fa-star ${i < review.rating ? 'text-warning' : 'text-muted'}`}
                        ></i>
                      ))}
                      <span className="ms-2">{review.rating}</span>
                    </div>
                    <div className="review-meta">
                      <strong>{review.userName}</strong>
                      <small className="text-muted">
                        {new Date(review.date).toLocaleDateString()}
                      </small>
                    </div>
                  </div>
                  <div className="review-comment">
                    <p>{review.comment}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-3">
              <p className="text-muted">No reviews yet. Be the first to review!</p>
            </div>
          )}
        </div>

        {relatedProducts.length > 0 && (
          <div className="related-products mt-5">
            <h4 className="mb-4">
              <i className="fas fa-leaf text-success me-2"></i>
              Related Products
            </h4>
            <div className="row">
              {relatedProducts.map(relatedProduct => {
                const relatedQuality = getQualityBadge(relatedProduct.quality);
                return (
                  <div key={relatedProduct._id} className="col-md-6 col-lg-3 mb-4">
                    <div className="related-product-card">
                      <img 
                        src={relatedProduct.image} 
                        alt={relatedProduct.name}
                        className="card-img-top"
                      />
                      <div className="card-body">
                        <h6 className="card-title">{relatedProduct.name}</h6>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="fw-bold text-success">₹{relatedProduct.price}</span>
                          <span className={`badge ${relatedQuality.class}`}>
                            {relatedQuality.icon}
                          </span>
                        </div>
                        <button 
                          className="btn btn-outline-success btn-sm w-100"
                          onClick={() => navigate(`/product/${relatedProduct.slug}`)}
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        )}
      </div>
    </Layout>
  );
};

export default ProductDetail;
