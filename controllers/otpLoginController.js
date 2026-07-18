import userModel from "../models/userModel.js";
import { generateToken } from "../helpers/jwtService.js";
import { sendOTPEmail } from "../helpers/emailHelper.js";

// Send OTP to email
export const sendOtpController = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ 
        success: false, 
        message: "Email is required" 
      });
    }

    const user = await userModel.findOne({ email });
    const currentTimestamp = Math.floor(Date.now() / 1000);

    // Check if OTP already sent and not expired (30 minutes = 1800 seconds)
    if (user && user.otpExpiry && user.otpExpiry > currentTimestamp) {
      return res.status(400).json({ 
        success: false, 
        message: "An OTP already sent to your email address" 
      });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000);
    const otpExpiry = currentTimestamp + 1800; // 30 minutes

    // DEV MODE: Show OTP in console for testing
    if (process.env.DEV_MODE === 'development') {
      console.log(`🔔 DEV MODE - OTP for ${email}: ${otp}`);
      console.log(`This OTP will expire at: ${new Date(otpExpiry * 1000).toLocaleString()}`);
    }

    // Send OTP email
    await sendOTPEmail(email, otp);

    // Update or create user with OTP
    if (user) {
      console.log("OTP sent for existing user", otp);
      user.otp = otp;
      user.otpExpiry = otpExpiry;
      await user.save();
    } else {
      console.log("OTP sent for new user", otp);
      await userModel.create({
        email,
        otp,
        otpExpiry,
        createdAt: currentTimestamp,
        updatedAt: currentTimestamp,
      });
    }

    res.status(200).json({ 
      success: true, 
      message: "OTP sent successfully!" 
    });

  } catch (error) {
    console.log("An error occurred while sending OTP", error.message);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Verify OTP and login
export const verifyOtpController = async (req, res) => {
  try {
    const { email, otp } = req.body;
    
    if (!email || !otp) {
      return res.status(400).json({ 
        success: false, 
        message: "Email and OTP are required" 
      });
    }

    const user = await userModel.findOne({ email });
    
    if (!user) {
      return { 
        success: false, 
        statusCode: 404, 
        message: "User not found" 
      };
    }

    if (!user.otp) {
      return { 
        success: false, 
        statusCode: 404, 
        message: "OTP not found, please send an OTP" 
      };
    }

    const currentTimestamp = Math.floor(Date.now() / 1000);
    
    if (user.otpExpiry < currentTimestamp) {
      return { 
        success: false, 
        statusCode: 410, 
        message: "OTP expired, please send another one" 
      };
    }

    if (user.otp !== parseInt(otp)) {
      return { 
        success: false, 
        statusCode: 400, 
        message: "Invalid OTP" 
      };
    }

    // Valid OTP: Clear OTP and generate token
    await userModel.updateOne(
      { _id: user._id }, 
      { $unset: { otp: "", otpExpiry: "" } }
    );

    const token = generateToken({ 
      id: user._id, 
      email: user.email,
      role: user.role || 'user' 
    });

    return { 
      success: true, 
      statusCode: 200, 
      message: "Login successful", 
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role || 'user'
      }
    };

  } catch (error) {
    return { 
      success: false, 
      statusCode: 500, 
      message: error.message 
    };
  }
};

// Verify OTP endpoint handler
export const verifyOtpHandler = async (req, res) => {
  const result = await verifyOtpController(req, res);
  
  if (result.statusCode !== 200) {
    return res.status(result.statusCode).json({
      success: result.success,
      message: result.message
    });
  }

  res.status(200).json({
    success: result.success,
    message: result.message,
    token: result.token,
    user: result.user
  });
};
