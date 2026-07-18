import React, { useState, useEffect, useRef } from "react";
import Layout from "../../components/Layout/Layout";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/auth";
import "../../styles/FarmerStyles.css";

const ProductUpload = () => {
  const [auth, setAuth] = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showCamera, setShowCamera] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [aiDetectedCategory, setAiDetectedCategory] = useState("");
  const [marketRates, setMarketRates] = useState({});
  const [offlineProducts, setOfflineProducts] = useState([]);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    quantity: "",
    unit: "kg",
    quality: "Grade A",
    description: "",
    harvestedDate: new Date().toISOString().split('T')[0],
    image: "",
    farmStory: "",
    farmName: "",
    farmLocation: "",
    farmingMethod: "Organic",
    certification: "",
    storageConditions: "Room Temperature",
    shelfLife: "",
    minimumOrder: "",
    deliveryAvailable: true,
    deliveryRadius: "",
    growingSeason: "",
    soilType: "",
    waterSource: "",
    pesticidesUsed: "No"
  });

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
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

    // Set farmer details from auth
    if (auth?.user) {
      setFormData(prev => ({
        ...prev,
        farmName: auth.user.farmName || "",
        farmLocation: auth.user.address || ""
      }));
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [auth]);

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
      "Apples": { price: 150, unit: "kg", market: "Bangalore Mandi" },
      "Rice": { price: 45, unit: "kg", market: "Bangalore Mandi" },
      "Wheat": { price: 35, unit: "kg", market: "Bangalore Mandi" }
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
    setFormData(prev => ({ ...prev, image: imageData }));
    
    // Stop camera
    const stream = video.srcObject;
    stream.getTracks().forEach(track => track.stop());
    setShowCamera(false);
    
    // Simulate AI detection
    detectProductFromImage(imageData);
  };

  const detectProductFromImage = (imageData) => {
    toast.loading('🤖 AI is analyzing your crop...');
    
    setTimeout(() => {
      const detections = [
        { name: "Tomatoes", category: "Vegetables", confidence: 0.95 },
        { name: "Potatoes", category: "Vegetables", confidence: 0.88 },
        { name: "Mangoes", category: "Fruits", confidence: 0.92 },
        { name: "Spinach", category: "Leafy Greens", confidence: 0.85 },
        { name: "Rice", category: "Grains", confidence: 0.90 },
        { name: "Wheat", category: "Grains", confidence: 0.87 }
      ];
      
      const detected = detections[Math.floor(Math.random() * detections.length)];
      setAiDetectedCategory(detected.name);
      setFormData(prev => ({
        ...prev,
        name: detected.name,
        category: detected.category
      }));
      
      toast.success(`🤖 AI detected: ${detected.name} (${Math.round(detected.confidence * 100)}% confidence)`);
      
      // Set suggested price based on market rates
      if (marketRates[detected.name]) {
        const marketPrice = marketRates[detected.name].price;
        const suggestedPrice = Math.round(marketPrice * 0.9); // 10% below market
        setFormData(prev => ({ ...prev, price: suggestedPrice.toString() }));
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
        setFormData(prev => ({ ...prev, image: imageData }));
        detectProductFromImage(imageData);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validation
    if (!formData.name || !formData.price || !formData.quantity || !formData.image) {
      toast.error("Please fill all required fields and upload an image");
      setLoading(false);
      return;
    }

    const productData = {
      ...formData,
      farmerId: auth?.user?._id,
      listedDate: new Date().toISOString(),
      status: "available"
    };

    if (isOnline) {
      try {
        const response = await axios.post("http://localhost:8080/api/v1/product/create", productData);
        if (response.data.success) {
          toast.success("✅ Product listed successfully!");
          resetForm();
          navigate("/dashboard/farmer");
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

  const resetForm = () => {
    setFormData({
      name: "",
      category: "",
      price: "",
      quantity: "",
      unit: "kg",
      quality: "Grade A",
      description: "",
      harvestedDate: new Date().toISOString().split('T')[0],
      image: "",
      farmStory: "",
      farmName: auth?.user?.farmName || "",
      farmLocation: auth?.user?.address || "",
      farmingMethod: "Organic",
      certification: "",
      storageConditions: "Room Temperature",
      shelfLife: "",
      minimumOrder: "",
      deliveryAvailable: true,
      deliveryRadius: "",
      growingSeason: "",
      soilType: "",
      waterSource: "",
      pesticidesUsed: "No"
    });
    setCapturedImage(null);
    setAiDetectedCategory("");
  };

  return (
    <Layout title="Upload Product - ArovaStore">
      <div className="farmer-upload-container">
        {/* Status Bar */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div className="d-flex align-items-center">
            <h4 className="mb-0">📱 Upload New Product</h4>
            {offlineProducts.length > 0 && (
              <span className="badge bg-warning ms-2">
                {offlineProducts.length} Offline
              </span>
            )}
          </div>
          <div className={`alert ${isOnline ? 'alert-success' : 'alert-warning'} py-2 px-3 mb-0`}>
            <small>
              <i className={`fas fa-${isOnline ? 'wifi' : 'wifi-off'} me-1`}></i>
              {isOnline ? 'Online' : 'Offline'}
            </small>
          </div>
        </div>

        {/* Camera Section */}
        {!showCamera ? (
          <div className="camera-section mb-4">
            <div className="row">
              <div className="col-md-6">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">📸 Take Product Photo</h5>
                    <p className="card-text">Capture a clear photo of your crop for AI detection and better visibility.</p>
                    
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
                    <h5 className="card-title">💰 Current Market Rates</h5>
                    <div className="market-rates">
                      {Object.entries(marketRates).slice(0, 6).map(([item, rate]) => (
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

        {/* Product Upload Form */}
        {(capturedImage || formData.name) && (
          <form onSubmit={handleSubmit} className="product-upload-form">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">
                  {aiDetectedCategory && (
                    <span className="badge bg-info me-2">
                      🤖 AI Detected: {aiDetectedCategory}
                    </span>
                  )}
                  Product Details
                </h5>
                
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
                        <label className="form-label">Product Name *</label>
                        <input
                          type="text"
                          className="form-control"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Category *</label>
                        <select
                          className="form-control"
                          name="category"
                          value={formData.category}
                          onChange={handleChange}
                          required
                        >
                          <option value="">Select Category</option>
                          <option value="Vegetables">Vegetables</option>
                          <option value="Fruits">Fruits</option>
                          <option value="Grains">Grains</option>
                          <option value="Leafy Greens">Leafy Greens</option>
                          <option value="Dairy">Dairy Products</option>
                          <option value="Herbs">Herbs & Spices</option>
                        </select>
                      </div>
                      
                      <div className="col-md-4 mb-3">
                        <label className="form-label">Price (₹) *</label>
                        <input
                          type="number"
                          className="form-control"
                          name="price"
                          value={formData.price}
                          onChange={handleChange}
                          required
                        />
                        {marketRates[formData.name] && (
                          <small className="text-muted">
                            Market: ₹{marketRates[formData.name].price}/kg
                          </small>
                        )}
                      </div>
                      
                      <div className="col-md-4 mb-3">
                        <label className="form-label">Available Quantity *</label>
                        <input
                          type="number"
                          className="form-control"
                          name="quantity"
                          value={formData.quantity}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      
                      <div className="col-md-4 mb-3">
                        <label className="form-label">Unit</label>
                        <select
                          className="form-control"
                          name="unit"
                          value={formData.unit}
                          onChange={handleChange}
                        >
                          <option value="kg">Kilograms</option>
                          <option value="dozen">Dozen</option>
                          <option value="pieces">Pieces</option>
                          <option value="bunch">Bunch</option>
                          <option value="liters">Liters</option>
                        </select>
                      </div>
                      
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Quality Grade</label>
                        <select
                          className="form-control"
                          name="quality"
                          value={formData.quality}
                          onChange={handleChange}
                        >
                          <option value="Premium">⭐ Premium</option>
                          <option value="Grade A">🥇 Grade A</option>
                          <option value="Grade B">🥈 Grade B</option>
                          <option value="Organic">🌿 Organic Certified</option>
                        </select>
                      </div>
                      
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Harvested Date *</label>
                        <input
                          type="date"
                          className="form-control"
                          name="harvestedDate"
                          value={formData.harvestedDate}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Shelf Life</label>
                        <input
                          type="text"
                          className="form-control"
                          name="shelfLife"
                          value={formData.shelfLife}
                          onChange={handleChange}
                          placeholder="e.g., 7 days, 2 weeks"
                        />
                      </div>
                      
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Storage Conditions</label>
                        <select
                          className="form-control"
                          name="storageConditions"
                          value={formData.storageConditions}
                          onChange={handleChange}
                        >
                          <option value="Room Temperature">Room Temperature</option>
                          <option value="Refrigerated">Refrigerated</option>
                          <option value="Frozen">Frozen</option>
                          <option value="Cool Dry Place">Cool Dry Place</option>
                        </select>
                      </div>
                      
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Minimum Order Quantity</label>
                        <input
                          type="text"
                          className="form-control"
                          name="minimumOrder"
                          value={formData.minimumOrder}
                          onChange={handleChange}
                          placeholder="e.g., 5 kg, 2 dozen"
                        />
                      </div>
                      
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Farming Method</label>
                        <select
                          className="form-control"
                          name="farmingMethod"
                          value={formData.farmingMethod}
                          onChange={handleChange}
                        >
                          <option value="Organic">Organic</option>
                          <option value="Natural">Natural</option>
                          <option value="Conventional">Conventional</option>
                          <option value="Hydroponic">Hydroponic</option>
                        </select>
                      </div>
                      
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Pesticides Used</label>
                        <select
                          className="form-control"
                          name="pesticidesUsed"
                          value={formData.pesticidesUsed}
                          onChange={handleChange}
                        >
                          <option value="No">No</option>
                          <option value="Minimal">Minimal</option>
                          <option value="Organic Only">Organic Only</option>
                          <option value="Yes">Yes</option>
                        </select>
                      </div>
                      
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Growing Season</label>
                        <input
                          type="text"
                          className="form-control"
                          name="growingSeason"
                          value={formData.growingSeason}
                          onChange={handleChange}
                          placeholder="e.g., Monsoon, Summer, Winter"
                        />
                      </div>
                      
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Soil Type</label>
                        <input
                          type="text"
                          className="form-control"
                          name="soilType"
                          value={formData.soilType}
                          onChange={handleChange}
                          placeholder="e.g., Red Soil, Black Soil, Clay"
                        />
                      </div>
                      
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Water Source</label>
                        <input
                          type="text"
                          className="form-control"
                          name="waterSource"
                          value={formData.waterSource}
                          onChange={handleChange}
                          placeholder="e.g., Borewell, River, Rainwater"
                        />
                      </div>
                      
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Certification</label>
                        <input
                          type="text"
                          className="form-control"
                          name="certification"
                          value={formData.certification}
                          onChange={handleChange}
                          placeholder="e.g., Organic Certified, FSSAI"
                        />
                      </div>
                      
                      <div className="col-md-12 mb-3">
                        <label className="form-label">Farm Story</label>
                        <textarea
                          className="form-control"
                          rows="3"
                          name="farmStory"
                          value={formData.farmStory}
                          onChange={handleChange}
                          placeholder="Tell buyers about your farm, growing practices, and what makes your products special..."
                        ></textarea>
                      </div>
                      
                      <div className="col-md-12 mb-3">
                        <label className="form-label">Product Description *</label>
                        <textarea
                          className="form-control"
                          rows="4"
                          name="description"
                          value={formData.description}
                          onChange={handleChange}
                          placeholder="Describe your product's quality, taste, appearance, and any special characteristics..."
                          required
                        ></textarea>
                      </div>
                      
                      <div className="col-md-12 mb-3">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            name="deliveryAvailable"
                            checked={formData.deliveryAvailable}
                            onChange={handleChange}
                          />
                          <label className="form-check-label">
                            Delivery Available
                          </label>
                        </div>
                      </div>
                      
                      {formData.deliveryAvailable && (
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Delivery Radius (km)</label>
                          <input
                            type="number"
                            className="form-control"
                            name="deliveryRadius"
                            value={formData.deliveryRadius}
                            onChange={handleChange}
                            placeholder="e.g., 10, 25, 50"
                          />
                        </div>
                      )}
                    </div>
                    
                    <div className="d-grid gap-2 d-md-flex justify-content-md-end">
                      <button type="button" className="btn btn-secondary" onClick={resetForm}>
                        Clear Form
                      </button>
                      <button type="submit" className="btn btn-success" disabled={loading}>
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Listing Product...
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
              </div>
            </div>
          </form>
        )}
      </div>
    </Layout>
  );
};

export default ProductUpload;
