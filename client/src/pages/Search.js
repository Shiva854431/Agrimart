import React from "react";
import Layout from "./../components/Layout/Layout";
import { useSearch } from "../context/search";
import { useAuth } from "../context/auth";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const Search = () => {
  const [values, setValues] = useSearch();
  const [auth, setAuth] = useAuth();
  const navigate = useNavigate();

  const addToCart = (product) => {
    // Check if user is logged in and is a consumer
    if (!auth?.user) {
      toast.error("Please login to add products to cart");
      navigate("/login");
      return;
    }

    if (auth?.user?.role === 1) {
      toast.error("Farmers cannot add products to cart. This feature is for consumers only.");
      return;
    }

    // Add to cart logic here
    toast.success(`${product.name} added to cart!`);
  };
  return (
    <Layout title={"Search results"}>
      <div className="container">
        <div className="text-center">
          <h1>Search Resuts</h1>
          <h6>
            {values?.results.length < 1
              ? "No Products Found"
              : `Found ${values?.results.length}`}
          </h6>
          <div className="d-flex flex-wrap mt-4">
            {values?.results.map((p) => (
              <div className="card m-2" style={{ width: "18rem" }}>
                <img
                  src={`/api/v1/product/product-photo/${p._id}`}
                  className="card-img-top"
                  alt={p.name}
                />
                <div className="card-body">
                  <h5 className="card-title">{p.name}</h5>
                  <p className="card-text">
                    {p.description.substring(0, 30)}...
                  </p>
                  <p className="card-text"> $ {p.price}</p>
                  <button className="btn btn-primary ms-1" onClick={() => navigate(`/product/${p.slug}`)}>More Details</button>
                  
                  {/* Role-based Add to Cart Button */}
                  {auth?.user && auth?.user?.role === 0 && (
                    <button className="btn btn-secondary ms-1" onClick={() => addToCart(p)}>
                      ADD TO CART
                    </button>
                  )}
                  
                  {/* Farmer Notice */}
                  {auth?.user?.role === 1 && (
                    <small className="text-muted d-block mt-1">
                      <i className="fas fa-info-circle me-1"></i>
                      Farmers cannot purchase
                    </small>
                  )}
                  
                  {/* Guest Notice */}
                  {!auth?.user && (
                    <small className="text-muted d-block mt-1">
                      <i className="fas fa-exclamation-triangle me-1"></i>
                      <a href="/login">Login to purchase</a>
                    </small>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Search;
