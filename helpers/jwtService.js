import JWT from "jsonwebtoken";

export const generateToken = (payload) => {
  return JWT.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
};

export const verifyToken = (token) => {
  return JWT.verify(token, process.env.JWT_SECRET);
};
