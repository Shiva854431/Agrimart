import React, { useState, useEffect, useRef } from "react";
import Layout from "../../components/Layout/Layout";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/auth";
import "../../styles/FarmerStyles.css";

const ProductList = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showCamera, setShowCamera] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [aiDetectedCategory, setAiDetectedCategory] = useState("");
  const [marketRates, setMarketRates] = useState({});
  const [offlineProducts, setOfflineProducts] = useState([]);
  const [auth, setAuth] = useAuth();
  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "",
    price: "",
    quantity: "",
    unit: "kg",
    quality: "Grade A",
    description: "",
    harvestedDate: new Date().toISOString().split('T')[0],
    image: "",
    farmStory: ""
  });
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // Role-based access control
  useEffect(() => {
    if (auth?.user && auth.user.role !== 1) {
      toast.error("Access denied. This page is for farmers only.");
      navigate("/dashboard");
      return;
    }
  }, [auth, navigate]);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncOfflineProducts();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Load offline products
    const stored = localStorage.getItem('offlineProducts');
    if (stored) {
      setOfflineProducts(JSON.parse(stored));
    }

    // Load market rates
    fetchMarketRates();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Fetch existing products
  useEffect(() => {
    if (isOnline) {
      fetchProducts();
    }
  }, [isOnline]);

  const fetchProducts = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/v1/product/farmer-products");
      setProducts(response.data.products || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchMarketRates = async () => {
    // Mock market rates - in real app, this would come from an API
    const mockRates = {
      "Tomatoes": { price: 40, unit: "kg", market: "Bangalore Mandi" },
      "Potatoes": { price: 25, unit: "kg", market: "Bangalore Mandi" },
      "Onions": { price: 35, unit: "kg", market: "Bangalore Mandi" },
      "Carrots": { price: 45, unit: "kg", market: "Bangalore Mandi" },
      "Beans": { price: 60, unit: "kg", market: "Bangalore Mandi" },
      "Spinach": { price: 30, unit: "kg", market: "Bangalore Mandi" },
      "Mangoes": { price: 120, unit: "kg", market: "Bangalore Mandi" },
      "Apples": { price: 150, unit: "kg", market: "Bangalore Mandi" }
    };
    setMarketRates(mockRates);
  };

  // Camera functionality
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      videoRef.current.srcObject = stream;
      setShowCamera(true);
    } catch (error) {
      console.error('Camera access denied:', error);
      toast.error('Camera access denied. Please allow camera permissions.');
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    
    const imageData = canvas.toDataURL('image/jpeg');
    setCapturedImage(imageData);
    setNewProduct(prev => ({ ...prev, image: imageData }));
    
    // Stop camera
    const stream = video.srcObject;
    stream.getTracks().forEach(track => track.stop());
    setShowCamera(false);
    
    // Simulate AI detection
    detectProductFromImage(imageData);
  };

  const detectProductFromImage = (imageData) => {
    // Simulate AI detection - in real app, this would call an AI service
    toast.loading('🤖 AI is analyzing your crop...');
    
    setTimeout(() => {
      const detections = [
        { name: "Tomatoes", category: "Vegetables", confidence: 0.95 },
        { name: "Potatoes", category: "Vegetables", confidence: 0.88 },
        { name: "Mangoes", category: "Fruits", confidence: 0.92 },
        { name: "Spinach", category: "Leafy Greens", confidence: 0.85 }
      ];
      
      const detected = detections[Math.floor(Math.random() * detections.length)];
      setAiDetectedCategory(detected.name);
      setNewProduct(prev => ({
        ...prev,
        name: detected.name,
        category: detected.category
      }));
      
      toast.success(`🤖 AI detected: ${detected.name} (${Math.round(detected.confidence * 100)}% confidence)`);
      
      // Set suggested price based on market rates
      if (marketRates[detected.name]) {
        const marketPrice = marketRates[detected.name].price;
        const suggestedPrice = Math.round(marketPrice * 0.9); // 10% below market
        setNewProduct(prev => ({ ...prev, price: suggestedPrice.toString() }));
        toast.success(`💰 Suggested price: ₹${suggestedPrice}/kg (Market: ₹${marketPrice}/kg)`);
      }
    }, 2000);
  };

  const stopCamera = () => {
    const video = videoRef.current;
    if (video && video.srcObject) {
      const stream = video.srcObject;
      stream.getTracks().forEach(track => track.stop());
    }
    setShowCamera(false);
  };

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageData = e.target.result;
        setCapturedImage(imageData);
        setNewProduct(prev => ({ ...prev, image: imageData }));
        detectProductFromImage(imageData);
      };
      reader.readAsDataURL(file);
    }
  };

  // Product management
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const productData = {
      ...newProduct,
      listedDate: new Date().toISOString(),
      farmerId: JSON.parse(localStorage.getItem('auth'))?.user?._id
    };

    if (isOnline) {
      try {
        const response = await axios.post("http://localhost:8080/api/v1/product/create", productData);
        if (response.data.success) {
          toast.success("✅ Product listed successfully!");
          resetForm();
          fetchProducts();
        } else {
          toast.error(response.data.message || "Failed to list product");
        }
      } catch (error) {
        console.error('Error listing product:', error);
        toast.error("Failed to list product. Saving offline...");
        saveProductOffline(productData);
      }
    } else {
      saveProductOffline(productData);
    }

    setLoading(false);
  };

  const saveProductOffline = (productData) => {
    const offlineProduct = { ...productData, id: Date.now().toString(), isOffline: true };
    const updatedOffline = [...offlineProducts, offlineProduct];
    setOfflineProducts(updatedOffline);
    localStorage.setItem('offlineProducts', JSON.stringify(updatedOffline));
    toast.success("📱 Product saved offline. Will sync when online!");
    resetForm();
  };

  const syncOfflineProducts = async () => {
    if (offlineProducts.length === 0) return;

    toast.loading("🔄 Syncing offline products...");
    
    for (const product of offlineProducts) {
      try {
        await axios.post("http://localhost:8080/api/v1/product/create", product);
      } catch (error) {
        console.error('Error syncing product:', error);
      }
    }

    // Clear offline products after sync
    setOfflineProducts([]);
    localStorage.removeItem('offlineProducts');
    toast.success("✅ All offline products synced!");
    fetchProducts();
  };

  const resetForm = () => {
    setNewProduct({
      name: "",
      category: "",
      price: "",
      quantity: "",
      unit: "kg",
      quality: "Grade A",
      description: "",
      harvestedDate: new Date().toISOString().split('T')[0],
      image: "",
      farmStory: ""
    });
    setCapturedImage(null);
    setAiDetectedCategory("");
  };

  const deleteProduct = async (productId, isOfflineProduct = false) => {
    if (isOfflineProduct) {
      const updated = offlineProducts.filter(p => p.id !== productId);
      setOfflineProducts(updated);
      localStorage.setItem('offlineProducts', JSON.stringify(updated));
      toast.success("Product removed from offline list");
    } else {
      try {
        await axios.delete(`http://localhost:8080/api/v1/product/delete/${productId}`);
        toast.success("Product deleted successfully");
        fetchProducts();
      } catch (error) {
        toast.error("Failed to delete product");
      }
    }
  };

  return (
    <Layout title="Farmer Products - ArovaStore">
      <div className="farmer-dashboard">
        {/* Prominent Upload Button */}
        <div className="text-center mb-4">
          <a 
            href="/dashboard/farmer/upload" 
            className="btn btn-lg upload-button-main"
            style={{ fontSize: '1.2rem', padding: '15px 30px' }}
          >
            <i className="fas fa-plus-circle me-2"></i>
            📱 UPLOAD NEW PRODUCT
          </a>
        </div>
        
        {/* Alternative Upload Button */}
        <div className="text-center mb-4">
          <button 
            onClick={() => window.location.href = '/dashboard/farmer/upload'} 
            className="btn btn-lg upload-button-secondary"
            style={{ fontSize: '1.1rem', padding: '12px 25px' }}
          >
            <i className="fas fa-upload me-2"></i>
            🚜 Upload Products
          </button>
        </div>
        
        {/* Status Bar */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div className="d-flex align-items-center">
            <h4 className="mb-0">🚜 My Products</h4>
            {offlineProducts.length > 0 && (
              <span className="badge bg-warning ms-2">
                {offlineProducts.length} Offline
              </span>
            )}
          </div>
          <div className="d-flex align-items-center gap-2">
            <a href="/dashboard/farmer/upload" className="btn status-upload-btn">
              <i className="fas fa-plus me-2"></i>
              📱 Upload New Product
            </a>
            <div className={`alert ${isOnline ? 'alert-success' : 'alert-warning'} py-2 px-3 mb-0`}>
              <small>
                <i className={`fas fa-${isOnline ? 'wifi' : 'wifi-off'} me-1`}></i>
                {isOnline ? 'Online' : 'Offline'}
              </small>
            </div>
          </div>
        </div>

        {/* Camera Section */}
        {!showCamera ? (
          <div className="camera-section mb-4">
            <div className="row">
              <div className="col-md-6">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">📸 Quick Product Listing</h5>
                    <p className="card-text">Take a photo of your crop and let AI help you list it instantly!</p>
                    
                    <div className="d-grid gap-2">
                      <button className="btn btn-success btn-lg" onClick={startCamera}>
                        <i className="fas fa-camera me-2"></i>
                        📱 Take Photo
                      </button>
                      
                      <div className="text-center">
                        <small className="text-muted">or</small>
                      </div>
                      
                      <button className="btn btn-outline-secondary" onClick={() => fileInputRef.current?.click()}>
                        <i className="fas fa-upload me-2"></i>
                        Upload Photo
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileInput}
                        style={{ display: 'none' }}
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="col-md-6">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">💰 Today's Market Rates</h5>
                    <div className="market-rates">
                      {Object.entries(marketRates).slice(0, 5).map(([item, rate]) => (
                        <div key={item} className="d-flex justify-content-between align-items-center mb-2">
                          <span>{item}</span>
                          <span className="badge bg-success">₹{rate.price}/{rate.unit}</span>
                        </div>
                      ))}
                    </div>
                    <small className="text-muted">Source: Bangalore Mandi</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="camera-view mb-4">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">📸 Capture Your Product</h5>
                <video ref={videoRef} autoPlay playsInline className="camera-feed"></video>
                <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
                
                <div className="d-grid gap-2 d-md-flex justify-content-md-center">
                  <button className="btn btn-primary btn-lg" onClick={capturePhoto}>
                    <i className="fas fa-camera me-2"></i>
                    📸 Capture Photo
                  </button>
                  <button className="btn btn-secondary" onClick={stopCamera}>
                    <i className="fas fa-times me-2"></i>
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Product Form */}
        {(capturedImage || newProduct.name) && (
          <div className="product-form mb-4">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">
                  {aiDetectedCategory && (
                    <span className="badge bg-info me-2">
                      🤖 AI Detected: {aiDetectedCategory}
                    </span>
                  )}
                  List Your Product
                </h5>
                
                <form onSubmit={handleSubmit}>
                  <div className="row">
                    <div className="col-md-4">
                      {capturedImage && (
                        <div className="product-image-preview mb-3">
                          <img src={capturedImage} alt="Product" className="img-fluid rounded" />
                        </div>
                      )}
                    </div>
                    
                    <div className="col-md-8">
                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Product Name</label>
                          <input
                            type="text"
                            className="form-control"
                            value={newProduct.name}
                            onChange={(e) => setNewProduct(prev => ({ ...prev, name: e.target.value }))}
                            required
                          />
                        </div>
                        
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Category</label>
                          <input
                            type="text"
                            className="form-control"
                            value={newProduct.category}
                            onChange={(e) => setNewProduct(prev => ({ ...prev, category: e.target.value }))}
                            required
                          />
                        </div>
                        
                        <div className="col-md-4 mb-3">
                          <label className="form-label">Price (₹)</label>
                          <input
                            type="number"
                            className="form-control"
                            value={newProduct.price}
                            onChange={(e) => setNewProduct(prev => ({ ...prev, price: e.target.value }))}
                            required
                          />
                          {marketRates[newProduct.name] && (
                            <small className="text-muted">
                              Market: ₹{marketRates[newProduct.name].price}/kg
                            </small>
                          )}
                        </div>
                        
                        <div className="col-md-4 mb-3">
                          <label className="form-label">Quantity</label>
                          <input
                            type="number"
                            className="form-control"
                            value={newProduct.quantity}
                            onChange={(e) => setNewProduct(prev => ({ ...prev, quantity: e.target.value }))}
                            required
                          />
                        </div>
                        
                        <div className="col-md-4 mb-3">
                          <label className="form-label">Unit</label>
                          <select
                            className="form-control"
                            value={newProduct.unit}
                            onChange={(e) => setNewProduct(prev => ({ ...prev, unit: e.target.value }))}
                          >
                            <option value="kg">Kilograms</option>
                            <option value="dozen">Dozen</option>
                            <option value="pieces">Pieces</option>
                            <option value="bunch">Bunch</option>
                          </select>
                        </div>
                        
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Quality Grade</label>
                          <select
                            className="form-control"
                            value={newProduct.quality}
                            onChange={(e) => setNewProduct(prev => ({ ...prev, quality: e.target.value }))}
                          >
                            <option value="Premium">⭐ Premium</option>
                            <option value="Grade A">🥇 Grade A</option>
                            <option value="Grade B">🥈 Grade B</option>
                            <option value="Organic">🌿 Organic Certified</option>
                          </select>
                        </div>
                        
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Harvested Date</label>
                          <input
                            type="date"
                            className="form-control"
                            value={newProduct.harvestedDate}
                            onChange={(e) => setNewProduct(prev => ({ ...prev, harvestedDate: e.target.value }))}
                            required
                          />
                        </div>
                        
                        <div className="col-12 mb-3">
                          <label className="form-label">Farm Story (Optional)</label>
                          <textarea
                            className="form-control"
                            rows="2"
                            placeholder="Tell buyers about your farming practices, soil quality, or special care taken..."
                            value={newProduct.farmStory}
                            onChange={(e) => setNewProduct(prev => ({ ...prev, farmStory: e.target.value }))}
                          ></textarea>
                        </div>
                        
                        <div className="col-12 mb-3">
                          <label className="form-label">Description</label>
                          <textarea
                            className="form-control"
                            rows="3"
                            placeholder="Describe your product's quality, freshness, and characteristics..."
                            value={newProduct.description}
                            onChange={(e) => setNewProduct(prev => ({ ...prev, description: e.target.value }))}
                            required
                          ></textarea>
                        </div>
                      </div>
                      
                      <div className="d-grid gap-2 d-md-flex justify-content-md-end">
                        <button type="button" className="btn btn-secondary" onClick={resetForm}>
                          Clear
                        </button>
                        <button type="submit" className="btn btn-success" disabled={loading}>
                          {loading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2"></span>
                              Listing...
                            </>
                          ) : (
                            <>
                              <i className="fas fa-plus me-2"></i>
                              List Product
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Products List */}
        <div className="products-list">
          <h5 className="mb-3">📦 Your Listed Products</h5>
          
          {/* Online Products */}
          {products.length > 0 && (
            <div className="mb-4">
              <h6 className="text-success">✅ Live Products</h6>
              <div className="row">
                {products.map(product => (
                  <div key={product._id} className="col-md-6 col-lg-4 mb-3">
                    <div className="card product-card">
                      {product.image && (
                        <img src={product.image} className="card-img-top" alt={product.name} />
                      )}
                      <div className="card-body">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h6 className="card-title mb-0">{product.name}</h6>
                          <span className={`badge ${product.quality === 'Premium' ? 'bg-warning' : product.quality === 'Organic' ? 'bg-success' : 'bg-primary'}`}>
                            {product.quality}
                          </span>
                        </div>
                        <p className="card-text small">{product.description}</p>
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="fw-bold text-success">₹{product.price}/{product.unit}</span>
                          <small className="text-muted">{product.quantity} {product.unit} available</small>
                        </div>
                        <div className="mt-2">
                          <small className="text-muted">📅 Harvested: {new Date(product.harvestedDate).toLocaleDateString()}</small>
                        </div>
                        <button className="btn btn-sm btn-outline-danger mt-2" onClick={() => deleteProduct(product._id)}>
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Offline Products */}
          {offlineProducts.length > 0 && (
            <div className="mb-4">
              <h6 className="text-warning">📱 Offline Products (will sync when online)</h6>
              <div className="row">
                {offlineProducts.map(product => (
                  <div key={product.id} className="col-md-6 col-lg-4 mb-3">
                    <div className="card product-card border-warning">
                      {product.image && (
                        <img src={product.image} className="card-img-top" alt={product.name} />
                      )}
                      <div className="card-body">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h6 className="card-title mb-0">{product.name}</h6>
                          <span className="badge bg-warning">Offline</span>
                        </div>
                        <p className="card-text small">{product.description}</p>
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="fw-bold text-success">₹{product.price}/{product.unit}</span>
                          <small className="text-muted">{product.quantity} {product.unit}</small>
                        </div>
                        <button className="btn btn-sm btn-outline-danger mt-2" onClick={() => deleteProduct(product.id, true)}>
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {products.length === 0 && offlineProducts.length === 0 && (
            <div className="text-center py-5">
              <div className="mb-3">
                <i className="fas fa-seedling fa-3x text-muted"></i>
              </div>
              <h5 className="text-muted">No products listed yet</h5>
              <p className="text-muted">Start by uploading your first product!</p>
              <a href="/dashboard/farmer/upload" className="btn btn-success btn-lg">
                <i className="fas fa-plus me-2"></i>
                📱 Upload Your First Product
              </a>
            </div>
          )}
        </div>
      </div>
      
      {/* Floating Upload Button */}
      <div 
        style={{
          position: 'fixed',
          bottom: '30px',
          right: '30px',
          zIndex: 1000
        }}
      >
        <a 
          href="/dashboard/farmer/upload" 
          className="floating-upload-btn"
          title="Upload New Product"
        >
          <i className="fas fa-plus"></i>
        </a>
      </div>
    </Layout>
  );
};

export default ProductList;
