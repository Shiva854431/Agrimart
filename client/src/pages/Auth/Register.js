import React, { useState, useEffect, useRef } from "react";
import Layout from "./../../components/Layout/Layout";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import "../../styles/AuthStyles.css";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [answer, setAnswer] = useState("");
  const [userType, setUserType] = useState("consumer");
  const [farmName, setFarmName] = useState("");
  const [farmSize, setFarmSize] = useState("");
  const [farmType, setFarmType] = useState("");
  const [preferences, setPreferences] = useState("");
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState("english");
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  // const [offlineData, setOfflineData] = useState(null); // Commented out as unused
  const [isListening, setIsListening] = useState(false);
  const [currentField, setCurrentField] = useState("");
  const [interimText, setInterimText] = useState(""); // For real-time display
  const navigate = useNavigate();
  
  const recognitionRef = useRef(null);

  // Language translations
  const translations = {
    english: {
      title: "CREATE ACCOUNT",
      fullName: "Full Name",
      userType: "User Type",
      email: "Email Address",
      phone: "Phone Number",
      password: "Password",
      confirmPassword: "Confirm Password",
      address: "Full Address",
      securityQuestion: "Security Question",
      farmName: "Farm Name",
      farmSize: "Farm Size",
      farmType: "Farm Type",
      preferences: "Shopping Preferences",
      createAccount: "CREATE ACCOUNT",
      creatingAccount: "Creating Account...",
      alreadyHaveAccount: "Already have an account? Sign in here",
      terms: "I agree to the Terms and Conditions and Privacy Policy",
      consumer: "Consumer",
      farmer: "Farmer",
      selectUserType: "Select User Type",
      voiceInput: "🎤 Voice Input",
      stopListening: "🔴 Stop Recording",
      startListening: "🎤 Start Speaking",
      offlineMode: "Offline Mode - Data will sync when online",
      onlineMode: "Online Mode"
    },
    hindi: {
      title: "खाता बनाएं",
      fullName: "पूरा नाम",
      userType: "उपयोगकर्ता प्रकार",
      email: "ईमेल पता",
      phone: "फोन नंबर",
      password: "पासवर्ड",
      confirmPassword: "पासवर्ड की पुष्टि करें",
      address: "पूरा पता",
      securityQuestion: "सुरक्षा प्रश्न",
      farmName: "खेत का नाम",
      farmSize: "खेत का आकार",
      farmType: "खेत का प्रकार",
      preferences: "खरीदारी वरीयताएं",
      createAccount: "खाता बनाएं",
      creatingAccount: "खाता बनाया जा रहा है...",
      alreadyHaveAccount: "पहले से खाता है? यहां साइन इन करें",
      terms: "मैं नियम और शर्तों और गोपनीयता नीति से सहमत हूं",
      consumer: "उपभोक्ता",
      farmer: "किसान",
      selectUserType: "उपयोगकर्ता प्रकार चुनें",
      voiceInput: "🎤 वॉइस इनपुट",
      stopListening: "🔴 रिकॉर्डिंग बंद करें",
      startListening: "🎤 बोलना शुरू करें",
      offlineMode: "ऑफलाइन मोड - ऑनलाइन होने पर डेटा सिंक होगा",
      onlineMode: "ऑनलाइन मोड"
    },
    telugu: {
      title: "ఖాతాను సృష్టించండి",
      fullName: "పూర్తి పేరు",
      userType: "వినియోగదారు రకం",
      email: "ఇమెయిల్ చిరునామా",
      phone: "ఫోన్ నంబర్",
      password: "పాస్‌వర్డ్",
      confirmPassword: "పాస్‌వర్డ్ను నిర్ధారించండి",
      address: "పూర్తి చిరునామా",
      securityQuestion: "భద్రతా ప్రశ్న",
      farmName: "పొలం పేరు",
      farmSize: "పొలం పరిమాణం",
      farmType: "పొలం రకం",
      preferences: "కొనుగోలు ప్రాధాన్యతలు",
      createAccount: "ఖాతాను సృష్టించండి",
      creatingAccount: "ఖాతా సృష్టిస్తున్నాం...",
      alreadyHaveAccount: "ఇప్పటికే ఖాతా ఉందా? ఇక్కడ సైన్ ఇన్ చేయండి",
      terms: "నేను నిబంధనలు మరియు షరతులు మరియు గోప్యతా విధానానికి అంగీకరిస్తున్నాను",
      consumer: "వినియోగదారు",
      farmer: "రైతు",
      selectUserType: "వినియోగదారు రకాన్ని ఎంచుకోండి",
      voiceInput: "🎤 వాయిస్ ఇన్‌పుట్",
      stopListening: "🔴 రికార్డింగ్ ఆపండి",
      startListening: "🎤 మాట్లాడటం ప్రారంభించండి",
      offlineMode: "ఆఫ్‌లైన్ మోడ్ - ఆన్‌లైన్‌లో డేటా సింక్ అవుతుంది",
      onlineMode: "ఆన్‌లైన్ మోడ్"
    },
    tamil: {
      title: "கணக்கை உருவாக்கவும்",
      fullName: "முழு பெயர்",
      userType: "பயனர் வகை",
      email: "மின்னஞ்சல் முகவரி",
      phone: "தொலைபேசி எண்",
      password: "கடவுச்சொல்",
      confirmPassword: "கடவுச்சொல்லை உறுதிப்படுத்தவும்",
      address: "முழு முகவரி",
      securityQuestion: "பாதுகாப்பு கேள்வி",
      farmName: "பண்ணை பெயர்",
      farmSize: "பண்ணை அளவு",
      farmType: "பண்ணை வகை",
      preferences: "ஷாப்பிங் விருப்பங்கள்",
      createAccount: "கணக்கை உருவாக்கவும்",
      creatingAccount: "கணக்கை உருவாக்குகிறோம்...",
      alreadyHaveAccount: "ஏற்கனவே கணக்கை உள்ளதா? இங்கே உள்நுழையவும்",
      terms: "நான் விதிமுறைகள் மற்றும் தனியுரிமைக் கொள்கையை ஏற்கிறேன்",
      consumer: "நுகர்வோர்",
      farmer: "விவசாயி",
      selectUserType: "பயனர் வகையைத் தேர்ந்தெடுக்கவும்",
      voiceInput: "🎤 குரல் உள்ளீடு",
      stopListening: "🔴 பதிவை நிறுத்தவும்",
      startListening: "🎤 பேசத் தொடங்கவும்",
      offlineMode: "ஆஃப்லைன் முறை - ஆன்லைனில் தரவு ஒத்திசைக்கப்படும்",
      onlineMode: "ஆன்லைன் முறை"
    },
    kannada: {
      title: "ಖಾತೆಯನ್ನು ರಚಿಸಿ",
      fullName: "ಪೂರ್ಣ ಹೆಸರು",
      userType: "ಬಳಕೆದಾರರ ಪ್ರಕಾರ",
      email: "ಇಮೇಲ್ ವಿಳಾಸ",
      phone: "ಫೋನ್ ಸಂಖ್ಯೆ",
      password: "ಪಾಸ್‌ವರ್ಡ್",
      confirmPassword: "ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ",
      address: "ಪೂರ್ಣ ವಿಳಾಸ",
      securityQuestion: "ಭದ್ರತಾ ಪ್ರಶ್ನೆ",
      farmName: "ಜಮೀನಿನ ಹೆಸರು",
      farmSize: "ಜಮೀನಿನ ಗಾತ್ರ",
      farmType: "ಜಮೀನಿನ ಪ್ರಕಾರ",
      preferences: "ಖರೀದಿ ಆದ್ಯತೆಗಳು",
      createAccount: "ಖಾತೆಯನ್ನು ರಚಿಸಿ",
      creatingAccount: "ಖಾತೆಯನ್ನು ರಚಿಸಲಾಗುತ್ತಿದೆ...",
      alreadyHaveAccount: "ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ? ಇಲ್ಲಿ ಸೈನ್ ಇನ್ ಮಾಡಿ",
      terms: "ನಾನು ನಿಯಮಗಳು ಮತ್ತು ಷರತ್ತುಗಳು ಮತ್ತು ಗೌಪ್ಯತೆ ನೀತಿಯೊಂದಿಗೆ ಒಪ್ಪುತ್ತೇನೆ",
      consumer: "ಗ್ರಾಹಕ",
      farmer: "ರೈತ",
      selectUserType: "ಬಳಕೆದಾರರ ಪ್ರಕಾರವನ್ನು ಆರಿಸಿ",
      voiceInput: "🎤 ಧ್ವನಿ ಇನ್‌ಪುಟ್",
      stopListening: "🔴 ರೆಕಾರ್ಡಿಂಗ್ ನಿಲ್ಲಿಸಿ",
      startListening: "🎤 ಮಾತನಾಡಲು ಪ್ರಾರಂಭಿಸಿ",
      offlineMode: "ಆಫ್‌ಲೈನ್ ಮೋಡ್ - ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಡೇಟಾ ಸಿಂಕ್ ಆಗುತ್ತದೆ",
      onlineMode: "ಆನ್‌ಲೈನ್ ಮೋಡ್"
    }
  };

  const t = translations[language] || translations.english;

  // Sync offline data - moved here to fix initialization error
  const syncOfflineData = async (data) => {
    try {
      const res = await axios.post("http://localhost:8080/api/v1/auth/register", data);
      if (res && res.data.success) {
        toast.success("Offline data synced successfully!");
        localStorage.removeItem('offlineRegistration');
        navigate("/login");
      }
    } catch (error) {
      console.error('Error syncing offline data:', error);
      toast.error('Failed to sync offline data');
    }
  };

  // Initialize speech recognition
  useEffect(() => {
    console.log('Initializing speech recognition...');
    
    // Check for speech recognition support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    console.log('SpeechRecognition available:', !!SpeechRecognition);
    
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.maxAlternatives = 1;
      recognitionRef.current.lang = language === 'hindi' ? 'hi-IN' : 
                                   language === 'telugu' ? 'te-IN' :
                                   language === 'tamil' ? 'ta-IN' :
                                   language === 'kannada' ? 'kn-IN' : 'en-US';

      console.log('Speech recognition initialized with language:', recognitionRef.current.lang);

      recognitionRef.current.onresult = (event) => {
        console.log('Speech recognition result event:', event);
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          const confidence = event.results[i][0].confidence;
          
          console.log(`Transcript ${i}: "${transcript}" (confidence: ${confidence}, isFinal: ${event.results[i].isFinal})`);
          
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        console.log('Speech result:', { finalTranscript, interimTranscript, currentField });

        // Show real-time interim text in the current field
        if (interimTranscript && currentField) {
          const cleanInterim = interimTranscript
            .replace(/[^\w\s,.-@]/g, '') // Keep relevant characters
            .replace(/\s+/g, ' ')
            .trim();
          
          console.log('Setting interim text:', cleanInterim);
          setInterimText(cleanInterim);
        }

        // Handle the final spoken text based on current field
        if (finalTranscript) {
          console.log('Processing final transcript:', finalTranscript);
          setInterimText(''); // Clear interim text when we have final result
          
          if (currentField === 'address') {
            // Clean and format the address
            const cleanAddress = finalTranscript
              .replace(/[^\w\s,.-]/g, '') // Remove special characters except basic punctuation
              .replace(/\s+/g, ' ') // Normalize spaces
              .trim();
            
            console.log('Clean address:', cleanAddress);
            if (cleanAddress) {
              setAddress(prev => {
                const newAddress = prev ? prev + ', ' + cleanAddress : cleanAddress;
                console.log('Setting address to:', newAddress);
                return newAddress;
              });
              toast.success(`Address added: "${cleanAddress}"`);
            }
          } else if (currentField === 'preferences') {
            // Clean and format preferences
            const cleanPreferences = finalTranscript
              .replace(/[^\w\s,.-]/g, '') // Remove special characters except basic punctuation
              .replace(/\s+/g, ' ') // Normalize spaces
              .trim();
            
            console.log('Clean preferences:', cleanPreferences);
            if (cleanPreferences) {
              setPreferences(prev => {
                const newPreferences = prev ? prev + ', ' + cleanPreferences : cleanPreferences;
                console.log('Setting preferences to:', newPreferences);
                return newPreferences;
              });
              toast.success(`Preference added: "${cleanPreferences}"`);
            }
          } else if (currentField === 'answer') {
            // Clean and format security answer
            const cleanAnswer = finalTranscript
              .replace(/[^\w\s]/g, '') // Keep only letters and numbers
              .trim();
            
            console.log('Clean answer:', cleanAnswer);
            if (cleanAnswer) {
              setAnswer(prev => {
                const newAnswer = prev ? prev + ' ' + cleanAnswer : cleanAnswer;
                console.log('Setting answer to:', newAnswer);
                return newAnswer;
              });
              toast.success(`Security answer updated: "${cleanAnswer}"`);
            }
          } else if (currentField === 'name') {
            // Clean and format name
            const cleanName = finalTranscript
              .replace(/[^\w\s]/g, '') // Keep only letters and spaces
              .replace(/\s+/g, ' ') // Normalize spaces
              .trim();
            
            console.log('Clean name:', cleanName);
            if (cleanName) {
              setName(cleanName);
              toast.success(`Name set: "${cleanName}"`);
            }
          } else if (currentField === 'email') {
            // Convert spoken email to proper format
            const spokenEmail = finalTranscript
              .replace(/\s+at\s+/gi, '@')
              .replace(/\s+dot\s+/gi, '.')
              .replace(/\s+/g, '')
              .toLowerCase();
            
            console.log('Email format:', spokenEmail);
            // Basic email validation
            if (spokenEmail.includes('@') && spokenEmail.includes('.')) {
              setEmail(spokenEmail);
              toast.success(`Email set: "${spokenEmail}"`);
            } else {
              toast.error('Please speak your email clearly, like "john at gmail dot com"');
            }
          } else if (currentField === 'phone') {
            // Extract numbers from spoken text
            const numbers = finalTranscript.replace(/\D/g, '');
            console.log('Phone numbers:', numbers);
            if (numbers.length >= 10) {
              const phone = numbers.slice(0, 10);
              setPhone(phone);
              toast.success(`Phone set: ${phone}`);
            } else {
              toast.error('Please speak your 10-digit phone number clearly');
            }
          } else if (currentField === 'farmName') {
            const cleanFarmName = finalTranscript
              .replace(/[^\w\s]/g, '')
              .replace(/\s+/g, ' ')
              .trim();
            
            console.log('Clean farm name:', cleanFarmName);
            if (cleanFarmName) {
              setFarmName(cleanFarmName);
              toast.success(`Farm name set: "${cleanFarmName}"`);
            }
          }
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        console.error('Full error event:', event);
        let errorMessage = 'Voice input failed. Please try again.';
        
        // Provide specific error messages
        switch (event.error) {
          case 'no-speech':
            errorMessage = 'No speech detected. Please speak clearly and loudly.';
            break;
          case 'audio-capture':
            errorMessage = 'Microphone not available. Please check microphone permissions.';
            break;
          case 'not-allowed':
            errorMessage = 'Microphone permission denied. Please allow microphone access.';
            break;
          case 'network':
            errorMessage = 'Network error. Please check your internet connection.';
            break;
          case 'service-not-allowed':
            errorMessage = 'Speech recognition service not allowed. Please try a different browser.';
            break;
          default:
            errorMessage = `Voice input error: ${event.error}. Please try again.`;
        }
        
        toast.error(errorMessage);
        setIsListening(false);
        setCurrentField('');
      };

      recognitionRef.current.onend = () => {
        console.log('Speech recognition ended');
        console.log('Current field:', currentField);
        console.log('Interim text:', interimText);
        
        // Backup: If there's interim text when recognition ends, save it
        if (interimText && currentField) {
          console.log('Saving interim text as final:', interimText);
          
          if (currentField === 'address') {
            setAddress(prev => {
              const newAddress = prev ? prev + ', ' + interimText : interimText;
              console.log('Backup - Setting address to:', newAddress);
              return newAddress;
            });
          } else if (currentField === 'preferences') {
            setPreferences(prev => {
              const newPreferences = prev ? prev + ', ' + interimText : interimText;
              console.log('Backup - Setting preferences to:', newPreferences);
              return newPreferences;
            });
          } else if (currentField === 'answer') {
            setAnswer(prev => {
              const newAnswer = prev ? prev + ' ' + interimText : interimText;
              console.log('Backup - Setting answer to:', newAnswer);
              return newAnswer;
            });
          }
        }
        
        setIsListening(false);
        setCurrentField('');
        setInterimText('');
      };

      recognitionRef.current.onstart = () => {
        console.log('Speech recognition started for field:', currentField);
        toast.success(`Listening for ${currentField}... Speak clearly and naturally.`);
      };

      recognitionRef.current.onspeechstart = () => {
        console.log('Speech detected - user is speaking');
      };

      recognitionRef.current.onspeechend = () => {
        console.log('Speech ended - user stopped speaking');
      };

      recognitionRef.current.onnomatch = () => {
        console.log('No match found for speech');
        toast.error('Could not understand speech. Please try again.');
      };

    } else {
      console.warn('Speech recognition not supported in this browser');
    }

    // Monitor online/offline status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check for offline data to sync
    const storedOfflineData = localStorage.getItem('offlineRegistration');
    if (storedOfflineData && isOnline) {
      try {
        const data = JSON.parse(storedOfflineData);
        syncOfflineData(data);
      } catch (error) {
        console.error('Error parsing offline data:', error);
      }
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [language, currentField, isOnline, interimText, syncOfflineData]);

  // Voice input functions - Enhanced with multiple fallback methods
  const startVoiceInput = (fieldName) => {
    console.log('Starting voice input for field:', fieldName);
    
    // Check if speech recognition is supported
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error('Speech recognition not supported');
      toast.error('Voice input is not supported in your browser. Please try Chrome, Edge, or Safari.');
      return;
    }

    // Check if offline
    if (!isOnline) {
      console.error('Device is offline');
      toast.error('Voice input requires internet connection. Please connect to internet and try again.');
      return;
    }

    setCurrentField(fieldName);
    setIsListening(true);
    setInterimText(''); // Clear any previous interim text
    
    // Update language for speech recognition
    const lang = language === 'hindi' ? 'hi-IN' : 
                language === 'telugu' ? 'te-IN' :
                language === 'tamil' ? 'ta-IN' :
                language === 'kannada' ? 'kn-IN' : 'en-US';
    
    console.log('Setting recognition language to:', lang);
    
    // Create fresh recognition instance each time
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.lang = lang;
    
    console.log('Speech recognition configured:', {
      continuous: recognition.continuous,
      interimResults: recognition.interimResults,
      maxAlternatives: recognition.maxAlternatives,
      lang: recognition.lang
    });

    let finalTranscript = '';
    let interimTranscript = '';

    recognition.onstart = () => {
      console.log('Speech recognition started for field:', fieldName);
      toast.success(`🎤 Listening for ${fieldName}... Speak clearly and naturally.`);
    };

    recognition.onspeechstart = () => {
      console.log('Speech detected - user is speaking');
    };

    recognition.onresult = (event) => {
      console.log('Speech recognition result event:', event);
      interimTranscript = '';
      finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        const confidence = event.results[i][0].confidence;
        
        console.log(`Transcript ${i}: "${transcript}" (confidence: ${confidence}, isFinal: ${event.results[i].isFinal})`);
        
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      console.log('Speech result:', { finalTranscript, interimTranscript, fieldName });

      // Show real-time interim text
      if (interimTranscript) {
        const cleanInterim = interimTranscript
          .replace(/[^\w\s,.-@]/g, '')
          .replace(/\s+/g, ' ')
          .trim();
        
        console.log('Setting interim text:', cleanInterim);
        setInterimText(cleanInterim);
      }

      // Handle final result
      if (finalTranscript) {
        console.log('Processing final transcript:', finalTranscript);
        setInterimText(''); // Clear interim text
        
        // Process based on field type
        processVoiceResult(fieldName, finalTranscript);
      }
    };

    recognition.onspeechend = () => {
      console.log('Speech ended - user stopped speaking');
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      console.error('Full error event:', event);
      
      let errorMessage = 'Voice input failed. Please try again.';
      
      switch (event.error) {
        case 'no-speech':
          errorMessage = 'No speech detected. Please speak clearly and loudly.';
          break;
        case 'audio-capture':
          errorMessage = 'Microphone not available. Please check microphone permissions.';
          break;
        case 'not-allowed':
          errorMessage = 'Microphone permission denied. Please allow microphone access.';
          break;
        case 'network':
          errorMessage = 'Network error. Please check your internet connection.';
          break;
        case 'service-not-allowed':
          errorMessage = 'Speech recognition service not allowed. Please try a different browser.';
          break;
        default:
          errorMessage = `Voice input error: ${event.error}. Please try again.`;
      }
      
      toast.error(errorMessage);
      setIsListening(false);
      setCurrentField('');
      setInterimText('');
    };

    recognition.onend = () => {
      console.log('Speech recognition ended');
      
      // Backup: If there's interim text when recognition ends, save it
      if (interimText && !finalTranscript) {
        console.log('Saving interim text as final:', interimText);
        processVoiceResult(fieldName, interimText);
      }
      
      setIsListening(false);
      setCurrentField('');
      setInterimText('');
    };

    // Start recognition with error handling
    try {
      console.log('Starting speech recognition...');
      recognition.start();
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      toast.error('Failed to start voice input. Please try again.');
      setIsListening(false);
      setCurrentField('');
      setInterimText('');
    }
  };

  // Process voice results based on field type
  const processVoiceResult = (fieldName, transcript) => {
    console.log(`Processing voice result for ${fieldName}:`, transcript);
    
    if (fieldName === 'address') {
      const cleanAddress = transcript
        .replace(/[^\w\s,.-]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      
      if (cleanAddress) {
        setAddress(prev => {
          const newAddress = prev ? prev + ', ' + cleanAddress : cleanAddress;
          console.log('Setting address to:', newAddress);
          return newAddress;
        });
        toast.success(`✅ Address added: "${cleanAddress}"`);
      }
    } else if (fieldName === 'preferences') {
      const cleanPreferences = transcript
        .replace(/[^\w\s,.-]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      
      if (cleanPreferences) {
        setPreferences(prev => {
          const newPreferences = prev ? prev + ', ' + cleanPreferences : cleanPreferences;
          console.log('Setting preferences to:', newPreferences);
          return newPreferences;
        });
        toast.success(`✅ Preference added: "${cleanPreferences}"`);
      }
    } else if (fieldName === 'answer') {
      const cleanAnswer = transcript
        .replace(/[^\w\s]/g, '')
        .trim();
      
      if (cleanAnswer) {
        setAnswer(prev => {
          const newAnswer = prev ? prev + ' ' + cleanAnswer : cleanAnswer;
          console.log('Setting answer to:', newAnswer);
          return newAnswer;
        });
        toast.success(`✅ Security answer updated: "${cleanAnswer}"`);
      }
    } else if (fieldName === 'name') {
      const cleanName = transcript
        .replace(/[^\w\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      
      if (cleanName) {
        setName(cleanName);
        toast.success(`✅ Name set: "${cleanName}"`);
      }
    } else if (fieldName === 'email') {
      const spokenEmail = transcript
        .replace(/\s+at\s+/gi, '@')
        .replace(/\s+dot\s+/gi, '.')
        .replace(/\s+/g, '')
        .toLowerCase();
      
      if (spokenEmail.includes('@') && spokenEmail.includes('.')) {
        setEmail(spokenEmail);
        toast.success(`✅ Email set: "${spokenEmail}"`);
      } else {
        toast.error('Please speak your email clearly, like "john at gmail dot com"');
      }
    } else if (fieldName === 'phone') {
      const numbers = transcript.replace(/\D/g, '');
      if (numbers.length >= 10) {
        const phone = numbers.slice(0, 10);
        setPhone(phone);
        toast.success(`✅ Phone set: ${phone}`);
      } else {
        toast.error('Please speak your 10-digit phone number clearly');
      }
    } else if (fieldName === 'farmName') {
      const cleanFarmName = transcript
        .replace(/[^\w\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      
      if (cleanFarmName) {
        setFarmName(cleanFarmName);
        toast.success(`✅ Farm name set: "${cleanFarmName}"`);
      }
    }
  };

  const stopVoiceInput = () => {
    console.log('Stopping voice input');
    setIsListening(false);
    setCurrentField('');
    setInterimText('');
  };

  // Check browser compatibility for voice input
  const isVoiceInputSupported = () => {
    return ('webkitSpeechRecognition' in window) || ('SpeechRecognition' in window);
  };

  const getVoiceButtonContent = (fieldName) => {
    if (!isVoiceInputSupported()) {
      return '🎤 Not Supported';
    }
    if (!isOnline) {
      return '🎤 Offline';
    }
    if (isListening && currentField === fieldName) {
      return t.stopListening;
    }
    return t.voiceInput;
  };

  const getVoiceButtonClass = (fieldName) => {
    if (!isVoiceInputSupported()) {
      return 'btn btn-secondary';
    }
    if (!isOnline) {
      return 'btn btn-secondary';
    }
    if (isListening && currentField === fieldName) {
      return 'btn btn-danger';
    }
    return 'btn btn-outline-secondary';
  };

  // Save data offline
  const saveOfflineData = (registrationData) => {
    localStorage.setItem('offlineRegistration', JSON.stringify(registrationData));
    toast.success("Data saved offline. Will sync when online.");
  };

  // Form validation
  const validateForm = () => {
    if (!name || name.trim().length < 3) {
      toast.error("Name must be at least 3 characters long");
      return false;
    }
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      toast.error("Please enter a valid email address");
      return false;
    }
    if (!password || password.length < 6) {
      toast.error("Password must be at least 6 characters long");
      return false;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return false;
    }
    if (!phone || !/^\d{10}$/.test(phone)) {
      toast.error("Please enter a valid 10-digit phone number");
      return false;
    }
    if (!address || address.trim().length < 10) {
      toast.error("Please enter a complete address (at least 10 characters)");
      return false;
    }
    if (!answer || answer.trim().length < 3) {
      toast.error("Security answer must be at least 3 characters long");
      return false;
    }
    
    // Farmer-specific validation
    if (userType === "farmer") {
      if (!farmName || farmName.trim().length < 3) {
        toast.error("Farm name is required for farmers");
        return false;
      }
      if (!farmSize || farmSize.trim().length < 2) {
        toast.error("Farm size is required for farmers");
        return false;
      }
      if (!farmType || farmType.trim().length < 2) {
        toast.error("Farm type is required for farmers");
        return false;
      }
    }
    
    // Consumer-specific validation
    if (userType === "consumer") {
      if (!preferences || preferences.trim().length < 5) {
        toast.error("Please specify your preferences (min 5 characters)");
        return false;
      }
    }
    
    return true;
  };

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    const registrationData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      phone,
      address: address.trim(),
      answer: answer.trim(),
      userType,
    };
    
    // Add farmer-specific data
    if (userType === "farmer") {
      registrationData.farmName = farmName.trim();
      registrationData.farmSize = farmSize.trim();
      registrationData.farmType = farmType.trim();
    }
    
    // Add consumer-specific data
    if (userType === "consumer") {
      registrationData.preferences = preferences.trim();
    }
    
    // Handle offline mode
    if (!isOnline) {
      saveOfflineData(registrationData);
      setLoading(false);
      return;
    }
    
    try {
      const res = await axios.post("http://localhost:8080/api/v1/auth/register", registrationData);
      
      if (res && res.data.success) {
        toast.success(res.data.message);
        navigate("/login");
      } else {
        toast.error(res.data.message || "Registration failed");
      }
    } catch (error) {
      console.log(error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Register - ArovaStore">
      <div className="form-container" style={{ minHeight: "90vh" }}>
        {/* Language Selector & Status */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="d-flex align-items-center">
            <label className="form-label me-2 mb-0">
              <i className="fas fa-language me-1"></i> Language:
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="form-select form-select-sm"
              style={{ width: "150px" }}
            >
              <option value="english">English</option>
              <option value="hindi">हिंदी</option>
              <option value="telugu">తెలుగు</option>
              <option value="tamil">தமிழ்</option>
              <option value="kannada">ಕನ್ನಡ</option>
            </select>
          </div>
          <div className={`alert ${isOnline ? 'alert-success' : 'alert-warning'} py-2 px-3 mb-0`}>
            <small>
              <i className={`fas fa-${isOnline ? 'wifi' : 'wifi-off'} me-1`}></i>
              {isOnline ? t.onlineMode : t.offlineMode}
            </small>
          </div>
        </div>

        {/* Browser Compatibility Notice */}
        {!isVoiceInputSupported() && (
          <div className="alert alert-info mb-3">
            <i className="fas fa-info-circle me-2"></i>
            <strong>Voice Input Notice:</strong> Voice input is not supported in your browser. For voice input functionality, please use Chrome, Edge, or Safari browsers. You can still type your information manually.
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <h4 className="title text-center mb-4">
            <i className="fas fa-user-plus me-2"></i>
            {t.title}
          </h4>
          
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label fw-bold">
                <i className="fas fa-user me-1"></i> {t.fullName}
              </label>
              <div className="input-group">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-control"
                  placeholder={t.fullName}
                  required
                  autoFocus
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => isListening ? stopVoiceInput() : startVoiceInput('name')}
                  disabled={!isOnline}
                >
                  {isListening && currentField === 'name' ? t.stopListening : t.voiceInput}
                </button>
              </div>
              <small className="text-muted">Minimum 3 characters</small>
            </div>
            
            <div className="col-md-6 mb-3">
              <label className="form-label fw-bold">
                <i className="fas fa-user-tag me-1"></i> {t.userType}
              </label>
              <select
                value={userType}
                onChange={(e) => setUserType(e.target.value)}
                className="form-control"
                required
              >
                <option value="">{t.selectUserType}</option>
                <option value="consumer">{t.consumer}</option>
                <option value="farmer">{t.farmer}</option>
              </select>
              <small className="text-muted">Choose your account type</small>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label fw-bold">
                <i className="fas fa-envelope me-1"></i> {t.email}
              </label>
              <div className="input-group">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-control"
                  placeholder={t.email}
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => isListening ? stopVoiceInput() : startVoiceInput('email')}
                  disabled={!isOnline}
                >
                  {isListening && currentField === 'email' ? t.stopListening : t.voiceInput}
                </button>
              </div>
              <small className="text-muted">We'll never share your email</small>
            </div>
            
            <div className="col-md-6 mb-3">
              <label className="form-label fw-bold">
                <i className="fas fa-phone me-1"></i> {t.phone}
              </label>
              <div className="input-group">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="form-control"
                  placeholder="10-digit phone number"
                  maxLength="10"
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => isListening ? stopVoiceInput() : startVoiceInput('phone')}
                  disabled={!isOnline}
                >
                  {isListening && currentField === 'phone' ? t.stopListening : t.voiceInput}
                </button>
              </div>
              <small className="text-muted">10-digit mobile number</small>
            </div>
          </div>

          {/* Farmer-specific fields */}
          {userType === "farmer" && (
            <div className="alert alert-info mb-3">
              <i className="fas fa-info-circle me-2"></i>
              <strong>Farmer Registration:</strong> Please provide your farm details
            </div>
          )}

          {userType === "farmer" && (
            <div className="row">
              <div className="col-md-4 mb-3">
                <label className="form-label fw-bold">
                  <i className="fas fa-tractor me-1"></i> {t.farmName}
                </label>
                <div className="input-group">
                  <input
                    type="text"
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    className="form-control"
                    placeholder="Enter your farm name"
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => isListening ? stopVoiceInput() : startVoiceInput('farmName')}
                    disabled={!isOnline}
                  >
                    {isListening && currentField === 'farmName' ? t.stopListening : t.voiceInput}
                  </button>
                </div>
                <small className="text-muted">Your farm's business name</small>
              </div>
              
              <div className="col-md-4 mb-3">
                <label className="form-label fw-bold">
                  <i className="fas fa-ruler-combined me-1"></i> {t.farmSize}
                </label>
                <select
                  value={farmSize}
                  onChange={(e) => setFarmSize(e.target.value)}
                  className="form-control"
                  required
                >
                  <option value="">Select Size</option>
                  <option value="small">Small (1-5 acres)</option>
                  <option value="medium">Medium (6-20 acres)</option>
                  <option value="large">Large (21+ acres)</option>
                </select>
                <small className="text-muted">Total farm land area</small>
              </div>
              
              <div className="col-md-4 mb-3">
                <label className="form-label fw-bold">
                  <i className="fas fa-seedling me-1"></i> {t.farmType}
                </label>
                <select
                  value={farmType}
                  onChange={(e) => setFarmType(e.target.value)}
                  className="form-control"
                  required
                >
                  <option value="">Select Type</option>
                  <option value="organic">Organic Farm</option>
                  <option value="conventional">Conventional Farm</option>
                  <option value="mixed">Mixed Farm</option>
                  <option value="dairy">Dairy Farm</option>
                  <option value="poultry">Poultry Farm</option>
                </select>
                <small className="text-muted">Primary farming method</small>
              </div>
            </div>
          )}

          {/* Consumer-specific fields */}
          {userType === "consumer" && (
            <div className="alert alert-success mb-3">
              <i className="fas fa-shopping-cart me-2"></i>
              <strong>Consumer Registration:</strong> Tell us your preferences
            </div>
          )}

          {userType === "consumer" && (
            <div className="row">
              <div className="col-md-12 mb-3">
                <label className="form-label fw-bold">
                  <i className="fas fa-heart me-1"></i> {t.preferences}
                </label>
                <div className="input-group">
                  <textarea
                    value={isListening && currentField === 'preferences' ? (preferences + (interimText ? ', ' + interimText : '')) : preferences}
                    onChange={(e) => setPreferences(e.target.value)}
                    className="form-control"
                    placeholder="Tell us what products you prefer (organic, local, seasonal, etc.)"
                    rows="3"
                    required
                  ></textarea>
                  <button
                    type="button"
                    className={getVoiceButtonClass('preferences')}
                    onClick={() => isListening && currentField === 'preferences' ? stopVoiceInput() : startVoiceInput('preferences')}
                    disabled={!isVoiceInputSupported() || !isOnline}
                    title={!isVoiceInputSupported() ? 'Voice input not supported in your browser. Please use Chrome, Edge, or Safari.' : !isOnline ? 'Voice input requires internet connection' : 'Click to start voice input'}
                  >
                    {getVoiceButtonContent('preferences')}
                  </button>
                </div>
                <small className="text-muted">Help us serve you better</small>
              </div>
            </div>
          )}

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label fw-bold">
                <i className="fas fa-lock me-1"></i> {t.password}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-control"
                placeholder="Create a password"
                required
              />
              <small className="text-muted">Minimum 6 characters</small>
            </div>
            
            <div className="col-md-6 mb-3">
              <label className="form-label fw-bold">
                <i className="fas fa-lock me-1"></i> {t.confirmPassword}
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="form-control"
                placeholder="Confirm your password"
                required
              />
              <small className="text-muted">Must match password</small>
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label fw-bold">
              <i className="fas fa-home me-1"></i> {t.address}
            </label>
            <div className="input-group">
              <textarea
                value={isListening && currentField === 'address' ? (address + (interimText ? ', ' + interimText : '')) : address}
                onChange={(e) => setAddress(e.target.value)}
                className="form-control"
                placeholder="Enter your complete address with street, city, state, and pincode"
                rows="3"
                required
              ></textarea>
              <button
                type="button"
                className={getVoiceButtonClass('address')}
                onClick={() => isListening && currentField === 'address' ? stopVoiceInput() : startVoiceInput('address')}
                disabled={!isVoiceInputSupported() || !isOnline}
                title={!isVoiceInputSupported() ? 'Voice input not supported in your browser. Please use Chrome, Edge, or Safari.' : !isOnline ? 'Voice input requires internet connection' : 'Click to start voice input'}
              >
                {getVoiceButtonContent('address')}
              </button>
            </div>
            <small className="text-muted">Complete delivery address</small>
          </div>

          <div className="row">
            <div className="col-md-12 mb-3">
              <label className="form-label fw-bold">
                <i className="fas fa-shield-alt me-1"></i> {t.securityQuestion}
              </label>
              <div className="input-group">
                <input
                  type="text"
                  value={isListening && currentField === 'answer' ? (answer + (interimText ? ' ' + interimText : '')) : answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  className="form-control"
                  placeholder="What is your favorite sport?"
                  required
                />
                <button
                  type="button"
                  className={getVoiceButtonClass('answer')}
                  onClick={() => isListening && currentField === 'answer' ? stopVoiceInput() : startVoiceInput('answer')}
                  disabled={!isVoiceInputSupported() || !isOnline}
                  title={!isVoiceInputSupported() ? 'Voice input not supported in your browser. Please use Chrome, Edge, or Safari.' : !isOnline ? 'Voice input requires internet connection' : 'Click to start voice input'}
                >
                  {getVoiceButtonContent('answer')}
                </button>
              </div>
              <small className="text-muted">For password recovery</small>
            </div>
          </div>

          <div className="mb-3">
            <div className="form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="termsCheck"
                required
              />
              <label className="form-check-label" htmlFor="termsCheck">
                I agree to the <a href="/terms" className="text-primary">Terms and Conditions</a> and <a href="/privacy" className="text-primary">Privacy Policy</a>
              </label>
            </div>
          </div>

          <div className="d-grid gap-2">
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Creating Account...
                </>
              ) : (
                <>
                  <i className="fas fa-user-plus me-2"></i>
                  CREATE ACCOUNT
                </>
              )}
            </button>
          </div>

          <div className="text-center mt-3">
            <small className="text-muted">
              Already have an account? <a href="/login" className="text-primary">Sign in here</a>
            </small>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default Register;
